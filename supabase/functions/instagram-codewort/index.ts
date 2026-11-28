// Codewort-Antworten: empfängt Kommentare von Instagram und schickt automatisch Nachrichten.
// Läuft als «Edge Function» in Supabase (Name: instagram-codewort, «Verify JWT» AUS).
// Geheimnisse (in Supabase unter Edge Functions → Secrets, nie hier im Code):
//   IG_TOKEN         Zugriffsschlüssel von Meta («Token generieren»)
//   IG_VERIFY_TOKEN  selbst gewähltes Wort, dasselbe wie bei Meta unter «Verifizierungstoken»
//   IG_APP_SECRET    App-Geheimcode von Meta (mehrere mit Komma getrennt möglich)
// Einstellungen (Codewörter) stehen in der Tabelle cw_daten (doc 'regeln'), bearbeitet auf codewort/index.html.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const API = 'https://graph.instagram.com/v23.0';
const TOKEN = Deno.env.get('IG_TOKEN') ?? '';
const VERIFY = Deno.env.get('IG_VERIFY_TOKEN') ?? '';
const SECRETS = (Deno.env.get('IG_APP_SECRET') ?? '').split(',').map((s) => s.trim()).filter(Boolean);

function serviceKey(): string {
  const k = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (k) return k;
  try { const o = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); return String(Object.values(o)[0] ?? ''); } catch { return ''; }
}
const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', serviceKey(), { auth: { persistSession: false } });

type Regel = {
  id: string; on: boolean; code: string; dms: string[]; lt: string; lu: string; pubs: string[];
  fol: boolean; nf: string; wo: 'alle' | 'eins'; post: string;
};

// ---------- kleine Hilfen ----------
function norm(s: string): string {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function hex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function signaturOk(raw: string, header: string | null): Promise<boolean> {
  if (!SECRETS.length || !header) return false;
  const want = header.replace(/^sha256=/, '');
  for (const s of SECRETS) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const got = hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)));
    if (got.length === want.length && got === want) return true;
  }
  return false;
}
async function ig(path: string, body?: unknown): Promise<any> {
  const r = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error('Instagram: ' + (j.error?.message ?? r.status));
  return j;
}
async function doc(name: string): Promise<any> {
  const { data } = await db.from('cw_daten').select('data').eq('doc', name).maybeSingle();
  return data?.data ?? {};
}
async function setDoc(name: string, data: unknown) {
  await db.from('cw_daten').upsert({ doc: name, data, updated_at: new Date().toISOString() });
}
async function log(e: { comment_id?: string; von?: string; kommentar?: string; code?: string; status: string; info?: string }) {
  await db.from('cw_log').insert({ ...e, kommentar: (e.kommentar ?? '').slice(0, 300), info: (e.info ?? '').slice(0, 300) });
}
function fill(t: string, name: string) { return (t || '').replace(/\{name\}/g, name || ''); }

// Varianten abwechselnd: Zähler pro Regel in cw_daten 'stand'
async function naechste(r: Regel, feld: 'dms' | 'pubs'): Promise<string> {
  const liste = (r[feld] || []).filter((s) => s && s.trim());
  if (!liste.length) return '';
  const stand = await doc('stand');
  const k = r.id + ':' + feld;
  const n = Number(stand[k] ?? 0);
  stand[k] = n + 1;
  await setDoc('stand', stand);
  return liste[n % liste.length];
}

// ---------- Nachrichten ----------
function linkNachricht(text: string, r: Regel) {
  if (r.lt && r.lu) {
    return { attachment: { type: 'template', payload: { template_type: 'button', text: text.slice(0, 640), buttons: [{ type: 'web_url', url: r.lu, title: r.lt.slice(0, 20) }] } } };
  }
  return { text };
}
async function senden(empf: Record<string, string>, msg: any, r?: Regel, text?: string) {
  try {
    await ig('/me/messages', { recipient: empf, message: msg });
  } catch (e) {
    // Falls Instagram den Knopf nicht annimmt: Link einfach in den Text
    if (msg.attachment && r && text) await ig('/me/messages', { recipient: empf, message: { text: text + '\n' + r.lu } });
    else throw e;
  }
}
const FOLGE_KNOPF = 'Ich folge dir ✓';
function folgeNachricht(text: string, regelId: string) {
  return { text, quick_replies: [{ content_type: 'text', title: FOLGE_KNOPF, payload: 'CW_FOLGE:' + regelId }] };
}

// ---------- Kommentar ----------
const permalinkCache = new Map<string, string>();
async function permalink(mediaId: string): Promise<string> {
  if (!permalinkCache.has(mediaId)) {
    try { permalinkCache.set(mediaId, (await ig('/' + mediaId + '?fields=permalink')).permalink ?? ''); } catch { permalinkCache.set(mediaId, ''); }
  }
  return permalinkCache.get(mediaId)!;
}
function kurz(u: string) { const m = (u || '').match(/\/(p|reel|tv)\/([^/?#]+)/); return m ? m[2] : ''; }

async function kommentar(ownId: string, v: any) {
  const cid = String(v?.id ?? ''), text = String(v?.text ?? ''), von = v?.from ?? {};
  if (!cid || !text || String(von.id) === ownId) return; // eigene Antworten nie beantworten
  const regeln: Regel[] = ((await doc('regeln')).list ?? []);
  const worte = norm(text).split(' ');
  let r: Regel | undefined;
  for (const x of regeln) {
    if (!x.on || !x.code || !worte.includes(norm(x.code))) continue;
    if (x.wo === 'eins') {
      const k = kurz(x.post);
      if (!k || kurz(await permalink(String(v?.media?.id ?? ''))) !== k) continue;
    }
    r = x; break;
  }
  if (!r) return;
  // Jeder Kommentar nur einmal (Meta schickt manchmal doppelt)
  const { error } = await db.from('cw_log').insert({ comment_id: cid, von: '@' + (von.username ?? ''), kommentar: text.slice(0, 300), code: r.code, status: 'neu' });
  if (error) return;
  const name = von.username ?? '';
  let status = 'ok', info = '';
  try {
    if (r.fol) {
      await ig('/me/messages', { recipient: { comment_id: cid }, message: folgeNachricht(fill(r.nf, name), r.id) });
      await db.from('cw_warten').upsert({ igsid: String(von.id), regel: r.id, at: new Date().toISOString() });
      status = 'fol';
    } else {
      const t = fill(await naechste(r, 'dms'), name);
      await senden({ comment_id: cid }, linkNachricht(t, r), r, t);
    }
  } catch (e) { status = 'fehler'; info = String((e as Error).message); }
  try {
    const pub = await naechste(r, 'pubs');
    if (pub) await ig('/' + cid + '/replies', { message: fill(pub, name) });
  } catch (e) { info = (info ? info + ' · ' : '') + 'Antwort: ' + String((e as Error).message); }
  await db.from('cw_log').update({ status, info: info.slice(0, 300) }).eq('comment_id', cid);
}

// ---------- Nachricht (Knopf «Ich folge dir») ----------
async function nachricht(ownId: string, m: any) {
  const sender = String(m?.sender?.id ?? '');
  if (!sender || sender === ownId || m?.message?.is_echo) return;
  const { data: w } = await db.from('cw_warten').select('*').eq('igsid', sender).maybeSingle();
  if (!w) return; // nur wer auf den Link wartet
  const regeln: Regel[] = ((await doc('regeln')).list ?? []);
  const r = regeln.find((x) => x.id === w.regel);
  if (!r) { await db.from('cw_warten').delete().eq('igsid', sender); return; }
  let folgt = false, name = '';
  try { const p = await ig('/' + sender + '?fields=is_user_follow_business,username'); folgt = !!p.is_user_follow_business; name = p.username ?? ''; }
  catch (e) { await log({ von: sender, code: r.code, status: 'fehler', info: 'Folgen prüfen: ' + (e as Error).message }); return; }
  if (folgt) {
    const t = fill(await naechste(r, 'dms'), name);
    await senden({ id: sender }, linkNachricht(t, r), r, t);
    await db.from('cw_warten').delete().eq('igsid', sender);
    await db.from('cw_log').update({ status: 'ok' }).eq('von', '@' + name).eq('code', r.code).eq('status', 'fol');
  } else {
    await ig('/me/messages', { recipient: { id: sender }, message: folgeNachricht('Hmm, ich sehe dich noch nicht bei meinen Followern 🦉 Folge mir und tippe dann nochmals.', r.id) });
  }
}

// ---------- Eingang ----------
Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === 'GET') {
    // Meta prüft die Adresse beim Eintragen
    if (url.searchParams.get('hub.mode') === 'subscribe' && VERIFY && url.searchParams.get('hub.verify_token') === VERIFY) {
      return new Response(url.searchParams.get('hub.challenge') ?? '', { status: 200 });
    }
    return new Response('Codewort-Antworten läuft.', { status: 200 });
  }
  if (req.method !== 'POST') return new Response('nein', { status: 405 });
  const raw = await req.text();
  if (!(await signaturOk(raw, req.headers.get('x-hub-signature-256')))) {
    console.log('Signatur falsch oder IG_APP_SECRET fehlt');
    await setDoc('status', { letzt: new Date().toISOString(), fehler: 'Signatur falsch' }).catch(() => {});
    return new Response('Signatur', { status: 401 });
  }
  let body: any = {};
  try { body = JSON.parse(raw); } catch { return new Response('ok'); }
  await setDoc('status', { letzt: new Date().toISOString(), fehler: '' }).catch(() => {});
  for (const entry of body.entry ?? []) {
    const ownId = String(entry.id ?? '');
    for (const ch of entry.changes ?? []) {
      if (ch.field === 'comments' || ch.field === 'live_comments') {
        try { await kommentar(ownId, ch.value); } catch (e) { console.log('Kommentar', e); }
      }
    }
    for (const m of entry.messaging ?? []) {
      try { await nachricht(ownId, m); } catch (e) { console.log('Nachricht', e); }
    }
  }
  // Alte Einträge aufräumen (Verlauf 30 Tage, Wartende 7 Tage)
  await db.from('cw_log').delete().lt('at', new Date(Date.now() - 30 * 864e5).toISOString());
  await db.from('cw_warten').delete().lt('at', new Date(Date.now() - 7 * 864e5).toISOString());
  return new Response('ok', { status: 200 });
});
