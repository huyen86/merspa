// AI Office relay server
// Nhận tin nhắn từ WhatsApp Cloud API, Facebook Messenger, KakaoTalk Channel (Kakao i Open Builder)
// và cho giao diện AI Office đọc / gửi trả lời. Node 18+, không cần cài thư viện.
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const env = process.env;
const PORT = env.PORT || 8787;
const RELAY_TOKEN = env.RELAY_TOKEN || '';          // token để giao diện gọi /api/*
const VERIFY_TOKEN = env.VERIFY_TOKEN || '';        // chuỗi bạn tự đặt khi đăng ký webhook Meta
const APP_SECRET = env.APP_SECRET || '';            // Meta App Secret (kiểm tra chữ ký webhook)
const WA_TOKEN = env.WA_TOKEN || '';                // WhatsApp Cloud API access token
const WA_PHONE_ID = env.WA_PHONE_ID || '';          // WhatsApp phone number ID
const FB_PAGE_TOKEN = env.FB_PAGE_TOKEN || '';      // Page access token (Messenger)
const ALLOW_ORIGIN = env.ALLOW_ORIGIN || '*';       // vd: https://tencuaban.github.io
const KAKAO_ACK = env.KAKAO_ACK || 'Cảm ơn bạn đã nhắn tin! Tư vấn viên sẽ phản hồi ngay. / 문의 감사합니다! 곧 답변드리겠습니다.';
const GRAPH = 'https://graph.facebook.com/v21.0';

const DATA = path.resolve(env.DATA_FILE || 'data/messages.json');
fs.mkdirSync(path.dirname(DATA), { recursive: true });
let messages = [];
try { messages = JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch {}
let seq = messages.reduce((m, x) => Math.max(m, x.seq || 0), 0);
const persist = () => fs.writeFile(DATA, JSON.stringify(messages.slice(-5000)), () => {});

function add(m) {
  if (m.id && messages.some(x => x.id === m.id)) return null;
  const msg = { id: m.id || crypto.randomUUID(), ts: Date.now(), ...m, seq: ++seq };
  messages.push(msg); persist();
  console.log(`[${msg.channel}] ${msg.dir} ${msg.from}: ${String(msg.text).slice(0, 80)}`);
  return msg;
}

const readBody = req => new Promise((res, rej) => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => res(Buffer.concat(c))); req.on('error', rej); });
const json = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };

function verifyMetaSignature(req, raw) {
  if (!APP_SECRET) return true;
  const sig = String(req.headers['x-hub-signature-256'] || '');
  const exp = 'sha256=' + crypto.createHmac('sha256', APP_SECRET).update(raw).digest('hex');
  return sig.length === exp.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp));
}
function authorized(req) {
  if (!RELAY_TOKEN) return true;
  return String(req.headers.authorization || '') === 'Bearer ' + RELAY_TOKEN;
}

async function sendOut({ channel, to, text, replyTo }) {
  if (channel === 'whatsapp') {
    if (!WA_TOKEN || !WA_PHONE_ID) throw new Error('Thiếu WA_TOKEN / WA_PHONE_ID');
    const r = await fetch(`${GRAPH}/${WA_PHONE_ID}/messages`, { method: 'POST', headers: { Authorization: 'Bearer ' + WA_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('WhatsApp: ' + (j.error?.message || r.status));
    return;
  }
  if (channel === 'messenger') {
    if (!FB_PAGE_TOKEN) throw new Error('Thiếu FB_PAGE_TOKEN');
    const r = await fetch(`${GRAPH}/me/messages?access_token=${encodeURIComponent(FB_PAGE_TOKEN)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ recipient: { id: to }, messaging_type: 'RESPONSE', message: { text } }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('Messenger: ' + (j.error?.message || r.status));
    return;
  }
  if (channel === 'kakao') {
    // Kakao chỉ cho phép trả lời qua callbackUrl (hiệu lực ~1 phút, dùng 1 lần).
    const cands = messages.filter(m => m.channel === 'kakao' && m.dir === 'in' && m.from === to && m.callbackUrl && !m.callbackUsed && Date.now() - m.ts < 60_000);
    const target = cands.find(m => m.id === replyTo) || cands.at(-1);
    if (!target) throw new Error('KakaoTalk: đã quá 1 phút kể từ tin nhắn cuối của khách (hoặc chưa bật Callback). Hãy trả lời nhanh hơn, hoặc dùng Kakao 상담톡 / tin nhắn chủ động.');
    const r = await fetch(target.callbackUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ version: '2.0', template: { outputs: [{ simpleText: { text } }] } }) });
    if (!r.ok) throw new Error('Kakao callback: HTTP ' + r.status);
    target.callbackUsed = true; persist();
    return;
  }
  throw new Error('Kênh không hỗ trợ: ' + channel);
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ALLOW_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, 'http://x');
  try {
    // ---- Meta webhook verification (WhatsApp & Messenger) ----
    if (req.method === 'GET' && (url.pathname === '/webhook/whatsapp' || url.pathname === '/webhook/messenger')) {
      const ok = url.searchParams.get('hub.mode') === 'subscribe' && VERIFY_TOKEN && url.searchParams.get('hub.verify_token') === VERIFY_TOKEN;
      res.writeHead(ok ? 200 : 403); return res.end(ok ? url.searchParams.get('hub.challenge') : 'forbidden');
    }
    if (req.method === 'POST' && url.pathname === '/webhook/whatsapp') {
      const raw = await readBody(req);
      if (!verifyMetaSignature(req, raw)) { res.writeHead(401); return res.end(); }
      const body = JSON.parse(raw.toString() || '{}');
      for (const e of body.entry || []) for (const ch of e.changes || []) {
        const v = ch.value || {}; const names = Object.fromEntries((v.contacts || []).map(c => [c.wa_id, c.profile?.name]));
        for (const m of v.messages || []) add({ id: 'wa_' + m.id, channel: 'whatsapp', from: m.from, name: names[m.from] || '+' + m.from, text: m.text?.body || m.button?.text || m.interactive?.button_reply?.title || `[${m.type}]`, dir: 'in' });
      }
      res.writeHead(200); return res.end('ok');
    }
    if (req.method === 'POST' && url.pathname === '/webhook/messenger') {
      const raw = await readBody(req);
      if (!verifyMetaSignature(req, raw)) { res.writeHead(401); return res.end(); }
      const body = JSON.parse(raw.toString() || '{}');
      for (const e of body.entry || []) for (const ev of e.messaging || []) {
        if (!ev.message || ev.message.is_echo) continue;
        add({ id: 'fb_' + ev.message.mid, channel: 'messenger', from: ev.sender.id, name: 'Messenger ' + String(ev.sender.id).slice(-4), text: ev.message.text || '[tệp đính kèm]', dir: 'in' });
      }
      res.writeHead(200); return res.end('EVENT_RECEIVED');
    }
    // ---- KakaoTalk Channel skill (Kakao i Open Builder) ----
    if (req.method === 'POST' && url.pathname === '/webhook/kakao') {
      const body = JSON.parse((await readBody(req)).toString() || '{}');
      const ur = body.userRequest || {}; const uidK = ur.user?.id || 'unknown';
      add({ channel: 'kakao', from: uidK, name: 'Kakao ' + uidK.slice(0, 6), text: ur.utterance || '', dir: 'in', callbackUrl: ur.callbackUrl || '' });
      if (ur.callbackUrl) return json(res, 200, { version: '2.0', useCallback: true, data: { text: KAKAO_ACK } });
      return json(res, 200, { version: '2.0', template: { outputs: [{ simpleText: { text: KAKAO_ACK } }] } });
    }
    // ---- API cho giao diện ----
    if (url.pathname.startsWith('/api/')) {
      if (!authorized(req)) return json(res, 401, { ok: false, error: 'Sai relay token' });
      if (req.method === 'GET' && url.pathname === '/api/messages') {
        const after = Number(url.searchParams.get('after') || 0);
        return json(res, 200, { messages: messages.filter(m => m.seq > after).slice(0, 500).map(({ callbackUrl, ...m }) => m) });
      }
      if (req.method === 'POST' && url.pathname === '/api/send') {
        const b = JSON.parse((await readBody(req)).toString() || '{}');
        if (!b.channel || !b.to || !b.text) return json(res, 400, { ok: false, error: 'Thiếu channel/to/text' });
        try { await sendOut(b); } catch (e) { return json(res, 502, { ok: false, error: e.message }); }
        add({ channel: b.channel, from: b.to, text: b.text, dir: 'out' });
        return json(res, 200, { ok: true });
      }
    }
    if (url.pathname === '/' || url.pathname === '/health') { res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); return res.end(`AI Office relay OK · ${messages.length} tin nhắn`); }
    res.writeHead(404); res.end('not found');
  } catch (e) { console.error(e); json(res, 500, { ok: false, error: e.message }); }
});
server.listen(PORT, () => console.log(`AI Office relay chạy tại cổng ${PORT}`));
