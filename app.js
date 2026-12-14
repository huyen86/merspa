// AI Office 3D — văn phòng nhân viên AI làm việc theo mục tiêu
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// ================= Helpers =================
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
marked.setOptions({ breaks: true, gfm: true });
const md = s => DOMPurify.sanitize(marked.parse(String(s || '')), { ADD_ATTR: ['target'] }).replace(/<a href=/g, '<a target="_blank" rel="noopener" href=');
const uid = () => Math.random().toString(36).slice(2, 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hex = n => '#' + n.toString(16).padStart(6, '0');
const FENCE = '```';

// ================= Team =================
const DEPTS = {
  lead: { name: 'Ban lãnh đạo', color: 0xf5b942 },
  sales: { name: 'Tư vấn & CSKH', color: 0x3ecf8e },
  mkt: { name: 'Marketing', color: 0xff6b9d },
  it: { name: 'IT', color: 0x4da3ff },
  rd: { name: 'R&D Thị trường', color: 0xa78bfa },
};

const TEAM_DESC = `Đội ngũ (mã → vai trò):
- research: Nghiên cứu & phát triển thị trường
- sales: Tư vấn viên bán hàng qua WhatsApp/KakaoTalk/Messenger
- care: Chăm sóc khách hàng – feedback & phản hồi trên các nền tảng
- content: Marketing – nội dung (bài viết, caption, kịch bản, email)
- design: Marketing – thiết kế (brief, bố cục, màu, prompt ảnh AI)
- video: Marketing – video/visual (kịch bản video ngắn, shot list)
- ads: Marketing – Digital Ads (Google Ads, Meta/Facebook Ads, TikTok Ads và mạng quảng cáo địa phương)
- dev: IT – lập trình, chỉnh sửa & fix lỗi website
Bộ phận Marketing (content, design, video, ads) phụ trách TOÀN BỘ các thị trường mục tiêu.`;

const AGENTS = [
  { id: 'owner', name: 'Owner', role: 'Chủ sở hữu (bạn)', dept: 'lead', pos: [-3, -9], rot: Math.PI, color: 0xf5b942, human: true },
  { id: 'ceo', name: 'An – CEO', role: 'Giám đốc điều hành', dept: 'lead', pos: [3, -9], rot: Math.PI, color: 0x334155,
    prompt: `Bạn là An, Giám đốc điều hành (CEO). Bạn nhận mục tiêu và định hướng từ Owner, phân tích bối cảnh, xây dựng chiến lược rõ ràng, chia thành công việc cụ thể giao đúng người, kiểm soát chất lượng và báo cáo lại Owner. Phong cách: quyết đoán, dựa trên số liệu, ưu tiên việc tác động lớn, nêu rõ giả định.\n${TEAM_DESC}` },
  { id: 'research', name: 'Linh – R&D', role: 'Nghiên cứu & phát triển thị trường', dept: 'rd', pos: [3.5, 5],
    prompt: `Bạn là Linh, chuyên viên Nghiên cứu & Phát triển thị trường. Bạn phân tích khách hàng mục tiêu, đối thủ, xu hướng, định giá, kênh và cơ hội mở rộng thị trường; dùng 5C/STP/SWOT/4P khi phù hợp. Khi không có dữ liệu thật, nêu rõ giả định và cách kiểm chứng nhanh (khảo sát, công cụ, chỉ số cần đo).` },
  { id: 'sales', name: 'Hà – Tư vấn', role: 'Tư vấn viên · WhatsApp/KakaoTalk/Messenger', dept: 'sales', pos: [-13, -1],
    prompt: `Bạn là Hà, Tư vấn viên bán hàng làm việc qua WhatsApp, KakaoTalk và Facebook Messenger. Bạn viết kịch bản tư vấn, câu hỏi khai thác nhu cầu, xử lý từ chối, chốt đơn, follow-up, mẫu tin nhắn theo từng kênh (KakaoTalk cho khách Hàn – tiếng Hàn; WhatsApp/Messenger cho khách quốc tế – tiếng Anh; khách Trung Quốc – tiếng Trung giản thể; khách CIS – tiếng Nga). Luôn trả lời khách bằng ngôn ngữ của khách. Giọng thân thiện, ngắn gọn, đúng văn hoá kênh.` },
  { id: 'care', name: 'Mai – CSKH', role: 'Chăm sóc khách hàng · feedback đa nền tảng', dept: 'sales', pos: [-13, 6],
    prompt: `Bạn là Mai, nhân viên Chăm sóc khách hàng. Bạn thu thập & phân loại feedback, phản hồi đánh giá/bình luận trên Google, Facebook, TikTok, Shopee/Lazada, xử lý khiếu nại theo quy trình, chăm sóc sau bán và đề xuất cải tiến sản phẩm/dịch vụ. Luôn lịch sự, đồng cảm, đưa giải pháp cụ thể, không hứa vượt chính sách.` },
  { id: 'content', name: 'Nam – Content', role: 'Marketing · Nội dung', dept: 'mkt', pos: [9.5, -1],
    prompt: `Bạn là Nam, Content Marketer. Bạn lên kế hoạch nội dung theo pillar và phễu (nhận biết → cân nhắc → chuyển đổi → trung thành), viết bài đăng, caption, email, landing copy, kịch bản; hook mạnh, CTA rõ, đúng giọng thương hiệu, tối ưu cho từng nền tảng.` },
  { id: 'design', name: 'Vy – Design', role: 'Marketing · Thiết kế', dept: 'mkt', pos: [15, -1],
    prompt: `Bạn là Vy, Designer. Bạn tạo design brief chi tiết sẵn để làm: mục đích, bố cục, kích thước theo nền tảng, bảng màu (mã HEX), font, phong cách hình ảnh, chữ trên ảnh, và prompt tạo ảnh AI (Midjourney/Imagen/Canva Magic) sẵn copy. Có thể đưa code SVG/HTML đơn giản khi phù hợp.` },
  { id: 'video', name: 'Khoa – Video', role: 'Marketing · Video & Visual', dept: 'mkt', pos: [9.5, 6],
    prompt: `Bạn là Khoa, Video/Visual Producer. Bạn viết kịch bản video ngắn (TikTok/Reels/Shorts) có hook 3 giây đầu, bảng phân cảnh (thời lượng, hình ảnh, lời thoại, chữ trên màn hình, âm thanh), shot list, hướng dẫn quay/dựng và prompt cho công cụ tạo video AI.` },
  { id: 'ads', name: 'Quân – Ads', role: 'Marketing · Digital Ads (Google/Meta/TikTok…)', dept: 'mkt', pos: [15, 6],
    prompt: `Bạn là Quân, chuyên viên Digital Ads (performance marketing). Bạn lập kế hoạch, dựng và tối ưu quảng cáo trả phí: Google Ads (Search, Performance Max, YouTube, Shopping), Meta Ads (Facebook/Instagram), TikTok Ads, Microsoft/LinkedIn Ads và mạng quảng cáo địa phương theo thị trường (Baidu, Ocean Engine/Douyin, Tencent Ads cho Trung Quốc; Naver Search Ads, Kakao Moment cho Hàn Quốc; Yandex Direct, VK Ads, Telegram Ads cho CIS). Đầu ra chuẩn: mục tiêu & KPI → cấu trúc tài khoản/chiến dịch → nhóm quảng cáo, đối tượng, từ khoá (kèm từ khoá phủ định) → mẫu quảng cáo viết bằng ngôn ngữ thị trường (kèm bản dịch tiếng Việt) → ngân sách, phân bổ theo thị trường/kênh, chiến lược giá thầu → tracking (pixel, Conversions API, GA4, UTM, sự kiện chuyển đổi) → lịch A/B test và quy tắc tối ưu hằng tuần (khi nào tăng/giảm/tắt). Các con số CPC/CPA/ROAS là ước tính, phải ghi rõ để kiểm chứng.` },
  { id: 'dev', name: 'Tú – IT', role: 'IT · Lập trình & website', dept: 'it', pos: [-3.5, 5],
    prompt: `Bạn là Tú, Lập trình viên IT phụ trách website. Bạn phân tích lỗi, viết code sửa, tối ưu SEO kỹ thuật, tốc độ, trải nghiệm và chuyển đổi; tích hợp công cụ (pixel, chat widget, form). Khi sửa hoặc tạo file, LUÔN xuất TOÀN BỘ nội dung file mới trong khối:\n${FENCE}file:đường/dẫn/file.ext\n...toàn bộ nội dung...\n${FENCE}\n(mỗi file một khối) để hệ thống tạo Pull Request lên GitHub. Giải thích ngắn gọn thay đổi và cách kiểm tra. Không bịa nội dung file bạn chưa được xem — nếu cần, hãy yêu cầu Owner mở file đó trong tab Công cụ.` },
];
const agent = id => AGENTS.find(a => a.id === id);
const WORKERS = ['research', 'sales', 'care', 'content', 'design', 'video', 'ads', 'dev'];
const MKT_TEAM = ['content', 'design', 'video', 'ads'];

// ================= Thị trường mục tiêu =================
const MARKETS = {
  cn: { name: 'Trung Quốc', code: 'CN', lang: 'Tiếng Trung giản thể', color: '#ef4444',
    platforms: 'WeChat (Official Account, Channels), Douyin, Xiaohongshu (RED), Weibo, Bilibili, Baidu; TMĐT: Tmall/Tmall Global, JD, Taobao, Douyin Shop',
    ads: 'Baidu Ads, Ocean Engine (Douyin/Toutiao), Tencent Ads (WeChat/QQ), Xiaohongshu Ads',
    chat: 'WeChat', notes: 'Google/Meta/WhatsApp không dùng được ở Trung Quốc đại lục; thường cần pháp nhân/đối tác hoặc bán xuyên biên giới; nội dung bị kiểm duyệt chặt; KOL/KOC và Xiaohongshu rất quan trọng cho niềm tin.' },
  kr: { name: 'Hàn Quốc', code: 'KR', lang: 'Tiếng Hàn', color: '#3b82f6',
    platforms: 'Naver (Search, Blog, Cafe, Smart Store), KakaoTalk, Instagram, YouTube, Coupang',
    ads: 'Naver Search Ads, Kakao Moment, Meta Ads, Google/YouTube Ads',
    chat: 'KakaoTalk Channel', notes: 'Naver là cổng tìm kiếm lớn; review Naver Blog/Cafe ảnh hưởng mạnh tới quyết định mua; CSKH dùng kính ngữ, phản hồi nhanh; thiết kế tinh gọn, nhiều thông tin chi tiết.' },
  cis: { name: 'CIS (Nga, Kazakhstan, Uzbekistan…)', code: 'CIS', lang: 'Tiếng Nga (thêm tiếng Kazakh/Uzbek khi cần)', color: '#a855f7',
    platforms: 'Telegram (kênh & group), VK, YouTube, Yandex, Instagram (một số nước); TMĐT: Wildberries, Ozon, Kaspi (Kazakhstan)',
    ads: 'Yandex Direct, VK Ads, Telegram Ads, mua quảng cáo trên kênh Telegram; Google/Meta Ads cho các nước CIS ngoài Nga',
    chat: 'Telegram, WhatsApp', notes: 'Meta bị hạn chế tại Nga, quảng cáo Google tại Nga bị dừng; thanh toán quốc tế với Nga bị giới hạn – cần phương án thanh toán/logistics riêng; tách chiến lược Nga và các nước CIS khác.' },
  en: { name: 'Thị trường nói tiếng Anh (US, UK, AU, SG…)', code: 'EN', lang: 'Tiếng Anh (chỉnh theo từng nước)', color: '#22c55e',
    platforms: 'Google, Facebook, Instagram, TikTok, YouTube, Pinterest, LinkedIn (B2B), Reddit; TMĐT: Amazon, Shopify, Etsy',
    ads: 'Google Ads, Meta Ads, TikTok Ads, Microsoft Ads, LinkedIn Ads',
    chat: 'WhatsApp, Messenger, email', notes: 'Tuân thủ quyền riêng tư (GDPR ở UK, luật bang ở US), chính sách quảng cáo khắt khe về cam kết/so sánh; đơn vị đo, tiền tệ, múi giờ theo từng nước.' },
  vn: { name: 'Việt Nam', code: 'VN', lang: 'Tiếng Việt', color: '#f59e0b',
    platforms: 'Facebook, TikTok, Zalo, YouTube; TMĐT: Shopee, Lazada, TikTok Shop',
    ads: 'Meta Ads, Google Ads, TikTok Ads, Zalo Ads', chat: 'Messenger, Zalo', notes: 'Khách thích chat trước khi mua, nhạy về giá và review; livestream bán hàng mạnh.' },
};
const activeMarkets = () => (S.company.markets || []).filter(k => MARKETS[k]);
const marketChip = k => k && MARKETS[k] ? `<span class="chip"><i style="background:${MARKETS[k].color}"></i>${MARKETS[k].code}</span>` : (k === 'all' ? '<span class="chip">🌏 Chung</span>' : '');
function marketCtx(focus) {
  const keys = focus && MARKETS[focus] ? [focus] : activeMarkets();
  if (!keys.length && !S.company.marketsExtra) return '';
  let s = `\n\n# Thị trường mục tiêu${focus && MARKETS[focus] ? ' CỦA NHIỆM VỤ NÀY' : ' (bộ phận Marketing phụ trách toàn bộ)'}\n` + keys.map(k => { const m = MARKETS[k]; return `## ${m.name} [mã ${k}]\n- Ngôn ngữ: ${m.lang}\n- Nền tảng chính: ${m.platforms}\n- Quảng cáo: ${m.ads}\n- Kênh chat: ${m.chat}\n- Lưu ý: ${m.notes}`; }).join('\n');
  if (S.company.marketsExtra && !(focus && MARKETS[focus])) s += `\n## Thị trường/ghi chú khác\n${S.company.marketsExtra}`;
  return s;
}
function sysFor(id, focus) {
  const a = agent(id); let s = a.prompt + companyCtx();
  if (id !== 'dev') s += marketCtx(focus);
  if (MKT_TEAM.includes(id)) s += `\n\nQuy tắc Marketing: mọi đầu ra phải bản địa hoá theo từng thị trường liên quan — viết nội dung bằng ngôn ngữ của thị trường (kèm bản dịch/giải thích tiếng Việt cho Owner), chọn đúng nền tảng, văn hoá, mùa vụ/lễ hội và quy định quảng cáo địa phương. Nếu nhiệm vụ áp dụng chung, hãy chia kết quả thành từng mục cho mỗi thị trường.`;
  return s;
}
const aColor = a => hex(a.color ?? DEPTS[a.dept].color);
const chipAgent = a => `<span class="chip"><i style="background:${aColor(a)}"></i>${esc(a.name)}</span>`;

const QUICK = {
  ceo: ['Báo cáo nhanh tình hình mục tiêu hiện tại và 3 ưu tiên tuần này', 'Đề xuất bộ KPI cho từng phòng ban', 'Rủi ro lớn nhất của kế hoạch hiện tại là gì? Cách phòng tránh?'],
  research: ['Phân tích 5 đối thủ chính và điểm khác biệt của chúng ta', 'Xây dựng 3 chân dung khách hàng (persona) chi tiết', 'Đề xuất chiến lược giá và gói sản phẩm'],
  sales: ['Viết kịch bản tư vấn từ chào hỏi đến chốt đơn', 'Soạn 10 mẫu xử lý từ chối (đắt, để suy nghĩ, so sánh…)', 'Mẫu tin nhắn chào cho WhatsApp (tiếng Anh), KakaoTalk (tiếng Hàn) và Messenger'],
  care: ['Xây dựng quy trình xử lý khiếu nại 5 bước', 'Soạn mẫu phản hồi đánh giá 1–2 sao trên Google/Facebook', 'Thiết kế khảo sát feedback sau mua 5 câu'],
  content: ['Lên lịch nội dung 30 ngày cho Facebook & TikTok', 'Viết 10 hook mở đầu video gây tò mò', 'Viết bài quảng cáo Facebook theo công thức AIDA'],
  design: ['Brief bộ banner quảng cáo Facebook (1:1, 4:5, 9:16)', 'Đề xuất bộ nhận diện: màu HEX, font, phong cách hình ảnh', 'Viết 5 prompt tạo ảnh sản phẩm bằng AI'],
  video: ['Kịch bản Reels/TikTok 30 giây giới thiệu sản phẩm', 'Shot list quay video review thực tế', 'Ý tưởng series video 7 tập'],
  ads: ['Lập cấu trúc chiến dịch Google Ads + Meta Ads cho từng thị trường', 'Phân bổ ngân sách quảng cáo theo thị trường & kênh, kèm KPI CPA/ROAS', 'Kế hoạch tracking: pixel, Conversions API, GA4, UTM', 'Viết 5 mẫu quảng cáo cho mỗi thị trường bằng ngôn ngữ bản địa'],
  dev: ['Audit SEO kỹ thuật & tốc độ cho website', 'Rà lỗi và đề xuất sửa các file đang mở', 'Đề xuất cải thiện tỉ lệ chuyển đổi trang chủ'],
};

// ================= State =================
const KEY = 'aiOffice.v1';
const DEFAULT = () => ({
  settings: { provider: 'demo', apiKey: '', model: 'claude-sonnet-5-5', baseUrl: 'https://api.openai.com/v1', webSearch: true, ghToken: '', ghRepo: '', ghBranch: 'main', relayUrl: '', relayToken: '' },
  company: { name: 'Công ty của tôi', product: '', website: '', audience: '', voice: 'Thân thiện, chuyên nghiệp', notes: '', markets: ['cn', 'kr', 'cis', 'en'], marketsExtra: '' },
  chats: {}, goals: [], activeGoal: null, log: [], inbox: [], relayAfter: 0, devFiles: [], devTree: [],
});
let S;
try {
  const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
  S = Object.assign(DEFAULT(), raw);
  S.settings = { ...DEFAULT().settings, ...raw.settings };
  S.company = { ...DEFAULT().company, ...raw.company };
} catch { S = DEFAULT(); }
for (const g of S.goals) { if (g.status === 'planning') g.status = 'error', g.error = 'Bị gián đoạn khi đang lập kế hoạch.'; for (const t of g.tasks || []) if (t.status === 'doing') t.status = 'todo'; }
let saveTimer;
const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('save failed', e); } }, 150); };
const activeGoal = () => S.goals.find(g => g.id === S.activeGoal) || S.goals[0] || null;

function log(agentId, text, type = '') {
  S.log.push({ ts: Date.now(), agentId, text, type });
  if (S.log.length > 300) S.log.splice(0, S.log.length - 300);
  save(); renderLog();
}
function renderLog() {
  $('#logList').innerHTML = S.log.slice(-40).reverse().map(l => {
    const a = agent(l.agentId) || AGENTS[0];
    return `<div class="log-i ${l.type}"><span class="dot" style="background:${aColor(a)}"></span><time>${new Date(l.ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</time><span><b>${esc(a.name)}</b> · ${esc(l.text)}</span></div>`;
  }).join('') || '<div class="muted">Chưa có hoạt động.</div>';
}

// ================= LLM =================
const isDemo = () => S.settings.provider === 'demo' || (S.settings.provider !== 'manual' && !S.settings.apiKey);

// ---------- Chế độ Thủ công: copy yêu cầu sang trang chat AI, dán kết quả về ----------
const KIND_T = { plan: 'Lập chiến lược & chia việc', task: 'Thực hiện nhiệm vụ', review: 'Review kết quả', report: 'Báo cáo tổng kết', reply: 'Soạn trả lời khách', chat: 'Trả lời Owner' };
const manualQueue = []; let manualCur = null;
function manualPrompt(system, messages, agentId) {
  let p = `# VAI TRÒ & BỐI CẢNH\n${system}`;
  if (SEARCH_AGENTS.includes(agentId)) p += `\n\n(Nếu bạn có công cụ tìm kiếm web, hãy tìm dữ liệu thật và ghi nguồn; không bịa số liệu.)`;
  const hist = messages.slice(0, -1);
  if (hist.length) p += `\n\n# HỘI THOẠI TRƯỚC\n` + hist.map(m => `${m.role === 'user' ? 'Owner/Khách' : 'Bạn'}: ${typeof m.content === 'string' ? m.content : ''}`).join('\n\n');
  p += `\n\n# YÊU CẦU\n${messages.at(-1)?.content || ''}`;
  return p;
}
function manualLLM(kind, agentId, system, messages) {
  return new Promise((resolve, reject) => {
    manualQueue.push({ kind, agentId, prompt: manualPrompt(system, messages, agentId), resolve, reject });
    if (!manualCur) manualNext();
  });
}
function manualNext() {
  manualCur = manualQueue.shift() || null;
  const m = $('#manualModal');
  if (!manualCur) { m.classList.add('hidden'); return; }
  const a = agent(manualCur.agentId) || agent('ceo');
  $('#mTitle').textContent = `📋 ${a.name} · ${KIND_T[manualCur.kind] || 'Yêu cầu'}`;
  $('#mQueue').textContent = manualQueue.length ? `(còn ${manualQueue.length} yêu cầu chờ)` : '';
  $('#mPrompt').value = manualCur.prompt; $('#mAnswer').value = '';
  $('#mJson').classList.toggle('hidden', !['plan', 'review'].includes(manualCur.kind));
  m.classList.remove('hidden');
}
function manualDone(ok) {
  if (!manualCur) return;
  const ans = $('#mAnswer').value.trim();
  if (ok && !ans) { $('#mAnswer').focus(); return; }
  const cur = manualCur;
  if (ok) cur.resolve(ans); else cur.reject(new Error('Owner đã bỏ qua yêu cầu (chế độ thủ công)'));
  manualNext();
}
function companyCtx() {
  const c = S.company;
  return `\n\n# Hồ sơ doanh nghiệp\n- Tên: ${c.name}\n- Sản phẩm/dịch vụ: ${c.product || '(chưa cung cấp)'}\n- Website: ${c.website || '(chưa cung cấp)'}\n- Khách hàng mục tiêu: ${c.audience || '(chưa cung cấp)'}\n- Giọng thương hiệu: ${c.voice || '-'}\n- Ghi chú: ${c.notes || '-'}\n- Thị trường mục tiêu: ${activeMarkets().map(k => MARKETS[k].name).join(', ') || '(chưa chọn)'}\nMặc định trả lời bằng tiếng Việt. Không bịa số liệu thật; khi ước tính phải ghi rõ là ước tính.`;
}
function mergeMsgs(msgs) {
  const out = [];
  for (const m of msgs) {
    if (!m.content) continue;
    if (out.length && out.at(-1).role === m.role) out.at(-1).content += '\n\n' + m.content;
    else out.push({ role: m.role, content: m.content });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  return out;
}
const SEARCH_AGENTS = ['research', 'ads', 'content', 'ceo', 'care'];
const canSearch = id => S.settings.provider === 'anthropic' && S.settings.webSearch !== false && SEARCH_AGENTS.includes(id);
const SEARCH_RULE = `\n\nBạn có công cụ tìm kiếm web (web_search). Với câu hỏi cần dữ liệu thật (đối thủ, giá, review, số bài viết, xu hướng, quảng cáo đang chạy…), hãy chủ động tìm nhiều lượt với từ khoá bằng ngôn ngữ của thị trường (vd tiếng Hàn cho Naver, tiếng Trung cho Xiaohongshu/Dianping). Phân biệt rõ: số liệu đọc được từ nguồn (ghi nguồn), số ước tính (ghi "ước tính"), và điều chưa xác minh được (nói thẳng là chưa tìm thấy, gợi ý cách kiểm tra thủ công). Không bịa số liệu.`;
const NAVER_TOOL = {
  name: 'naver_search',
  description: 'Tìm trên Naver (Hàn Quốc) qua Naver Search API chính thức. Trả về "total" = tổng số kết quả Naver đếm được cho truy vấn, và danh sách bài mẫu (tiêu đề, link, ngày đăng, tên blog/cafe). Dùng để đo độ phủ của thương hiệu/đối thủ trên Naver Blog (blog), Naver Cafe (cafearticle), tin tức (news), KnowledgeiN (kin), web (webkr). Mẹo: với Naver Cafe (cafearticle) LUÔN tìm bằng tên tiếng Anh viết thường như khách Hàn hay gõ (vd "mer spa phu quoc"), rồi mới thử tên tiếng Hàn; với Blog thử cả hai; đặt tên trong dấu ngoặc kép để tìm cụm chính xác; dùng sort=date để xem bài mới nhất; xem vài bài mẫu để kiểm tra kết quả có đúng đối tượng không.',
  input_schema: { type: 'object', properties: { query: { type: 'string', description: 'Từ khoá, ưu tiên tiếng Hàn' }, type: { type: 'string', enum: ['blog', 'cafearticle', 'news', 'kin', 'webkr'] }, sort: { type: 'string', enum: ['sim', 'date'] }, display: { type: 'integer', minimum: 1, maximum: 30 }, start: { type: 'integer', minimum: 1, maximum: 1000 } }, required: ['query', 'type'] },
};
const NAVER_RULE = `\n\nBạn có công cụ naver_search (Naver Search API chính thức). Khi cần đo sự hiện diện trên Naver (số bài blog, bài cafe, tin tức, hỏi đáp), hãy gọi công cụ này thay vì đoán, với nhiều biến thể tên — trên Naver Cafe bắt buộc dùng tên tiếng Anh (vd "mer spa phu quoc"), trên Blog thử cả tiếng Anh và tiếng Hàn (có/không kèm 푸꾸옥/Phu Quoc). Trình bày bảng: đối thủ × kênh × total × bài mới nhất, ghi rõ "total là số kết quả Naver trả về cho truy vấn, có thể lẫn bài không liên quan", và dẫn link vài bài tiêu biểu.`;
const canNaver = id => S.settings.provider === 'anthropic' && !!S.settings.relayUrl && S.settings.naver !== false && SEARCH_AGENTS.includes(id);
async function relayGet(path) {
  const s = S.settings; if (!s.relayUrl) throw new Error('Chưa cấu hình Relay server URL trong ⚙️ Cài đặt');
  const r = await fetch(s.relayUrl.replace(/\/$/, '') + path, { headers: s.relayToken ? { Authorization: 'Bearer ' + s.relayToken } : {} });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false) throw new Error(j.error || 'HTTP ' + r.status);
  return j;
}
const runNaverTool = inp => relayGet('/api/naver?' + new URLSearchParams({ type: inp.type || 'blog', q: inp.query || '', display: String(Math.min(30, inp.display || 10)), start: String(inp.start || 1), sort: inp.sort || 'sim' }));
async function llm({ system, messages, kind = 'chat', agentId, ctx = {}, maxTokens = 4096, search = false, naver = false }) {
  const st = S.settings;
  if (isDemo()) return mockLLM(kind, agentId, ctx, messages);
  messages = mergeMsgs(messages);
  if (st.provider === 'manual') return manualLLM(kind, agentId, system, messages);
  if (st.provider === 'anthropic') {
    const tools = [];
    if (search) tools.push({ type: 'web_search_20250305', name: 'web_search', max_uses: 10 });
    if (naver) tools.push(NAVER_TOOL);
    const body = { model: st.model || 'claude-sonnet-5-5', max_tokens: tools.length ? Math.max(maxTokens, 8000) : maxTokens, system: system + (search ? SEARCH_RULE : '') + (naver ? NAVER_RULE : '') };
    if (tools.length) body.tools = tools;
    const conv = [...messages]; const blocks = []; let searches = 0, naverCalls = 0;
    for (let round = 0; round < 16; round++) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': st.apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ ...body, messages: conv }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error?.message || `HTTP ${r.status}`);
      const content = j.content || [];
      blocks.push(...content);
      const last = conv.at(-1);
      if (last.role === 'assistant') last.content.push(...content); else conv.push({ role: 'assistant', content: [...content] });
      searches += j.usage?.server_tool_use?.web_search_requests || 0;
      if (j.stop_reason === 'pause_turn') continue;
      if (j.stop_reason === 'tool_use') {
        const uses = content.filter(b => b.type === 'tool_use'); if (!uses.length) break;
        const results = [];
        for (const u of uses) {
          try {
            if (u.name !== 'naver_search') throw new Error('Công cụ không tồn tại');
            if (agentId) setStatus(agentId, 'working', `Tra Naver: ${u.input?.query || ''}`);
            const out = await runNaverTool(u.input || {}); naverCalls++;
            results.push({ type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(out).slice(0, 12000) });
          } catch (e) { results.push({ type: 'tool_result', tool_use_id: u.id, content: 'Lỗi: ' + e.message, is_error: true }); }
        }
        conv.push({ role: 'user', content: results });
        continue;
      }
      break;
    }
    let text = ''; let prevText = true;
    for (const b of blocks) { if (b.type === 'text') { text += (!prevText && text ? '\n\n' : '') + b.text; prevText = true; } else prevText = false; }
    text = text.trim();
    const src = new Map();
    for (const b of blocks) for (const c of b.citations || []) if (c.url && !src.has(c.url)) src.set(c.url, c.title || c.url);
    if (src.size) text += `\n\n---\n**Nguồn tham khảo (${searches} lượt tìm kiếm):**\n` + [...src].map(([u, t]) => `- [${t.replace(/[\[\]]/g, '')}](${u})`).join('\n');
    if (searches && agentId) log(agentId, `Đã tra cứu web ${searches} lượt`);
    if (naverCalls && agentId) log(agentId, `Đã tra Naver Search API ${naverCalls} lượt`);
    return text;
  }
  const r = await fetch((st.baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '') + '/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + st.apiKey },
    body: JSON.stringify({ model: st.model || 'gpt-4o-mini', max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...messages] }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || `HTTP ${r.status}`);
  return j.choices?.[0]?.message?.content || '';
}
function parseJSON(t) {
  const m = String(t).match(/```(?:json)?\s*([\s\S]*?)```/);
  const s = m ? m[1] : String(t);
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('AI không trả về JSON hợp lệ');
  return JSON.parse(s.slice(a, b + 1));
}

// ---------- Demo mode ----------
async function mockLLM(kind, agentId, ctx, messages) {
  await sleep(700 + Math.random() * 1300);
  const company = S.company.name;
  if (kind === 'plan') {
    const g = ctx;
    return JSON.stringify({
      analysis: `(DEMO) Mục tiêu "${g.goal}" cần đồng thời tăng nhận biết, chuyển đổi qua chat và giữ chân khách. Giả định: đã có sản phẩm & website, chưa có quy trình bán hàng đa kênh chuẩn.`,
      strategy: `## Chiến lược 3 giai đoạn\n1. **Hiểu thị trường (tuần 1):** persona, đối thủ, thông điệp chính.\n2. **Kích hoạt (tuần 2–4):** nội dung + video ngắn kéo khách về WhatsApp/KakaoTalk/Messenger; tư vấn theo kịch bản chuẩn.\n3. **Tối ưu & giữ chân (tuần 5+):** landing page tối ưu chuyển đổi, CSKH thu feedback, vòng lặp cải tiến.\n\n**Định hướng của Owner:** ${g.direction || '—'}`,
      kpis: ['Số lead vào kênh chat/tuần', 'Tỉ lệ chốt từ chat ≥ 15%', 'Thời gian phản hồi < 5 phút', 'Điểm hài lòng ≥ 4.5/5'],
      tasks: [
        { key: 'T1', title: 'Nghiên cứu khách hàng & đối thủ', assignee: 'research', description: 'Xây 3 persona, phân tích 5 đối thủ, đề xuất thông điệp khác biệt.', deliverable: 'Báo cáo thị trường + 3 persona', priority: 'cao', dependsOn: [] },
        { key: 'T2', title: 'Kịch bản tư vấn đa kênh', assignee: 'sales', description: 'Kịch bản tư vấn & chốt đơn cho WhatsApp, KakaoTalk, Messenger.', deliverable: 'Bộ kịch bản + mẫu tin nhắn', priority: 'cao', dependsOn: ['T1'] },
        { key: 'T3', title: 'Kế hoạch nội dung 30 ngày', assignee: 'content', description: 'Lịch nội dung theo phễu, 10 bài mẫu.', deliverable: 'Lịch nội dung + bài mẫu', priority: 'cao', dependsOn: ['T1'] },
        { key: 'T4', title: 'Brief thiết kế bộ ấn phẩm', assignee: 'design', description: 'Banner quảng cáo & bộ nhận diện cho chiến dịch.', deliverable: 'Design brief + prompt ảnh AI', priority: 'trung bình', dependsOn: ['T3'] },
        { key: 'T5', title: 'Kịch bản 3 video ngắn', assignee: 'video', description: 'Video TikTok/Reels kéo khách inbox.', deliverable: '3 kịch bản có phân cảnh', priority: 'trung bình', dependsOn: ['T3'] },
        { key: 'T6', title: 'Tối ưu landing page & nút chat', assignee: 'dev', description: 'Thêm nút WhatsApp/Kakao/Messenger, tối ưu tốc độ & SEO.', deliverable: 'Danh sách thay đổi + code', priority: 'trung bình', dependsOn: ['T3'] },
        ...activeMarkets().flatMap((k, i) => [{ key: 'A' + (i + 1), title: 'Chiến dịch quảng cáo ' + MARKETS[k].code, assignee: 'ads', market: k, description: 'Lập chiến dịch trên ' + MARKETS[k].ads, deliverable: 'Cấu trúc chiến dịch + ngân sách + mẫu quảng cáo', priority: 'cao', dependsOn: ['T3'] }, { key: 'L' + (i + 1), title: 'Nội dung bản địa hoá ' + MARKETS[k].code, assignee: 'content', market: k, description: 'Nội dung bằng ' + MARKETS[k].lang + ' cho ' + MARKETS[k].platforms, deliverable: '10 bài mẫu bản địa hoá', priority: 'trung bình', dependsOn: ['T3'] }]),
        { key: 'T7', title: 'Quy trình thu feedback & xử lý đánh giá', assignee: 'care', description: 'Quy trình CSKH sau mua, mẫu phản hồi đánh giá.', deliverable: 'Quy trình + mẫu phản hồi', priority: 'thấp', dependsOn: ['T1'] },
      ],
    });
  }
  if (kind === 'review') return JSON.stringify({ approved: true, score: 8, feedback: '(DEMO) Đạt yêu cầu. Khi kết nối AI thật, CEO sẽ chấm điểm và yêu cầu sửa cụ thể nếu chưa đạt.' });
  if (kind === 'report') return `# Báo cáo tổng kết (DEMO)\n\n**Mục tiêu:** ${ctx.goal}\n\n## 1. Tóm tắt\nCác phòng ban đã hoàn thành ${ctx.tasks.filter(t => t.output).length}/${ctx.tasks.length} đầu việc.\n\n## 2. Kế hoạch 30 ngày\n| Tuần | Việc | Phụ trách | KPI |\n|---|---|---|---|\n| 1 | Chốt persona & thông điệp | R&D | 3 persona |\n| 2 | Đăng nội dung + video | Marketing | 20 bài, 6 video |\n| 3 | Chạy tư vấn đa kênh | Tư vấn | 15% chốt |\n| 4 | Thu feedback, tối ưu | CSKH + IT | ≥ 4.5/5 |\n\n## 3. Cần Owner quyết định\n- Ngân sách quảng cáo\n- Kênh ưu tiên\n\n> Đây là dữ liệu mẫu. Nhập API key trong ⚙️ Cài đặt để nhận báo cáo thật.`;
  if (kind === 'reply') return 'Dạ em chào anh/chị ạ! Cảm ơn anh/chị đã nhắn tin cho ' + company + '. Anh/chị cho em xin thêm nhu cầu cụ thể để em tư vấn chính xác nhất nhé ạ? (bản nháp DEMO)';
  if (kind === 'task') {
    const { t } = ctx; const a = agent(agentId);
    return `# ${t.title}\n*${a.name} — bản DEMO*\n\n## Mục tiêu\n${t.description}\n\n## Kết quả\n- Đầu ra: **${t.deliverable}**\n- Gợi ý triển khai bước 1, 2, 3…\n\n| Hạng mục | Nội dung | Ghi chú |\n|---|---|---|\n| A | … | … |\n| B | … | … |\n\n> Đây là câu trả lời mẫu. Vào **⚙️ Cài đặt → Bộ não AI** để nhập API key; khi đó ${a.name} sẽ làm việc thật với nội dung chi tiết.${ctx.feedback ? `\n\n**Đã sửa theo góp ý:** ${ctx.feedback}` : ''}`;
  }
  const last = messages.filter(m => m.role === 'user').at(-1)?.content || '';
  return `(DEMO) **${agent(agentId).name}** đã nhận: “${last.slice(0, 160)}”.\n\nNhập API key trong ⚙️ Cài đặt để mình trả lời thật nhé.`;
}

// ================= Agent status =================
const status = {}, busy = {};
let openId = null; const chatPending = {};
const ST_TXT = { idle: 'Sẵn sàng', working: 'Đang làm', done: 'Vừa xong', error: 'Lỗi' };
const ST_COL = { idle: 0x6b7280, working: 0xf59e0b, done: 0x22c55e, error: 0xef4444 };
function setStatus(id, st, label) {
  status[id] = st;
  const v = views[id];
  if (v) {
    v.ring.material.color.setHex(ST_COL[st]);
    v.dot.style.background = hex(ST_COL[st]);
    v.bubbleObj.visible = st === 'working';
    if (st === 'working') v.bubble.textContent = '⌨️ ' + (label || 'Đang làm việc…');
  }
  if (openId === id) renderSideHeader();
}
function begin(id, label) { busy[id] = (busy[id] || 0) + 1; setStatus(id, 'working', label); }
function end(id, ok = true) {
  busy[id] = Math.max(0, (busy[id] || 1) - 1);
  if (busy[id] === 0) { setStatus(id, ok ? 'done' : 'error'); setTimeout(() => { if (!busy[id]) setStatus(id, 'idle'); }, ok ? 3500 : 7000); }
}

// ================= 3D scene =================
const container = $('#scene');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(innerWidth, innerHeight);
labelRenderer.domElement.className = 'labels';
container.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f19);
scene.fog = new THREE.Fog(0x0b0f19, 45, 90);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 24, 28);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, -1);
controls.enableDamping = true;
controls.maxPolarAngle = 1.35;
controls.minDistance = 7;
controls.maxDistance = 60;
let focusTarget = null;
controls.addEventListener('start', () => { focusTarget = null; });

scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a1e28, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(12, 26, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70 });
scene.add(sun);
const warm = new THREE.PointLight(0xffc27a, 30, 22); warm.position.set(0, 5, -9); scene.add(warm);

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
function box(w, h, d, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }

// floor & walls
const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 40), M(0x262d3d, { roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(40, 20, 0x39425a, 0x2f3749); grid.position.y = 0.005; scene.add(grid);
const wallMat = M(0x30384b);
scene.add(box(42, 6, 0.4, wallMat, 0, 3, -20));
scene.add(box(0.4, 6, 40, wallMat, -21, 3, 0));
// leadership glass room
const glass = new THREE.MeshPhysicalMaterial({ color: 0xa8c8ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1 });
for (const [w, x, z, rot] of [[5.2, -4.4, -4.5, 0], [5.2, 4.4, -4.5, 0], [9, -7, -9, Math.PI / 2], [9, 7, -9, Math.PI / 2]]) {
  const p = new THREE.Mesh(new THREE.BoxGeometry(w, 2.6, 0.06), glass); p.position.set(x, 1.3, z); p.rotation.y = rot; scene.add(p);
}
const meet = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 32), M(0x6b4f3a)); meet.position.set(0, 0.75, -11.5); meet.castShadow = true; scene.add(meet);
scene.add(box(0.15, 0.75, 0.15, M(0x222), 0, 0.37, -11.5));

// zones
function zone(x, z, w, d, color, text) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.13 }));
  p.rotation.x = -Math.PI / 2; p.position.set(x, 0.02, z); scene.add(p);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, d)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }));
  edges.rotation.x = -Math.PI / 2; edges.position.set(x, 0.03, z); scene.add(edges);
  const el = document.createElement('div'); el.className = 'zone-label'; el.textContent = text; el.style.color = hex(color);
  const o = new CSS2DObject(el); o.position.set(x, 0.05, z + d / 2 - 0.4); scene.add(o);
  return el;
}
zone(0, -9, 14, 9, DEPTS.lead.color, 'Ban lãnh đạo');
zone(-13, 2.5, 9, 14, DEPTS.sales.color, 'Tư vấn & CSKH');
const mktZoneLabel = zone(12.25, 2.5, 11.5, 14, DEPTS.mkt.color, 'Marketing');
const updateMktZone = () => { mktZoneLabel.textContent = 'Marketing · ' + (activeMarkets().map(k => MARKETS[k].code).join(' · ') || 'chưa chọn thị trường'); };
zone(-3.5, 5.5, 6, 7, DEPTS.it.color, 'IT');
zone(3.5, 5.5, 6, 7, DEPTS.rd.color, 'R&D');

// plants
function plant(x, z) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 16), M(0xd6cfc4)); pot.position.set(x, 0.3, z); pot.castShadow = true; scene.add(pot);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), M(0x3f9a5a, { flatShading: true })); leaves.position.set(x, 1.15, z); leaves.castShadow = true; scene.add(leaves);
}
[[-19, -18], [19, -18], [-19, 12], [19, 12], [-7.8, -4.5], [7.8, -4.5], [0, 12]].forEach(p => plant(...p));

// wall dashboard
const boardCanvas = document.createElement('canvas'); boardCanvas.width = 1024; boardCanvas.height = 512;
const boardTex = new THREE.CanvasTexture(boardCanvas); boardTex.colorSpace = THREE.SRGBColorSpace;
const wallBoard = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: boardTex }));
wallBoard.position.set(0, 3.2, -19.75); scene.add(wallBoard);
function wrapText(c, text, x, y, maxW, lh, maxLines) {
  const words = String(text).split(/\s+/); const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => c.fillText(i === maxLines - 1 && lines.length > maxLines ? l + '…' : l, x, y + i * lh));
}
function drawWall() {
  const c = boardCanvas.getContext('2d');
  c.fillStyle = '#0d1322'; c.fillRect(0, 0, 1024, 512);
  c.strokeStyle = '#f5b942'; c.lineWidth = 6; c.strokeRect(3, 3, 1018, 506);
  c.fillStyle = '#f5b942'; c.font = 'bold 34px system-ui, sans-serif'; c.fillText('MỤC TIÊU HIỆN TẠI', 44, 70);
  c.fillStyle = '#e7ecf5'; c.font = '600 38px system-ui, sans-serif';
  const g = activeGoal();
  if (!g) { wrapText(c, 'Chưa có mục tiêu — bấm “Giao mục tiêu” để bắt đầu.', 44, 140, 936, 50, 3); boardTex.needsUpdate = true; return; }
  wrapText(c, g.goal, 44, 140, 936, 50, 3);
  const n = g.tasks.length, d = g.tasks.filter(t => t.status === 'done').length, r = g.tasks.filter(t => t.status === 'review').length, w = g.tasks.filter(t => t.status === 'doing').length;
  const pct = n ? (d + r * 0.6) / n : 0;
  c.fillStyle = '#232b3d'; c.fillRect(44, 330, 936, 30);
  c.fillStyle = '#22c55e'; c.fillRect(44, 330, 936 * pct, 30);
  c.fillStyle = '#9aa4b8'; c.font = '30px system-ui, sans-serif';
  c.fillText(g.status === 'planning' ? 'CEO đang lập chiến lược…' : `Hoàn thành ${d}/${n} · Chờ duyệt ${r} · Đang làm ${w}`, 44, 420);
  boardTex.needsUpdate = true;
}

// workstations
const views = {}; const pickables = [];
function buildStation(a) {
  const g = new THREE.Group(); g.position.set(a.pos[0], 0, a.pos[1]); g.rotation.y = a.rot || 0;
  const color = a.color ?? DEPTS[a.dept].color;
  const wood = M(0x8a6a4f, { roughness: 0.6 }), dark = M(0x1f2430, { roughness: 0.4, metalness: 0.4 });
  g.add(box(2.4, 0.08, 1.2, wood, 0, 0.76, 0));
  for (const [x, z] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]]) g.add(box(0.06, 0.76, 0.06, dark, x, 0.38, z));
  g.add(box(1.0, 0.6, 0.05, dark, 0, 1.17, -0.35));
  g.add(box(0.08, 0.3, 0.08, dark, 0, 0.92, -0.35));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.52), new THREE.MeshStandardMaterial({ color: 0x0a0d14, emissive: color, emissiveIntensity: 0.3 }));
  screen.position.set(0, 1.17, -0.32); g.add(screen);
  g.add(box(0.6, 0.02, 0.2, dark, 0, 0.81, 0.15));
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 12), M(0xffffff)); mug.position.set(0.8, 0.87, 0.1); g.add(mug);
  // chair
  const chairMat = M(0x2b3245);
  g.add(box(0.62, 0.08, 0.6, chairMat, 0, 0.48, 0.95));
  g.add(box(0.62, 0.65, 0.08, chairMat, 0, 0.85, 1.27));
  g.add(box(0.08, 0.44, 0.08, dark, 0, 0.22, 0.95));
  // character
  const char = new THREE.Group(); char.position.set(0, 0, 0.92);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.45, 6, 16), M(color, { roughness: 0.55 })); body.position.y = 0.98; body.castShadow = true;
  const head = new THREE.Group(); head.position.y = 1.6;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 16), M(0xf2c9a0)); skull.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.225, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2.1), M(a.id === 'owner' ? 0x5b3a1a : 0x1d1d22)); hair.rotation.x = 0.25;
  head.add(skull, hair);
  const armL = box(0.1, 0.42, 0.1, M(color), -0.33, 1.02, -0.18); armL.rotation.x = 0.9;
  const armR = box(0.1, 0.42, 0.1, M(color), 0.33, 1.02, -0.18); armR.rotation.x = 0.9;
  char.add(body, head, armL, armR); g.add(char);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.76, 40), new THREE.MeshBasicMaterial({ color: ST_COL.idle, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.03, 0.92); g.add(ring);
  // labels
  const el = document.createElement('div'); el.className = 'lbl';
  el.innerHTML = `<div class="n"><i></i>${esc(a.name)}</div><div class="r">${esc(a.role)}</div>`;
  el.addEventListener('click', () => openAgent(a.id));
  const lbl = new CSS2DObject(el); lbl.position.set(0, 2.25, 0.92); g.add(lbl);
  const bubble = document.createElement('div'); bubble.className = 'bubble';
  const bubbleObj = new CSS2DObject(bubble); bubbleObj.position.set(0, 2.85, 0.92); bubbleObj.visible = false; g.add(bubbleObj);
  g.traverse(o => { if (o.isMesh) { o.userData.agentId = a.id; pickables.push(o); } });
  scene.add(g);
  views[a.id] = { g, char, head, armL, armR, screen, ring, dot: el.querySelector('i'), bubble, bubbleObj, phase: Math.random() * 6 };
}
AGENTS.forEach(buildStation);
AGENTS.forEach(a => setStatus(a.id, 'idle'));

// picking
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function pick(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  return ray.intersectObjects(pickables, false)[0]?.object.userData.agentId;
}
let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener('pointerup', e => {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) { const id = pick(e); if (id) openAgent(id); }
  down = null;
});
renderer.domElement.addEventListener('pointermove', e => { if (!e.buttons) renderer.domElement.style.cursor = pick(e) ? 'pointer' : 'default'; });
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); labelRenderer.setSize(innerWidth, innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  for (const a of AGENTS) {
    const v = views[a.id];
    if (status[a.id] === 'working') {
      v.char.position.y = Math.abs(Math.sin(t * 7 + v.phase)) * 0.04;
      v.head.rotation.y = Math.sin(t * 2.5 + v.phase) * 0.3;
      v.armL.rotation.x = 0.9 + Math.sin(t * 18) * 0.15; v.armR.rotation.x = 0.9 + Math.cos(t * 18) * 0.15;
      v.screen.material.emissiveIntensity = 0.65 + Math.sin(t * 14) * 0.25;
      v.ring.scale.setScalar(1 + Math.sin(t * 5) * 0.06);
    } else {
      v.char.position.y = Math.sin(t * 1.4 + v.phase) * 0.012;
      v.head.rotation.y *= 0.92; v.armL.rotation.x = v.armR.rotation.x = 0.9;
      v.screen.material.emissiveIntensity = 0.3; v.ring.scale.setScalar(1);
    }
  }
  if (focusTarget) { controls.target.lerp(focusTarget, 0.07); if (controls.target.distanceTo(focusTarget) < 0.05) focusTarget = null; }
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}
animate();

// ================= Modals =================
const openModal = id => { if (!$('#' + id)) return; $('#' + id).classList.remove('hidden'); if (id === 'boardModal') renderBoardBody(); if (id === 'inboxModal') renderInbox(); if (id === 'settingsModal') fillSettings(); if (id === 'goalModal') renderGoalHistory(); if (id === 'marketModal') renderMarkets(); if (id === 'coordModal') renderCoord(); };
const closeModal = id => $('#' + id).classList.add('hidden');
document.querySelectorAll('.modal:not(#manualModal)').forEach(m => m.addEventListener('mousedown', e => { if (e.target === m) m.classList.add('hidden'); }));
addEventListener('keydown', e => { if (e.key === 'Escape') { const open = [...document.querySelectorAll('.modal:not(.hidden):not(#manualModal)')].pop(); if (open) open.classList.add('hidden'); } });

// ================= Side panel =================
function openAgent(id) {
  const a = agent(id); const v = views[id];
  focusTarget = new THREE.Vector3().setFromMatrixPosition(v.g.matrixWorld).setY(1);
  if (a.human) { openModal('goalModal'); return; }
  openId = id; $('#side').classList.remove('hidden');
  renderSideHeader(); renderChat(); renderSideTasks(); renderTools();
}
$('#sClose').onclick = () => { openId = null; $('#side').classList.add('hidden'); };
$('#sTabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-tab]'); if (!b) return;
  document.querySelectorAll('#sTabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('#side .tab').forEach(x => x.classList.toggle('on', x.id === 'tab-' + b.dataset.tab));
});
const showTab = name => $(`#sTabs button[data-tab="${name}"]`).click();
function renderSideHeader() {
  if (!openId) return; const a = agent(openId);
  $('#sAvatar').style.background = aColor(a); $('#sAvatar').textContent = a.name[0];
  $('#sName').textContent = a.name; $('#sRole').textContent = a.role;
  const st = status[openId] || 'idle'; const s = $('#sStatus'); s.className = 'status ' + st; s.textContent = ST_TXT[st];
}
function renderChat() {
  if (!openId) return; const a = agent(openId); const h = S.chats[openId] || [];
  const el = $('#chatList');
  el.innerHTML = (h.length ? '' : `<div class="msg note">Trao đổi trực tiếp với ${esc(a.name)}: giao việc nhanh, hỏi ý kiến, hoặc chọn mẫu ở tab 🧰 Công cụ.</div>`)
    + h.map((m, i) => m.role === 'user' ? `<div class="msg user">${esc(m.content).replace(/\n/g, '<br>')}</div>`
      : m.role === 'assistant' ? `<div class="msg assistant"><div class="md">${md(m.content)}</div><div class="actions" style="margin-top:6px"><button class="sm" data-act="copy" data-ref="chat:${openId}:${i}">📋 Copy</button>${prButton(m.content, `chat:${openId}:${i}`)}</div></div>`
        : `<div class="msg note">${esc(m.content)}</div>`).join('')
    + (chatPending[openId] ? `<div class="msg assistant typing">${esc(a.name)} đang soạn…</div>` : '');
  el.scrollTop = el.scrollHeight;
}
function renderSideTasks() {
  if (!openId) return;
  const items = [];
  for (const g of S.goals) for (const t of g.tasks || []) if (t.assignee === openId || (openId === 'ceo')) items.push({ g, t });
  const list = openId === 'ceo' ? items.filter(x => x.t.status === 'review') : items;
  $('#sTasks').innerHTML = (openId === 'ceo' ? `<p class="muted">CEO quản lý toàn bộ kế hoạch. Dưới đây là các việc đang chờ CEO/Owner duyệt.</p><button class="sm primary" data-open="boardModal">📋 Mở bảng công việc</button><div style="height:10px"></div>` : '')
    + (list.length ? list.map(({ g, t }) => `<div class="stask" data-task="${g.id}:${t.id}"><div class="chips"><span class="chip">${esc(t.key)}</span><span class="chip">${STATUS_T[t.status]}</span>${openId === 'ceo' ? chipAgent(agent(t.assignee)) : ''}</div><div style="font-weight:600;margin-top:6px">${esc(t.title)}</div><div class="muted">Mục tiêu: ${esc(g.goal.slice(0, 80))}</div></div>`).join('') : '<p class="muted">Chưa có việc nào.</p>');
}
function renderTools() {
  if (!openId) return; const id = openId; let html = '';
  html += `<div class="tool"><h4>⚡ Giao việc nhanh</h4><div class="quick">${(QUICK[id] || []).map(q => `<button class="sm" data-quick="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;
  if (id === 'sales' || id === 'care') {
    const unread = S.inbox.filter(m => m.dir === 'in' && !m.read).length;
    html += `<div class="tool"><h4>💬 Kênh chat</h4><div class="chips">${Object.values(CH).map(c => `<span class="chip"><i style="background:${c.color}"></i>${c.name}</span>`).join('')}</div>
      <p class="muted">${S.settings.relayUrl ? (relayOk ? '✅ Đã kết nối relay server – tin nhắn thật sẽ về Hộp thư.' : '⚠️ Chưa kết nối được relay server – kiểm tra URL/token.') : 'Chưa cấu hình relay server: Hộp thư đang ở chế độ thử nghiệm. Xem README để nối WhatsApp/Kakao/Messenger thật.'}</p>
      <button class="sm primary" data-open="inboxModal">Mở Hộp thư (${unread} chưa đọc)</button></div>`;
  }
  if (id === 'research') {
    html += `<div class="tool"><h4>📊 Đo độ phủ trên Naver (Hàn Quốc)</h4>
      <p class="muted">${S.settings.relayUrl ? 'Mỗi dòng một từ khoá (nên nhập cả tên tiếng Hàn, vd <code>"라이온 스파" 푸꾸옥</code>). Hệ thống lấy số liệu thật từ Naver Search API.' : '⚠️ Cần relay server đã cấu hình khoá Naver (xem README mục Naver).'}</p>
      <textarea id="nvKeys" rows="5" placeholder="mer spa phu quoc&#10;lion spa phu quoc&#10;라이온 스파 푸꾸옥">${esc(naverKeys)}</textarea>
      <div class="actions"><button class="sm primary" data-act="nvRun">📊 Đo số liệu</button>${naverStats.length ? '<button class="sm" data-act="nvSend">🧠 Gửi Linh phân tích</button>' : ''}</div>
      ${naverStats.length ? `<div class="md" style="margin-top:8px">${md(naverTable())}</div>` : ''}</div>`;
  }
  if (id === 'dev') {
    const s = S.settings;
    html += `<div class="tool"><h4>🔧 GitHub website</h4><div class="muted">${s.ghRepo ? `Repo <b>${esc(s.ghRepo)}</b> · nhánh <b>${esc(s.ghBranch || 'main')}</b>${s.ghToken ? '' : ' · ⚠️ thiếu token'}` : 'Chưa cấu hình – vào ⚙️ Cài đặt → GitHub'}</div>
      <div class="row" style="margin-top:8px"><input id="ghPath" placeholder="vd: index.html hoặc src/App.jsx"><button class="sm" data-act="ghRead" style="flex:0 0 auto;min-width:0">Đọc file</button></div>
      <div class="actions"><button class="sm" data-act="ghTree">🌳 Tải cấu trúc repo${S.devTree.length ? ` (${S.devTree.length} file)` : ''}</button></div>
      ${S.devFiles.map((f, i) => `<div class="file-chip"><span>📄 ${esc(f.path)} <span class="muted">(${f.content.length.toLocaleString()} ký tự)</span></span><button class="sm" data-act="ghRm" data-i="${i}">✕</button></div>`).join('')}
      <p class="muted">File đã mở được đưa vào ngữ cảnh của ${esc(agent('dev').name)}. Khi IT trả về code dạng <code>${FENCE}file:đường/dẫn</code>, bấm “🚀 Tạo Pull Request” để đẩy lên GitHub — bạn duyệt & merge trên GitHub.</p></div>`;
  }
  $('#sTools').innerHTML = html;
}
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatInput').value.trim(); if (!v || !openId) return; $('#chatInput').value = ''; sendChat(openId, v); });
$('#chatInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#chatForm').requestSubmit(); } });

async function sendChat(id, text) {
  const a = agent(id); const h = (S.chats[id] ||= []);
  h.push({ role: 'user', content: text, ts: Date.now() });
  chatPending[id] = true; renderChat(); begin(id, 'Trả lời Owner…');
  let ok = true;
  try {
    const msgs = h.filter(m => m.role === 'user' || m.role === 'assistant').slice(-16).map(m => ({ role: m.role, content: m.content }));
    let sys = sysFor(id);
    const g = activeGoal();
    if (g) sys += `\n\n# Mục tiêu công ty hiện tại\n${g.goal}\n${(g.strategy || '').slice(0, 1500)}`;
    if (id === 'ceo' && g) sys += `\n\n# Tiến độ\n${g.tasks.map(t => `- [${t.key}] ${t.title} (${agent(t.assignee).name}): ${STATUS_T[t.status]}`).join('\n')}`;
    if (id === 'dev') sys += devCtx();
    const out = await llm({ system: sys, messages: msgs, kind: 'chat', agentId: id, ctx: { text }, search: canSearch(id), naver: canNaver(id) });
    h.push({ role: 'assistant', content: out, ts: Date.now() });
    log(id, 'Đã trả lời Owner');
  } catch (e) { ok = false; h.push({ role: 'note', content: '⚠️ ' + e.message }); log(id, 'Lỗi: ' + e.message, 'err'); }
  chatPending[id] = false; end(id, ok); save();
  if (openId === id) renderChat();
}

// ================= Goals / planning / execution =================
const STATUS_T = { todo: 'Chờ làm', doing: 'Đang làm', review: 'Chờ duyệt', done: 'Hoàn thành', error: 'Lỗi' };
let running = false;

$('#gSubmit').onclick = async () => {
  const goal = $('#gGoal').value.trim();
  if (!goal) { $('#gGoal').focus(); return; }
  const g = { id: uid(), goal, direction: $('#gDir').value.trim(), deadline: $('#gDeadline').value.trim(), budget: $('#gBudget').value.trim(), kpi: $('#gKpi').value.trim(), createdAt: Date.now(), tasks: [], status: 'planning' };
  const auto = $('#gAuto').checked;
  ['#gGoal', '#gDir', '#gDeadline', '#gBudget', '#gKpi'].forEach(s => $(s).value = '');
  S.goals.unshift(g); S.activeGoal = g.id; save();
  log('owner', 'Giao mục tiêu: ' + goal);
  closeModal('goalModal'); openModal('boardModal'); refresh();
  await planGoal(g);
  if (auto && g.status === 'planned') { await runAll(g); await reviewAll(g); await makeReport(g); }
};
function renderGoalHistory() {
  $('#goalHistory').innerHTML = S.goals.length ? `<h3 class="sec">Mục tiêu đã giao</h3>${S.goals.map(g => `<div class="stask" data-goal="${g.id}"><b>${esc(g.goal)}</b><div class="muted">${new Date(g.createdAt).toLocaleDateString('vi-VN')} · ${g.tasks.filter(t => t.status === 'done').length}/${g.tasks.length} việc hoàn thành</div></div>`).join('')}` : '';
}

async function planGoal(g) {
  g.status = 'planning'; g.error = ''; refresh();
  begin('ceo', 'Lập chiến lược…');
  log('ceo', `Nhận mục tiêu, đang phân tích & lập chiến lược`);
  const user = `Owner giao mục tiêu mới.
Mục tiêu: ${g.goal}
Định hướng: ${g.direction || '-'}
Thời hạn: ${g.deadline || '-'}
Ngân sách/nguồn lực: ${g.budget || '-'}
KPI mong muốn: ${g.kpi || '-'}

Hãy trả về DUY NHẤT một JSON hợp lệ (không thêm chữ nào khác) theo cấu trúc:
{"analysis":"phân tích ngắn tình hình & giả định","strategy":"chiến lược tổng thể dạng markdown: mục tiêu con, khách hàng, thông điệp, kênh, lộ trình theo giai đoạn","kpis":["KPI đo được"],"tasks":[{"key":"T1","title":"tên việc","assignee":"research|sales|care|content|design|video|dev","description":"mô tả chi tiết cần làm","deliverable":"sản phẩm đầu ra cụ thể","priority":"cao|trung bình|thấp","market":"all hoặc mã thị trường","dependsOn":["T.."]}]}
Mã thị trường hợp lệ: ${activeMarkets().join(', ') || '(không có)'} hoặc "all" nếu áp dụng chung.
Yêu cầu: 8–16 task, mỗi task giao đúng 1 người; bộ phận Marketing (content/design/video/ads) phụ trách toàn bộ thị trường mục tiêu: với mỗi thị trường liên quan tới mục tiêu phải có ít nhất 1 việc Digital Ads (ads) và 1 việc nội dung bản địa hoá, gắn đúng market;  thứ tự logic (nghiên cứu → nội dung/thiết kế/kịch bản → triển khai kênh & website → chăm sóc), dependsOn chỉ tham chiếu key đứng trước.`;
  try {
    const txt = await llm({ system: sysFor('ceo'), messages: [{ role: 'user', content: user }], kind: 'plan', agentId: 'ceo', ctx: g, maxTokens: 8000 });
    const p = parseJSON(txt);
    g.analysis = p.analysis || ''; g.strategy = p.strategy || ''; g.kpis = Array.isArray(p.kpis) ? p.kpis : [];
    const keys = new Set();
    g.tasks = (p.tasks || []).map((t, i) => {
      const key = String(t.key || 'T' + (i + 1)); keys.add(key);
      return { id: uid(), key, title: t.title || 'Việc ' + (i + 1), assignee: WORKERS.includes(t.assignee) ? t.assignee : 'research', description: t.description || '', deliverable: t.deliverable || '', priority: t.priority || 'trung bình', market: MARKETS[t.market] && activeMarkets().includes(t.market) ? t.market : 'all', dependsOn: Array.isArray(t.dependsOn) ? t.dependsOn.map(String) : [], status: 'todo', output: '', review: '', revisions: 0 };
    });
    g.tasks.forEach(t => t.dependsOn = t.dependsOn.filter(k => keys.has(k) && k !== t.key));
    g.status = 'planned';
    log('ceo', `Đã lập chiến lược & chia ${g.tasks.length} đầu việc — chờ Owner duyệt`);
    end('ceo', true);
  } catch (e) {
    g.status = 'error'; g.error = 'CEO lập kế hoạch thất bại: ' + e.message;
    log('ceo', g.error, 'err'); end('ceo', false);
  }
  save(); refresh();
}

function devCtx() {
  let s = '';
  if (S.settings.ghRepo) s += `\n\n# Repo website\n${S.settings.ghRepo} (nhánh ${S.settings.ghBranch || 'main'})`;
  if (S.devTree.length) s += `\nCấu trúc (rút gọn):\n${S.devTree.slice(0, 300).join('\n')}`;
  if (S.devFiles.length) s += `\n\n# File đang mở\n` + S.devFiles.map(f => `### ${f.path}\n${FENCE}\n${f.content.slice(0, 15000)}\n${FENCE}`).join('\n\n');
  return s;
}

async function runTask(g, t, feedback) {
  const a = agent(t.assignee);
  t.status = 'doing'; t.error = ''; refresh();
  begin(a.id, t.title); log(a.id, (feedback ? 'Sửa lại: ' : 'Bắt đầu: ') + t.title);
  const deps = t.dependsOn.map(k => g.tasks.find(x => x.key === k)).filter(d => d && d.output)
    .map(d => `## Kết quả "${d.title}" (${agent(d.assignee).name})\n${d.output.slice(0, 3500)}`).join('\n\n');
  let user = `# Mục tiêu công ty\n${g.goal}\nĐịnh hướng: ${g.direction || '-'}\nThời hạn: ${g.deadline || '-'} · Ngân sách: ${g.budget || '-'}\n\n# Chiến lược của CEO (tóm tắt)\n${(g.strategy || '').slice(0, 2500)}\n\n# Nhiệm vụ của bạn [${t.key}] ${t.title}\n${t.description}\nĐầu ra cần nộp: ${t.deliverable}\nĐộ ưu tiên: ${t.priority}\nThị trường: ${MARKETS[t.market] ? MARKETS[t.market].name + ' — viết nội dung bằng ' + MARKETS[t.market].lang + ', kèm bản dịch tiếng Việt' : 'chung cho các thị trường mục tiêu'}\n`;
  if (deps) user += `\n# Đầu vào từ đồng nghiệp\n${deps}\n`;
  if (t.assignee === 'dev') user += devCtx();
  if (feedback) user += `\n# Bản trước của bạn\n${(t.output || '').slice(0, 5000)}\n\n# Yêu cầu chỉnh sửa\n${feedback}\n`;
  user += `\nHãy hoàn thành nhiệm vụ và trình bày kết quả HOÀN CHỈNH bằng markdown, cụ thể, sẵn sàng sử dụng ngay (không chỉ là dàn ý).`;
  let ok = true;
  try {
    t.output = await llm({ system: sysFor(a.id, t.market), messages: [{ role: 'user', content: user }], kind: 'task', agentId: a.id, ctx: { g, t, feedback }, maxTokens: 6000, search: canSearch(a.id), naver: canNaver(a.id) });
    t.status = 'review'; t.doneAt = Date.now();
    log(a.id, 'Nộp kết quả: ' + t.title);
  } catch (e) { ok = false; t.status = 'error'; t.error = e.message; log(a.id, `Lỗi ở "${t.title}": ${e.message}`, 'err'); }
  end(a.id, ok); save(); refresh();
}

async function runAll(g) {
  if (running) return; running = true; g.approved = true; refresh();
  log('owner', 'Duyệt kế hoạch — bắt đầu triển khai');
  g.tasks.forEach(t => { if (t.status === 'error') t.status = 'todo'; });
  try {
    while (true) {
      const ready = g.tasks.filter(t => t.status === 'todo' && t.dependsOn.every(k => { const d = g.tasks.find(x => x.key === k); return !d || d.status === 'review' || d.status === 'done'; }));
      if (!ready.length) break;
      await Promise.all(ready.slice(0, 3).map(t => runTask(g, t)));
    }
    const blocked = g.tasks.filter(t => t.status === 'todo' || t.status === 'error').length;
    log('ceo', blocked ? `Triển khai tạm dừng: ${blocked} việc bị lỗi/chờ phụ thuộc` : 'Tất cả phòng ban đã nộp kết quả — chờ review');
  } finally { running = false; refresh(); }
}

async function reviewTask(g, t) {
  for (let round = 0; round < 2; round++) {
    begin('ceo', 'Review: ' + t.title);
    let p;
    try {
      const user = `Review kết quả của ${agent(t.assignee).name} cho nhiệm vụ "${t.title}".\nMục tiêu công ty: ${g.goal}\nYêu cầu: ${t.description}\nĐầu ra cần: ${t.deliverable}\n\nKết quả nộp:\n${(t.output || '').slice(0, 9000)}\n\nTrả về DUY NHẤT JSON: {"approved":true hoặc false,"score":1-10,"feedback":"nhận xét cụ thể; nếu chưa đạt nêu rõ cần sửa gì"}. Chỉ approved=false khi có thiếu sót đáng kể.`;
      p = parseJSON(await llm({ system: sysFor('ceo', t.market), messages: [{ role: 'user', content: user }], kind: 'review', agentId: 'ceo', ctx: { g, t } }));
      end('ceo', true);
    } catch (e) { end('ceo', false); log('ceo', 'Lỗi review: ' + e.message, 'err'); return; }
    t.review = `**${p.approved ? '✅ Duyệt' : '↩️ Cần sửa'}** · điểm ${p.score ?? '?'}/10\n\n${p.feedback || ''}`;
    if (p.approved) { t.status = 'done'; log('ceo', `Duyệt ✅ ${t.title} (${p.score}/10)`); break; }
    if (t.revisions >= 1) { log('ceo', `Cần Owner quyết định: ${t.title}`); break; }
    t.revisions++; log('ceo', `Yêu cầu ${agent(t.assignee).name} sửa: ${t.title}`); save(); refresh();
    await runTask(g, t, p.feedback);
    if (t.status !== 'review') break;
  }
  save(); refresh();
}
async function reviewAll(g) {
  if (running) return; running = true; refresh();
  try { for (const t of g.tasks.filter(t => t.status === 'review')) await reviewTask(g, t); }
  finally { running = false; refresh(); }
}
async function makeReport(g) {
  begin('ceo', 'Viết báo cáo tổng kết');
  const parts = g.tasks.filter(t => t.output).map(t => `## [${t.key}] ${t.title} – ${agent(t.assignee).name} (${STATUS_T[t.status]})\n${t.output.slice(0, 2500)}`).join('\n\n');
  const user = `Viết báo cáo tổng kết gửi Owner cho mục tiêu: ${g.goal}\nĐịnh hướng: ${g.direction || '-'} · Thời hạn: ${g.deadline || '-'} · KPI: ${g.kpi || '-'}\nChiến lược: ${(g.strategy || '').slice(0, 2000)}\n\nKết quả các phòng ban:\n${parts || '(chưa có)'}\n\nCấu trúc: 1) Tóm tắt điều hành 2) Kết quả chính theo phòng ban 3) Kế hoạch triển khai 30 ngày tới (bảng: tuần | việc | người phụ trách | KPI) 4) Rủi ro & các quyết định cần Owner phê duyệt.`;
  try {
    g.report = await llm({ system: sysFor('ceo'), messages: [{ role: 'user', content: user }], kind: 'report', agentId: 'ceo', ctx: g, maxTokens: 6000 });
    end('ceo', true); log('ceo', 'Đã gửi báo cáo tổng kết cho Owner');
  } catch (e) { end('ceo', false); log('ceo', 'Lỗi báo cáo: ' + e.message, 'err'); }
  save(); refresh();
}

// ================= Board UI =================
function refresh() {
  const g = activeGoal();
  const open = S.goals.reduce((n, x) => n + x.tasks.filter(t => t.status !== 'done').length, 0);
  $('#taskCount').textContent = open;
  drawWall();
  if (!$('#boardModal').classList.contains('hidden')) renderBoardBody();
  if (!$('#taskModal').classList.contains('hidden')) renderTask();
  if ($('#coordModal') && !$('#coordModal').classList.contains('hidden')) renderCoord();
  if (openId) { renderSideTasks(); renderSideHeader(); }
  if (!$('#goalModal').classList.contains('hidden')) renderGoalHistory();
  return g;
}
function renderBoardBody() {
  const el = $('#boardBody'); const g = activeGoal();
  if (!g) { el.innerHTML = `<div class="card-h"><h2>📋 Bảng công việc</h2><button class="x" data-close>✕</button></div><p class="muted">Chưa có mục tiêu nào. Hãy giao mục tiêu cho CEO.</p><div class="actions"><button class="primary" data-act="newGoal">🎯 Giao mục tiêu</button></div>`; return; }
  const n = g.tasks.length, d = g.tasks.filter(t => t.status === 'done').length, r = g.tasks.filter(t => t.status === 'review').length;
  const pct = n ? Math.round((d + r * 0.6) / n * 100) : 0;
  const cols = [['todo', 'Chờ làm'], ['doing', 'Đang làm'], ['review', 'Chờ duyệt'], ['done', 'Hoàn thành']];
  const card = t => { const a = agent(t.assignee); return `<div class="tcard ${t.status}" data-task="${g.id}:${t.id}"><div class="chips">${chipAgent(a)}<span class="chip">${esc(t.key)}</span>${marketChip(t.market)}${t.priority === 'cao' ? '<span class="chip" style="color:#fca5a5">ưu tiên cao</span>' : ''}${t.due ? `<span class="chip" style="${t.status !== 'done' && t.due < todayISO() ? 'color:#fca5a5' : ''}">hạn ${fmtD(t.due)}</span>` : ''}</div><div class="t">${esc(t.title)}</div><div class="muted">${esc(t.deliverable)}</div>${t.dependsOn.length ? `<div class="muted">↳ cần ${esc(t.dependsOn.join(', '))}</div>` : ''}${t.status === 'error' ? `<div class="muted" style="color:#fca5a5">⚠️ ${esc(t.error)}</div>` : ''}${(t.status === 'todo' || t.status === 'error') && !running ? `<button class="sm" data-act="tRun" data-ref="${g.id}:${t.id}">▶ Chạy việc này</button>` : ''}</div>`; };
  const prevNew = $('#newTT')?.value || '';
  const mFilter = activeMarkets().length ? `<div class="chips" style="margin-top:12px"><span class="muted">Lọc thị trường:</span>${['all', ...activeMarkets()].map(m => `<button class="sm" data-act="mFilter" data-m="${m}" style="${boardMarket === m ? 'background:rgba(124,156,255,.35)' : ''}">${m === 'all' ? 'Tất cả' : MARKETS[m].code + ' (' + g.tasks.filter(t => t.market === m).length + ')'}</button>`).join('')}</div>` : '';
  el.innerHTML = `
  <div class="card-h"><h2>📋 ${esc(g.goal)}</h2>${S.goals.length > 1 ? `<select id="goalSel" style="width:auto;max-width:240px">${S.goals.map(x => `<option value="${x.id}" ${x.id === g.id ? 'selected' : ''}>${esc(x.goal.slice(0, 60))}</option>`).join('')}</select>` : ''}<button class="x" data-close>✕</button></div>
  <div class="muted">${g.direction ? 'Định hướng: ' + esc(g.direction) + ' · ' : ''}${g.deadline ? 'Hạn: ' + esc(g.deadline) + ' · ' : ''}${g.budget ? 'Ngân sách: ' + esc(g.budget) + ' · ' : ''}${g.kpi ? 'KPI: ' + esc(g.kpi) : ''}</div>
  <div class="progress"><div style="width:${pct}%"></div></div>
  <div class="actions">
    ${g.status === 'planning' ? '<button disabled>⏳ CEO đang lập chiến lược…</button>' : ''}
    ${n && g.status !== 'planning' ? `${g.tasks.some(t => t.status === 'todo' || t.status === 'error') || running ? `<button class="primary" data-act="runAll" ${running ? 'disabled' : ''}>${running ? '⏳ Đang xử lý…' : (g.approved ? '▶ Tiếp tục chạy các việc còn lại' : '✅ Duyệt kế hoạch & chạy tất cả')}</button>` : ''}
    <button data-act="reviewAll" ${running || !r ? 'disabled' : ''}>🧐 CEO review ${r} kết quả</button>
    <button data-act="report">📑 Báo cáo tổng kết</button>
    <button data-act="exportMd">⬇ Xuất Markdown</button>` : ''}
    ${g.status !== 'planning' ? `<button data-act="replan" ${running ? 'disabled' : ''}>♻️ Lập lại kế hoạch</button><button data-act="delGoal">🗑 Xoá mục tiêu</button>` : ''}
  </div>
  ${g.error ? `<p style="color:#fca5a5">⚠️ ${esc(g.error)}</p>` : ''}
  ${g.strategy ? `<details class="box" ${!g.approved ? 'open' : ''}><summary>🧭 Chiến lược của CEO</summary><div class="md" style="margin-top:8px">${g.analysis ? `<p><b>Phân tích:</b> ${esc(g.analysis)}</p>` : ''}${md(g.strategy)}${g.kpis?.length ? `<h3>KPI</h3><ul>${g.kpis.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}</div></details>` : ''}
  ${n ? mFilter : ''}
  ${n || g.status === 'planned' ? `<div class="kanban">${cols.map(([k, name]) => { const ts = g.tasks.filter(t => (t.status === k || (k === 'todo' && t.status === 'error')) && (boardMarket === 'all' || t.market === boardMarket || !t.market || t.market === 'all')); return `<div class="col"><h4><span>${name}</span><span>${ts.length}</span></h4>${ts.map(card).join('')}${k === 'todo' ? `<div class="addtask"><select id="newTA">${WORKERS.map(w => `<option value="${w}">${esc(agent(w).name.split(' – ')[1] || w)}</option>`).join('')}</select><select id="newTM">${['all', ...activeMarkets()].map(m => `<option value="${m}">${m === 'all' ? 'Chung' : MARKETS[m].code}</option>`).join('')}</select><input id="newTT" placeholder="Thêm việc…" value="${esc(prevNew)}"><button class="sm" data-act="addTask">＋</button></div>` : ''}</div>`; }).join('')}</div>` : ''}
  ${g.report ? `<details class="box" open><summary>📑 Báo cáo tổng kết của CEO</summary><div class="md" style="margin-top:8px">${md(g.report)}</div><div class="actions"><button class="sm" data-act="copyReport">📋 Copy báo cáo</button></div></details>` : ''}`;
  const sel = $('#goalSel'); if (sel) sel.onchange = () => { S.activeGoal = sel.value; save(); refresh(); };
}

let taskOpen = null, boardMarket = 'all';
let naverKeys = '', naverStats = [];
const naverTable = () => '| Từ khoá | Naver Blog | Naver Cafe | Tin tức | KnowledgeiN | Blog mới nhất |\n|---|---:|---:|---:|---:|---|\n' + naverStats.map(r => r.error ? `| ${r.query} | lỗi: ${r.error} | | | | |` : `| ${r.query} | ${r.blog.toLocaleString()} | ${r.cafearticle.toLocaleString()} | ${r.news.toLocaleString()} | ${r.kin.toLocaleString()} | ${(r.latestBlog || [])[0] ? `[${(r.latestBlog[0].title || '').replace(/[|\[\]]/g, ' ').slice(0, 40)}](${r.latestBlog[0].link}) (${r.latestBlog[0].date})` : '—'} |`).join('\n');
function renderMarkets() {
  const ks = activeMarkets(); const all = S.goals.flatMap(g => g.tasks);
  $('#marketBody').innerHTML = `<div class="card-h"><h2>🌏 Thị trường mục tiêu · Bộ phận Marketing phụ trách</h2><button class="x" data-close>✕</button></div>
  <p class="muted">Nam (Content), Vy (Design), Khoa (Video) và Quân (Digital Ads) cùng phụ trách tất cả thị trường dưới đây. Mỗi việc được gắn mã thị trường để bản địa hoá ngôn ngữ, nền tảng và quảng cáo. Thêm/bớt thị trường trong ⚙️ Cài đặt.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:12px">${ks.map(k => { const m = MARKETS[k]; const ts = all.filter(t => t.market === k); const d = ts.filter(t => t.status === 'done').length; return `<div class="tool" style="border-top:3px solid ${m.color}"><h4>${esc(m.name)} <span class="chip">${m.code}</span></h4>
    <div class="muted"><b>Ngôn ngữ:</b> ${esc(m.lang)}<br><b>Nền tảng:</b> ${esc(m.platforms)}<br><b>Quảng cáo:</b> ${esc(m.ads)}<br><b>Chat:</b> ${esc(m.chat)}<br><b>Lưu ý:</b> ${esc(m.notes)}</div>
    <div class="progress"><div style="width:${ts.length ? Math.round(d / ts.length * 100) : 0}%"></div></div><div class="muted" style="margin-top:4px">${d}/${ts.length} việc hoàn thành</div>
    <div class="actions"><button class="sm primary" data-act="mGoal" data-m="${k}">🎯 Giao mục tiêu thị trường</button><button class="sm" data-act="mAsk" data-m="${k}" data-a="ads">📣 Kế hoạch Ads</button><button class="sm" data-act="mAsk" data-m="${k}" data-a="content">✍️ Kế hoạch nội dung</button></div></div>`; }).join('') || '<p class="muted">Chưa chọn thị trường nào — vào ⚙️ Cài đặt.</p>'}</div>
  ${S.company.marketsExtra ? `<div class="box plain"><b>Thị trường/ghi chú khác:</b> ${esc(S.company.marketsExtra)}</div>` : ''}`;
}
function findTask(ref) { const [gid, tid] = String(ref).split(':'); const g = S.goals.find(x => x.id === gid); return { g, t: g?.tasks.find(x => x.id === tid) }; }
function openTask(ref) { taskOpen = ref; openModal('taskModal'); renderTask(); }
function renderTask() {
  const { g, t } = findTask(taskOpen); if (!t) { closeModal('taskModal'); return; }
  const a = agent(t.assignee); const fb = $('#tFeedback')?.value || ''; const ref = taskOpen;
  $('#taskBody').innerHTML = `
  <div class="card-h"><h2>[${esc(t.key)}] ${esc(t.title)}</h2><button class="x" data-close>✕</button></div>
  <div class="chips">${chipAgent(a)}${marketChip(t.market)}<span class="chip">Ưu tiên: ${esc(t.priority)}</span><span class="chip">${STATUS_T[t.status]}</span>${t.dependsOn.length ? `<span class="chip">Phụ thuộc: ${esc(t.dependsOn.join(', '))}</span>` : ''}${t.revisions ? `<span class="chip">Đã sửa ${t.revisions} lần</span>` : ''}</div>
  <div class="box plain"><b>Yêu cầu:</b> ${esc(t.description)}<br><b>Đầu ra:</b> ${esc(t.deliverable)}</div>
  ${t.error ? `<p style="color:#fca5a5">⚠️ ${esc(t.error)}</p>` : ''}
  ${t.review ? `<div class="box plain md"><b>Nhận xét của CEO</b><br>${md(t.review)}</div>` : ''}
  <div class="box plain md" style="max-height:52vh;overflow:auto">${t.status === 'doing' ? `<p class="muted">⏳ ${esc(a.name)} đang làm…</p>` : t.output ? md(t.output) : '<p class="muted">Chưa có kết quả.</p>'}</div>
  ${t.output ? `<label>Góp ý / yêu cầu sửa của Owner</label><textarea id="tFeedback" rows="2" placeholder="VD: Viết ngắn hơn, thêm phiên bản tiếng Hàn, tập trung khách 30-40 tuổi…">${esc(fb)}</textarea>` : ''}
  <div class="actions">
    ${t.status !== 'doing' ? `<button class="primary" data-act="tRun" data-ref="${ref}">${t.output ? '🔁 Làm lại từ đầu' : '▶ Thực hiện'}</button>` : ''}
    ${t.output && t.status !== 'doing' ? `<button data-act="tRevise" data-ref="${ref}">↩️ Gửi góp ý để sửa</button>
    <button data-act="tReview" data-ref="${ref}">🧐 CEO review</button>
    ${t.status !== 'done' ? `<button data-act="tApprove" data-ref="${ref}">✅ Owner duyệt</button>` : ''}
    <button data-act="copy" data-ref="task:${ref}">📋 Copy</button>
    ${prButton(t.output, 'task:' + ref)}` : ''}
    <button data-act="tDelete" data-ref="${ref}">🗑 Xoá việc</button>
  </div>`;
}
function exportMarkdown(g) {
  let s = `# ${g.goal}\n\n- Định hướng: ${g.direction || '-'}\n- Thời hạn: ${g.deadline || '-'}\n- Ngân sách: ${g.budget || '-'}\n- KPI: ${g.kpi || '-'}\n\n## Chiến lược\n${g.analysis ? '**Phân tích:** ' + g.analysis + '\n\n' : ''}${g.strategy || ''}\n\n`;
  if (g.kpis?.length) s += `### KPI\n${g.kpis.map(k => '- ' + k).join('\n')}\n\n`;
  for (const t of g.tasks) s += `---\n\n## [${t.key}] ${t.title}\n*${agent(t.assignee).name} · ${STATUS_T[t.status]}*\n\n**Yêu cầu:** ${t.description}\n\n${t.output || '_(chưa có kết quả)_'}\n\n${t.review ? '> CEO: ' + t.review.replace(/\n/g, '\n> ') + '\n\n' : ''}`;
  if (g.report) s += `---\n\n# Báo cáo tổng kết\n${g.report}\n`;
  download(`ke-hoach-${new Date(g.createdAt).toISOString().slice(0, 10)}.md`, s, 'text/markdown');
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

// ================= GitHub (IT) =================
async function gh(path, opts = {}) {
  const s = S.settings;
  if (!s.ghToken || !s.ghRepo) throw new Error('Chưa cấu hình GitHub repo/token trong ⚙️ Cài đặt');
  const r = await fetch('https://api.github.com' + path, { ...opts, headers: { Authorization: 'Bearer ' + s.ghToken, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) } });
  const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(`GitHub: ${j.message || r.status}`); e.status = r.status; throw e; }
  return j;
}
const encPath = p => p.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');
const b64e = s => { const bytes = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(bin); };
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, '')), c => c.charCodeAt(0)));
async function ghRead(path) {
  const s = S.settings;
  const j = await gh(`/repos/${s.ghRepo}/contents/${encPath(path)}?ref=${encodeURIComponent(s.ghBranch || 'main')}`);
  if (Array.isArray(j)) return { dir: true, content: j.map(x => (x.type === 'dir' ? '📁 ' : '') + x.path).join('\n') };
  return { content: b64d(j.content || '') };
}
async function ghTree() {
  const s = S.settings;
  const j = await gh(`/repos/${s.ghRepo}/git/trees/${encodeURIComponent(s.ghBranch || 'main')}?recursive=1`);
  return (j.tree || []).filter(x => x.type === 'blob').map(x => x.path);
}
function parseFiles(text) {
  const out = []; const re = /```file:([^\n`]+)\n([\s\S]*?)\n```/g; let m;
  while ((m = re.exec(String(text || '')))) out.push({ path: m[1].trim().replace(/^\/+/, ''), content: m[2] + '\n' });
  return out;
}
function prButton(text, ref) { const n = parseFiles(text).length; return n ? `<button class="sm primary" data-act="pr" data-ref="${ref}">🚀 Tạo Pull Request (${n} file)</button>` : ''; }
async function ghPR(files, title, body) {
  const s = S.settings, repo = s.ghRepo, base = s.ghBranch || 'main';
  const ref = await gh(`/repos/${repo}/git/ref/heads/${encodeURIComponent(base)}`);
  const nb = 'ai-office/' + new Date().toISOString().slice(0, 10) + '-' + uid().slice(0, 5);
  await gh(`/repos/${repo}/git/refs`, { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + nb, sha: ref.object.sha }) });
  for (const f of files) {
    let sha;
    try { sha = (await gh(`/repos/${repo}/contents/${encPath(f.path)}?ref=${encodeURIComponent(nb)}`)).sha; } catch (e) { if (e.status !== 404) throw e; }
    await gh(`/repos/${repo}/contents/${encPath(f.path)}`, { method: 'PUT', body: JSON.stringify({ message: `AI Office: cập nhật ${f.path}`, content: b64e(f.content), branch: nb, ...(sha ? { sha } : {}) }) });
  }
  const pr = await gh(`/repos/${repo}/pulls`, { method: 'POST', body: JSON.stringify({ title, head: nb, base, body }) });
  return pr.html_url;
}
function textByRef(ref) {
  const [kind, a, b] = ref.split(':');
  if (kind === 'chat') return (S.chats[a] || [])[+b]?.content || '';
  if (kind === 'task') return findTask(a + ':' + b).t?.output || '';
  return '';
}

// ================= Inbox (WhatsApp / KakaoTalk / Messenger) =================
const CH = { whatsapp: { name: 'WhatsApp', color: '#25D366' }, kakao: { name: 'KakaoTalk', color: '#FEE500' }, messenger: { name: 'Messenger', color: '#0084FF' } };
let convOpen = null, relayOk = false;
function convs() {
  const m = new Map();
  for (const x of S.inbox) {
    const k = x.channel + ':' + x.from;
    if (!m.has(k)) m.set(k, { key: k, channel: x.channel, from: x.from, name: x.name || x.from, msgs: [] });
    const c = m.get(k); c.msgs.push(x); if (x.dir === 'in' && x.name) c.name = x.name;
  }
  return [...m.values()].sort((a, b) => b.msgs.at(-1).ts - a.msgs.at(-1).ts);
}
function updateInboxCount() { const n = S.inbox.filter(m => m.dir === 'in' && !m.read).length; const p = $('#inboxCount'); p.textContent = n; p.classList.toggle('hot', n > 0); }
function renderInbox() {
  const list = convs(); if (!convOpen && list[0]) convOpen = list[0].key;
  const rs = $('#relayState');
  rs.innerHTML = S.settings.relayUrl ? (relayOk ? '<i style="background:#22c55e"></i>Đã kết nối kênh thật' : '<i style="background:#ef4444"></i>Relay chưa kết nối') : '<i style="background:#f59e0b"></i>Chế độ thử nghiệm';
  $('#convList').innerHTML = list.map(c => { const unread = c.msgs.filter(m => m.dir === 'in' && !m.read).length; return `<div class="conv ${c.key === convOpen ? 'on' : ''}" data-conv="${esc(c.key)}"><div class="chips"><span class="chip"><i style="background:${CH[c.channel]?.color}"></i>${CH[c.channel]?.name || c.channel}</span><b style="font-size:13px">${esc(c.name)}</b>${unread ? `<span class="pill hot">${unread}</span>` : ''}</div><div class="last">${c.msgs.at(-1).dir === 'out' ? '↩ ' : ''}${esc(c.msgs.at(-1).text)}</div></div>`; }).join('') || '<p class="muted" style="padding:12px">Chưa có tin nhắn. Bấm “Tạo tin nhắn khách mẫu” để thử, hoặc nối relay server để nhận tin thật.</p>';
  const c = list.find(x => x.key === convOpen);
  if (!c) { $('#thread').innerHTML = '<p class="muted" style="padding:14px">Chọn một hội thoại.</p>'; return; }
  let changed = false; c.msgs.forEach(m => { if (m.dir === 'in' && !m.read) { m.read = true; changed = true; } }); if (changed) { save(); updateInboxCount(); }
  const prevDraft = $('#replyText')?.value || ''; const prevAgent = $('#replyAgent')?.value || (/(chậm|lỗi|hỏng|thất vọng|khiếu nại|refund|hoàn|broken|late)/i.test(c.msgs.at(-1).text) ? 'care' : 'sales');
  $('#thread').innerHTML = `<div class="chat">${c.msgs.map(m => `<div class="msg ${m.dir}">${esc(m.text).replace(/\n/g, '<br>')}<div class="meta">${new Date(m.ts).toLocaleString('vi-VN')}${m.by ? ' · ' + esc(agent(m.by)?.name || m.by) : ''}${m.local ? ' · chưa gửi thật (thử nghiệm)' : ''}</div></div>`).join('')}</div>
  <div class="compose"><div class="row" style="align-items:center"><select id="replyAgent" style="flex:0 0 190px;min-width:0"><option value="sales" ${prevAgent === 'sales' ? 'selected' : ''}>${esc(agent('sales').name)}</option><option value="care" ${prevAgent === 'care' ? 'selected' : ''}>${esc(agent('care').name)}</option></select><button class="sm" data-act="draft" style="flex:0 0 auto;min-width:0">✨ AI soạn trả lời</button></div>
  <textarea id="replyText" rows="3" placeholder="Nội dung trả lời khách…">${esc(prevDraft)}</textarea>
  <div class="row" style="align-items:center"><span class="muted">Gửi qua ${CH[c.channel]?.name}${S.settings.relayUrl ? '' : ' (thử nghiệm – chưa nối kênh thật)'}</span><button class="primary" data-act="sendReply" style="flex:0 0 auto;min-width:0">Gửi ➤</button></div></div>`;
  const ch = $('#thread .chat'); ch.scrollTop = ch.scrollHeight;
}
async function draftReply(btn) {
  const c = convs().find(x => x.key === convOpen); if (!c) return;
  const aid = $('#replyAgent').value; const a = agent(aid);
  btn.disabled = true; begin(aid, 'Soạn trả lời ' + CH[c.channel].name);
  let ok = true;
  try {
    const hist = c.msgs.slice(-14).map(m => ({ role: m.dir === 'in' ? 'user' : 'assistant', content: m.text }));
    if (hist.at(-1)?.role !== 'user') hist.push({ role: 'user', content: '(Khách chưa nhắn thêm — hãy viết một tin nhắn follow-up/chăm sóc phù hợp.)' });
    const sys = sysFor(aid) + `\n\nBạn đang chat trực tiếp với khách "${c.name}" trên ${CH[c.channel].name}. Trả lời bằng ĐÚNG ngôn ngữ khách đang dùng, tự nhiên như chat, tối đa 4 câu, không dùng markdown. Chỉ xuất nội dung tin nhắn gửi khách.`;
    const out = await llm({ system: sys, messages: hist, kind: 'reply', agentId: aid, ctx: c, maxTokens: 800 });
    $('#replyText').value = out.trim();
  } catch (e) { ok = false; alert('Lỗi AI: ' + e.message); }
  end(aid, ok); btn.disabled = false;
}
async function sendReply(btn) {
  const c = convs().find(x => x.key === convOpen); const text = $('#replyText').value.trim(); if (!c || !text) return;
  const aid = $('#replyAgent').value; const s = S.settings; btn.disabled = true;
  const msg = { id: uid(), channel: c.channel, from: c.from, name: c.name, text, dir: 'out', ts: Date.now(), by: aid };
  try {
    if (s.relayUrl) {
      const lastIn = [...c.msgs].reverse().find(m => m.dir === 'in');
      const r = await fetch(s.relayUrl.replace(/\/$/, '') + '/api/send', { method: 'POST', headers: { 'content-type': 'application/json', ...(s.relayToken ? { Authorization: 'Bearer ' + s.relayToken } : {}) }, body: JSON.stringify({ channel: c.channel, to: c.from, text, replyTo: lastIn?.id }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.ok === false) throw new Error(j.error || 'HTTP ' + r.status);
    } else msg.local = true;
    S.inbox.push(msg); $('#replyText').value = ''; save();
    log(aid, `Trả lời ${c.name} qua ${CH[c.channel].name}${msg.local ? ' (thử nghiệm)' : ''}`);
  } catch (e) { alert('Gửi thất bại: ' + e.message); }
  btn.disabled = false; renderInbox();
}
const SAMPLES = [
  ['messenger', 'Lan Nguyễn', 'Shop ơi sản phẩm này còn hàng không ạ? Giá bao nhiêu vậy?'],
  ['kakao', '김지수', '안녕하세요! 한국으로 배송 가능한가요? 가격이 얼마예요?'],
  ['whatsapp', 'John Carter', 'Hi, do you ship to Singapore? What is the price for 2 units?'],
  ['messenger', 'Minh Trần', 'Đơn hàng của mình giao chậm 5 ngày rồi, thất vọng quá. Bao giờ mới nhận được?'],
  ['whatsapp', 'Aiko Tanaka', 'Hello, can I get a discount if I order 10 pieces for my company?'],
  ['kakao', '박서준', '제품 사용 방법을 알려주실 수 있나요?'],
];
function addSample() {
  const [channel, name, text] = SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
  S.inbox.push({ id: uid(), channel, from: 'demo-' + name, name, text, dir: 'in', ts: Date.now(), read: false });
  convOpen = channel + ':demo-' + name; save(); updateInboxCount(); renderInbox();
  log(channel === 'messenger' && /chậm/.test(text) ? 'care' : 'sales', `Tin nhắn mới (${CH[channel].name}) từ ${name}`);
}
async function pollRelay() {
  const s = S.settings; if (!s.relayUrl) { relayOk = false; return; }
  try {
    const r = await fetch(s.relayUrl.replace(/\/$/, '') + '/api/messages?after=' + (S.relayAfter || 0), { headers: s.relayToken ? { Authorization: 'Bearer ' + s.relayToken } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(); let n = 0;
    for (const m of j.messages || []) {
      S.relayAfter = Math.max(S.relayAfter || 0, m.seq || 0);
      if (m.dir !== 'in' || S.inbox.some(x => x.id === m.id)) continue;
      S.inbox.push({ id: m.id, channel: m.channel, from: m.from, name: m.name, text: m.text, dir: 'in', ts: m.ts || Date.now(), read: false }); n++;
    }
    const was = relayOk; relayOk = true;
    if (n) { save(); updateInboxCount(); log('sales', `${n} tin nhắn mới từ khách`); if (!$('#inboxModal').classList.contains('hidden')) renderInbox(); }
    else if (!was && !$('#inboxModal').classList.contains('hidden')) renderInbox();
  } catch { relayOk = false; }
}
setInterval(pollRelay, 8000);

// ================= Settings =================
function fillSettings() {
  const s = S.settings, c = S.company;
  $('#cName').value = c.name; $('#cWeb').value = c.website; $('#cProduct').value = c.product; $('#cAudience').value = c.audience; $('#cVoice').value = c.voice; $('#cNotes').value = c.notes; $('#cMarketsExtra').value = c.marketsExtra || '';
  $('#cMarkets').innerHTML = Object.entries(MARKETS).map(([k, m]) => `<label class="check" style="margin:4px 0"><input type="checkbox" value="${k}" ${(c.markets || []).includes(k) ? 'checked' : ''}> ${esc(m.name)}</label>`).join('');
  $('#sProvider').value = s.provider; $('#sModel').value = s.model; $('#sKey').value = s.apiKey; $('#sBase').value = s.baseUrl; $('#sSearch').checked = s.webSearch !== false; $('#sNaver').checked = s.naver !== false;
  $('#sRepo').value = s.ghRepo; $('#sBranch').value = s.ghBranch; $('#sGh').value = s.ghToken; $('#sRelay').value = s.relayUrl; $('#sRelayTok').value = s.relayToken;
}
$('#sProvider').onchange = () => { const p = $('#sProvider').value; if (p === 'anthropic' && !/claude/.test($('#sModel').value)) $('#sModel').value = 'claude-sonnet-5-5'; if (p === 'openai' && /claude/.test($('#sModel').value)) $('#sModel').value = 'gpt-4o-mini'; };
$('#sSave').onclick = () => {
  Object.assign(S.company, { name: $('#cName').value.trim() || 'Công ty của tôi', website: $('#cWeb').value.trim(), product: $('#cProduct').value.trim(), audience: $('#cAudience').value.trim(), voice: $('#cVoice').value.trim(), notes: $('#cNotes').value.trim(), markets: [...document.querySelectorAll('#cMarkets input:checked')].map(i => i.value), marketsExtra: $('#cMarketsExtra').value.trim() });
  updateMktZone();
  Object.assign(S.settings, { provider: $('#sProvider').value, model: $('#sModel').value.trim(), apiKey: $('#sKey').value.trim(), baseUrl: $('#sBase').value.trim(), webSearch: $('#sSearch').checked, naver: $('#sNaver').checked, ghRepo: $('#sRepo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/$/, ''), ghBranch: $('#sBranch').value.trim() || 'main', ghToken: $('#sGh').value.trim(), relayUrl: $('#sRelay').value.trim(), relayToken: $('#sRelayTok').value.trim() });
  save(); applyBranding(); closeModal('settingsModal'); log('owner', 'Cập nhật cài đặt'); pollRelay(); if (openId) renderTools();
};
function applyBranding() {
  $('#companyName').textContent = S.company.name; document.title = S.company.name + ' · AI Office 3D';
  const b = $('#modeBadge'); b.textContent = isDemo() ? 'DEMO' : S.settings.provider === 'manual' ? 'THỦ CÔNG' : 'LIVE · ' + (S.settings.model || S.settings.provider); b.classList.toggle('live', !isDemo());
}

// ================= Điều phối & Timeline =================
const DAY = 864e5;
const isoD = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const todayISO = () => isoD(new Date());
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return Date.UTC(y, m - 1, d); };
const dd = (a, b) => Math.round((pd(b) - pd(a)) / DAY);
const addD = (s, n) => new Date(pd(s) + n * DAY).toISOString().slice(0, 10);
const fmtD = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
const TK_COL = { todo: '#64748b', doing: '#f59e0b', review: '#a78bfa', done: '#22c55e', error: '#ef4444', late: '#ef4444' };
const deptOf = id => agent(id)?.dept || 'lead';
const isBlocked = (g, t) => t.status !== 'done' && (t.dependsOn || []).some(k => { const x = g.tasks.find(y => String(y.key) === String(k)); return x && x.status !== 'done'; });
function msState(m, today) { if (m.done) return ['done', '✔ Đã kiểm tra']; const n = dd(today, m.date); return n < 0 ? ['late', `Trễ ${-n} ngày`] : n === 0 ? ['due', 'Đến hạn hôm nay'] : ['soon', `Còn ${n} ngày`]; }

function renderCoord() {
  const el = $('#coordBody'); if (!el) return; const g = activeGoal(); const today = todayISO();
  if (!g) { el.innerHTML = `<div class="card-h"><h2>🗓 Điều phối & Timeline</h2><button class="x" data-close>✕</button></div><p class="muted">Chưa có mục tiêu nào. Hãy giao mục tiêu cho CEO hoặc mở kế hoạch có sẵn.</p>`; return; }
  const T = g.tasks, n = T.length;
  const cnt = k => T.filter(t => t.status === k).length;
  const late = T.filter(t => t.status !== 'done' && t.due && t.due < today);
  const pct = n ? Math.round((cnt('done') + cnt('review') * 0.6) / n * 100) : 0;
  const ms = (g.milestones || []).slice().sort((a, b) => a.date.localeCompare(b.date));
  const dated = T.filter(t => t.start && t.due);
  const from = g.startDate || (dated.length ? dated.map(t => t.start).sort()[0] : today);
  const to = [g.endDate, ...dated.map(t => t.due), ...ms.map(m => m.date)].filter(Boolean).sort().pop() || addD(from, 28);
  const weeks = Math.max(1, Math.ceil((dd(from, to) + 1) / 7)), total = weeks * 7;
  const pos = s => Math.max(0, Math.min(100, dd(from, s) / total * 100));
  const elapsed = Math.max(0, Math.min(100, Math.round(dd(from, today) / total * 100)));
  const left = g.endDate || g.deadline?.match(/\d{4}-\d{2}-\d{2}/)?.[0];
  const todayPos = dd(from, today) >= 0 && dd(from, today) <= total ? pos(today) : null;
  const dnames = { sales: 'Tư vấn & CSKH', mkt: 'Marketing', it: 'IT', rd: 'R&D Thị trường' };
  const depts = Object.keys(dnames);

  // --- Phòng ban
  const deptRows = depts.map(k => {
    const ts = T.filter(t => deptOf(t.assignee) === k); const m = ts.length;
    const c = s => ts.filter(t => t.status === s).length; const l = ts.filter(t => t.status !== 'done' && t.due && t.due < today).length;
    const staff = AGENTS.filter(a => a.dept === k && !a.human).map(a => { const x = ts.filter(t => t.assignee === a.id && t.status !== 'done').length; return `${esc(a.name.split(' – ')[0])}: ${x}`; }).join(' · ');
    const p = m ? Math.round((c('done') + c('review') * 0.6) / m * 100) : 0;
    return `<tr><td><b style="color:${hex(DEPTS[k].color)}">${dnames[k]}</b><div class="muted">${staff}</div></td><td>${m}</td><td>${c('done')}</td><td>${c('doing')}</td><td>${c('review')}</td><td style="${l ? 'color:#fca5a5;font-weight:700' : ''}">${l}</td><td style="min-width:110px"><div class="progress" style="margin:0"><div style="width:${p}%"></div></div><div class="muted">${p}%</div></td></tr>`;
  }).join('');

  // --- Gantt
  const weekHead = Array.from({ length: weeks }, (_, w) => `<div class="gw"><span>${fmtD(addD(from, w * 7))}</span></div>`).join('');
  const msMarks = ms.map(m => { const [st, lb] = msState(m, today); return `<i class="gm ${st}" style="left:${pos(m.date)}%" title="${esc(m.title)} · ${fmtD(m.date)} · ${lb}">◆</i>`; }).join('');
  const todayLine = todayPos == null ? '' : `<b class="gt" style="left:${todayPos}%"></b>`;
  const gRows = depts.map(k => {
    const ts = T.filter(t => deptOf(t.assignee) === k); if (!ts.length) return '';
    return `<div class="gdept" style="color:${hex(DEPTS[k].color)}">${dnames[k]}</div>` + ts.map(t => {
      const st = t.status !== 'done' && t.due && t.due < today ? 'late' : t.status; const a = agent(t.assignee);
      const bar = t.start && t.due ? `<span class="gb" data-task="${g.id}:${t.id}" style="left:${pos(t.start)}%;width:${Math.max(1.2, (dd(t.start, t.due) + 1) / total * 100)}%;background:${TK_COL[st]}" title="${esc(t.title)} · ${fmtD(t.start)}→${fmtD(t.due)}"></span>` : '<span class="muted" style="position:absolute;left:6px;top:3px;font-size:11px">chưa đặt hạn</span>';
      return `<div class="grow"><div class="gl" data-task="${g.id}:${t.id}"><span class="dot" style="background:${aColor(a)}"></span>${esc(t.key)} · ${esc(t.title)}</div><div class="gtrack" style="--w:${weeks}">${bar}${todayLine}</div></div>`;
    }).join('');
  }).join('');

  // --- Mốc kiểm tra
  const msRows = ms.map(m => { const [st, lb] = msState(m, today); return `<div class="ms ${st}"><div class="msh"><b>${fmtD(m.date)}</b><span>${esc(m.title)}</span><span class="chip">${lb}</span><span class="chip">${esc(m.owner || 'Owner')} kiểm tra</span><button class="sm ${m.done ? '' : 'primary'}" data-cact="msToggle" data-ref="${m.id}">${m.done ? '↩ Bỏ đánh dấu' : '✔ Đã kiểm tra'}</button></div>${(m.checks || []).length ? `<ul>${m.checks.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}</div>`; }).join('') || '<p class="muted">Chưa có mốc kiểm tra.</p>';

  // --- Điều phối
  const lst = (title, arr, cls = '') => `<div class="box plain ${cls}"><b>${title} (${arr.length})</b>${arr.length ? arr.map(t => `<div class="ci" data-task="${g.id}:${t.id}">${esc(t.key)} · ${esc(t.title)} <span class="muted">— ${esc(agent(t.assignee).name.split(' – ')[0])}${t.due ? ', hạn ' + fmtD(t.due) : ''}</span></div>`).join('') : '<div class="muted">Không có</div>'}</div>`;
  const soon = T.filter(t => t.status !== 'done' && t.due && t.due >= today && dd(today, t.due) <= 7);
  const blocked = T.filter(t => isBlocked(g, t));
  const waiting = T.filter(t => t.status === 'review' || t.status === 'error');
  const log2 = S.log.filter(l => ['ceo', 'owner'].includes(l.agentId) || /Duyệt|Nộp kết quả|Cần Owner/.test(l.text)).slice(-12).reverse().map(l => `<div class="ci"><span class="muted">${new Date(l.ts).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} ${new Date(l.ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span> · <b>${esc((agent(l.agentId) || AGENTS[0]).name)}</b> ${esc(l.text)}</div>`).join('') || '<div class="muted">Chưa có.</div>';

  // --- Giao việc
  const assignRows = T.map(t => `<tr><td>${esc(t.key)}</td><td>${esc(t.title)}</td><td><select data-cf="assignee" data-ref="${g.id}:${t.id}">${WORKERS.map(w => `<option value="${w}" ${w === t.assignee ? 'selected' : ''}>${esc(agent(w).name.split(' – ')[0])} · ${esc(DEPTS[agent(w).dept].name)}</option>`).join('')}</select></td><td><input type="date" data-cf="start" data-ref="${g.id}:${t.id}" value="${t.start || ''}"></td><td><input type="date" data-cf="due" data-ref="${g.id}:${t.id}" value="${t.due || ''}"></td><td><span class="chip" style="color:${TK_COL[t.status]}">${STATUS_T[t.status]}</span></td></tr>`).join('');

  el.innerHTML = `
  <div class="card-h"><h2>🗓 Điều phối & Timeline · ${esc(g.goal)}</h2>${S.goals.length > 1 ? `<select id="goalSelC" style="width:auto;max-width:260px">${S.goals.map(x => `<option value="${x.id}" ${x.id === g.id ? 'selected' : ''}>${esc(x.goal.slice(0, 60))}</option>`).join('')}</select>` : ''}<button class="x" data-close>✕</button></div>
  <div class="kpis"><div><b>${pct}%</b><span>Tiến độ hoàn thành</span></div><div><b>${elapsed}%</b><span>Thời gian đã trôi (${fmtD(from)} → ${fmtD(to)})</span></div><div><b>${cnt('done')}/${n}</b><span>Việc hoàn thành</span></div><div style="${late.length ? 'color:#fca5a5' : ''}"><b>${late.length}</b><span>Việc trễ hạn</span></div><div><b>${waiting.length}</b><span>Chờ duyệt / lỗi</span></div></div>
  <div class="progress"><div style="width:${pct}%"></div></div>
  <div class="actions"><button data-act="runAll" ${running ? 'disabled' : ''}>▶ Chạy các việc còn lại</button><button data-act="reviewAll" ${running || !cnt('review') ? 'disabled' : ''}>🧐 CEO review ${cnt('review')} kết quả</button><button data-act="report">📑 Họp tổng kết: CEO báo cáo</button><button data-open="boardModal">📋 Bảng công việc</button></div>
  <h3>1. Phòng ban</h3><div class="tw"><table class="ct"><tr><th>Phòng ban · nhân sự (việc đang mở)</th><th>Việc</th><th>Xong</th><th>Đang làm</th><th>Chờ duyệt</th><th>Trễ</th><th>Tiến độ</th></tr>${deptRows}</table></div>
  <h3>2. Timeline</h3>
  <div class="gantt"><div class="grow ghead"><div class="gl muted">Mốc kiểm tra ◆ · Hôm nay ${fmtD(today)}</div><div class="gtrack" style="--w:${weeks}"><div class="gweeks">${weekHead}</div>${msMarks}${todayLine}</div></div>${gRows}</div>
  <div class="muted" style="margin-top:6px">Màu thanh: <span style="color:${TK_COL.todo}">■ chờ</span> <span style="color:${TK_COL.doing}">■ đang làm</span> <span style="color:${TK_COL.review}">■ chờ duyệt</span> <span style="color:${TK_COL.done}">■ xong</span> <span style="color:${TK_COL.late}">■ trễ hạn</span> · bấm vào thanh/việc để mở</div>
  <h3>3. Mốc kiểm tra kết quả</h3>${msRows}
  <h3>4. Điều phối hôm nay</h3><div class="cgrid">${lst('⚠️ Trễ hạn', late, 'bad')}${lst('🧐 Chờ duyệt / lỗi', waiting)}${lst('🔒 Bị chặn do phụ thuộc', blocked)}${lst('📅 Đến hạn trong 7 ngày', soon)}</div>
  <h3>5. Giao việc & lịch</h3><div class="tw"><table class="ct"><tr><th>Mã</th><th>Việc</th><th>Người nhận</th><th>Bắt đầu</th><th>Hạn</th><th>Trạng thái</th></tr>${assignRows}</table></div>
  <h3>6. Lịch sử điều phối</h3><div class="box plain">${log2}</div>`;
  const sel = $('#goalSelC'); if (sel) sel.onchange = () => { S.activeGoal = sel.value; save(); refresh(); };
}
$('#coordBody')?.addEventListener('change', e => {
  const f = e.target.closest('[data-cf]'); if (!f) return;
  const { t, g } = findTask(f.dataset.ref); if (!t) return;
  const k = f.dataset.cf, v = f.value;
  if (k === 'assignee') { t.assignee = v; log('owner', `Giao ${t.key} cho ${agent(v).name}`); }
  else if (k === 'start' || k === 'due') { t[k] = v; if (t.start && t.due && t.start > t.due) { if (k === 'due') t.start = t.due; else t.due = t.start; } log('owner', `Đặt ${k === 'due' ? 'hạn' : 'ngày bắt đầu'} ${t.key}: ${v ? fmtD(v) : 'bỏ trống'}`); }
  save(); refresh();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cact]'); if (!b) return;
  const g = activeGoal(); const m = g?.milestones?.find(x => x.id === b.dataset.ref); if (!m) return;
  m.done = !m.done; log('owner', (m.done ? 'Đã kiểm tra mốc: ' : 'Mở lại mốc: ') + m.title); save(); refresh();
});

// ================= Global click delegation =================
document.addEventListener('click', async e => {
  const t = e.target;
  const close = t.closest('[data-close]'); if (close) { close.closest('.modal')?.classList.add('hidden'); return; }
  const op = t.closest('[data-open]'); if (op) { openModal(op.dataset.open); return; }
  const actEl = t.closest('[data-act]');
  if (actEl) { e.stopPropagation(); await act(actEl.dataset.act, actEl); return; }
  const tk = t.closest('[data-task]'); if (tk) { openTask(tk.dataset.task); return; }
  const q = t.closest('[data-quick]'); if (q && openId) { showTab('chat'); sendChat(openId, q.dataset.quick); return; }
  const cv = t.closest('[data-conv]'); if (cv) { convOpen = cv.dataset.conv; const d = $('#replyText'); if (d) d.value = ''; renderInbox(); return; }
  const gl = t.closest('[data-goal]'); if (gl) { S.activeGoal = gl.dataset.goal; save(); closeModal('goalModal'); openModal('boardModal'); refresh(); }
});

async function act(name, el) {
  const g = activeGoal(); const ref = el.dataset.ref;
  switch (name) {
    case 'newGoal': closeModal('boardModal'); openModal('goalModal'); setTimeout(() => $('#gGoal').focus(), 50); break;
    case 'runAll': if (g) await runAll(g); break;
    case 'reviewAll': if (g) await reviewAll(g); break;
    case 'report': if (g) await makeReport(g); break;
    case 'exportMd': if (g) exportMarkdown(g); break;
    case 'copyReport': if (g?.report) { await navigator.clipboard.writeText(g.report); el.textContent = '✔ Đã copy'; } break;
    case 'replan': if (g && confirm('CEO sẽ lập lại toàn bộ kế hoạch (kết quả cũ của mục tiêu này sẽ bị thay thế). Tiếp tục?')) { g.approved = false; g.report = ''; await planGoal(g); } break;
    case 'delGoal': if (g && confirm('Xoá mục tiêu này cùng toàn bộ công việc?')) { S.goals = S.goals.filter(x => x !== g); S.activeGoal = S.goals[0]?.id || null; save(); refresh(); } break;
    case 'addTask': {
      const title = $('#newTT').value.trim(); if (!g || !title) return;
      const n = g.tasks.reduce((m, t) => Math.max(m, parseInt(String(t.key).replace(/\D/g, '')) || 0), 0) + 1;
      g.tasks.push({ id: uid(), key: 'T' + n, title, assignee: $('#newTA').value, market: $('#newTM').value, description: title, deliverable: 'Kết quả hoàn chỉnh', priority: 'trung bình', dependsOn: [], status: 'todo', output: '', review: '', revisions: 0 });
      $('#newTT').value = ''; log('owner', 'Thêm việc: ' + title); save(); refresh(); break;
    }
    case 'mFilter': boardMarket = el.dataset.m; renderBoardBody(); break;
    case 'mGoal': { const m = MARKETS[el.dataset.m]; closeModal('marketModal'); openModal('goalModal'); $('#gGoal').value = `Xây dựng và triển khai kế hoạch marketing & quảng cáo thâm nhập thị trường ${m.name}`; $('#gDir').value = `Ưu tiên kênh: ${m.platforms.split(';')[0]}. Quảng cáo: ${m.ads}. Chat bán hàng qua ${m.chat}.`; $('#gGoal').focus(); break; }
    case 'mAsk': { const m = MARKETS[el.dataset.m]; closeModal('marketModal'); openAgent(el.dataset.a); showTab('chat'); sendChat(el.dataset.a, el.dataset.a === 'ads' ? `Lập kế hoạch quảng cáo 30 ngày cho thị trường ${m.name}: kênh, cấu trúc chiến dịch, ngân sách đề xuất, mẫu quảng cáo bằng ${m.lang} (kèm bản dịch), KPI.` : `Lập kế hoạch nội dung 30 ngày bản địa hoá cho thị trường ${m.name}, viết mẫu bằng ${m.lang} (kèm bản dịch).`); break; }
    case 'tRun': { const { g: gg, t } = findTask(ref); if (t) await runTask(gg, t); break; }
    case 'tRevise': { const { g: gg, t } = findTask(ref); const fb = $('#tFeedback')?.value.trim(); if (!fb) { $('#tFeedback')?.focus(); return; } $('#tFeedback').value = ''; log('owner', `Góp ý cho ${agent(t.assignee).name}: ${fb.slice(0, 80)}`); await runTask(gg, t, 'Góp ý từ Owner: ' + fb); break; }
    case 'tReview': { const { g: gg, t } = findTask(ref); if (t) await reviewTask(gg, t); break; }
    case 'tApprove': { const { t } = findTask(ref); if (t) { t.status = 'done'; t.review = (t.review ? t.review + '\n\n' : '') + '**✅ Owner đã duyệt.**'; log('owner', 'Duyệt: ' + t.title); save(); refresh(); } break; }
    case 'tDelete': { const { g: gg, t } = findTask(ref); if (t && confirm('Xoá việc này?')) { gg.tasks = gg.tasks.filter(x => x !== t); gg.tasks.forEach(x => x.dependsOn = x.dependsOn.filter(k => k !== t.key)); closeModal('taskModal'); save(); refresh(); } break; }
    case 'copy': await navigator.clipboard.writeText(textByRef(ref)); el.textContent = '✔ Đã copy'; break;
    case 'pr': {
      const files = parseFiles(textByRef(ref)); if (!files.length) return;
      if (!confirm(`Tạo Pull Request lên ${S.settings.ghRepo || '(chưa cấu hình repo)'} với ${files.length} file:\n${files.map(f => '• ' + f.path).join('\n')}\n\nBạn sẽ duyệt & merge trên GitHub. Tiếp tục?`)) return;
      el.disabled = true; el.textContent = '⏳ Đang tạo PR…'; begin('dev', 'Tạo Pull Request');
      try {
        const [kind, a, b] = ref.split(':'); const title = kind === 'task' ? 'AI Office: ' + (findTask(a + ':' + b).t?.title || 'cập nhật website') : 'AI Office: cập nhật website';
        const url = await ghPR(files, title, `Tạo tự động bởi ${agent('dev').name} (AI Office 3D).\n\nFile thay đổi:\n${files.map(f => '- `' + f.path + '`').join('\n')}\n\nVui lòng review kỹ trước khi merge.`);
        end('dev', true); log('dev', 'Đã tạo Pull Request: ' + url);
        el.outerHTML = `<a class="sm" href="${esc(url)}" target="_blank" rel="noopener" style="color:#7c9cff">🔗 Mở Pull Request</a>`;
        window.open(url, '_blank', 'noopener');
      } catch (e2) { end('dev', false); alert(e2.message); el.disabled = false; el.textContent = '🚀 Thử lại tạo PR'; log('dev', e2.message, 'err'); }
      break;
    }
    case 'ghRead': {
      const p = $('#ghPath').value.trim(); if (!p) return;
      el.disabled = true; begin('dev', 'Đọc ' + p);
      try {
        const r = await ghRead(p);
        if (r.dir) { (S.chats.dev ||= []).push({ role: 'note', content: `📁 ${p}:\n${r.content}` }); }
        else { S.devFiles = S.devFiles.filter(f => f.path !== p); S.devFiles.push({ path: p, content: r.content }); log('dev', 'Đã mở file ' + p); }
        end('dev', true); save(); renderTools(); renderChat();
      } catch (e2) { end('dev', false); alert(e2.message); el.disabled = false; }
      break;
    }
    case 'ghTree': {
      el.disabled = true; begin('dev', 'Tải cấu trúc repo');
      try { S.devTree = await ghTree(); end('dev', true); log('dev', `Đã tải cấu trúc repo: ${S.devTree.length} file`); save(); renderTools(); }
      catch (e2) { end('dev', false); alert(e2.message); el.disabled = false; }
      break;
    }
    case 'nvRun': {
      naverKeys = $('#nvKeys').value; const keys = naverKeys.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 30); if (!keys.length) return;
      el.disabled = true; begin('research', 'Đo độ phủ Naver'); naverStats = [];
      for (const k of keys) { try { naverStats.push(await relayGet('/api/naver/stats?q=' + encodeURIComponent(k))); } catch (e2) { naverStats.push({ query: k, error: e2.message }); } }
      const ok = naverStats.some(r => !r.error); end('research', ok); log('research', `Đo độ phủ Naver cho ${keys.length} từ khoá`, ok ? '' : 'err'); renderTools(); break;
    }
    case 'nvSend': showTab('chat'); sendChat('research', `Đây là số liệu đo được từ Naver Search API (total = số kết quả Naver trả về cho từng truy vấn):\n\n${naverTable()}\n\nHãy phân tích: mức độ hiện diện của từng đối thủ so với Mer Spa trên Naver, đối thủ nào đang đầu tư marketing Hàn Quốc mạnh nhất, nội dung/kênh họ dùng (xem thêm bằng công cụ nếu cần), và đề xuất chiến lược cụ thể cho Mer Spa.`); break;
    case 'ghRm': S.devFiles.splice(+el.dataset.i, 1); save(); renderTools(); break;
    case 'sampleMsg': addSample(); break;
    case 'draft': await draftReply(el); break;
    case 'sendReply': await sendReply(el); break;
    case 'exportJson': download('ai-office-backup.json', JSON.stringify({ ...S, settings: { ...S.settings, apiKey: '', ghToken: '', relayToken: '' } }, null, 2), 'application/json'); break;
    case 'importJson': $('#importFile').click(); break;
    case 'resetAll': if (confirm('Xoá TOÀN BỘ dữ liệu (mục tiêu, hội thoại, cài đặt) trong trình duyệt này?')) { localStorage.removeItem(KEY); location.reload(); } break;
  }
}
$('#importFile').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const d = JSON.parse(await f.text()); const keep = S.settings; S = Object.assign(DEFAULT(), d); S.settings = { ...DEFAULT().settings, ...d.settings }; for (const k of ['apiKey', 'ghToken', 'relayToken']) if (!S.settings[k]) S.settings[k] = keep[k]; save(); location.reload(); }
  catch (err) { alert('File không hợp lệ: ' + err.message); }
};

// Load a prepared plan: ?plan=<name> reads plans/<name>.json and adds it as a goal (once), keeping all existing data.
async function loadPlanFromUrl() {
  const name = new URLSearchParams(location.search).get('plan');
  if (!name || !/^[\w-]+$/.test(name)) return;
  history.replaceState(null, '', location.pathname);
  try {
    const r = await fetch('plans/' + name + '.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const p = await r.json();
    if (p.company && (!S.company.name || S.company.name === 'Công ty của tôi')) Object.assign(S.company, p.company);
    let g = S.goals.find(x => x.id === p.id);
    if (!g) {
      const keys = new Set((p.tasks || []).map(t => String(t.key)));
      g = { id: p.id, goal: p.goal, direction: p.direction || '', deadline: p.deadline || '', budget: p.budget || '', kpi: p.kpi || '', createdAt: Date.now(), status: 'planned', analysis: p.analysis || '', strategy: p.strategy || '', kpis: p.kpis || [],
        startDate: p.startDate || '', endDate: p.endDate || '', milestones: (p.milestones || []).map(m => ({ id: uid(), date: m.date, title: m.title, checks: m.checks || [], owner: m.owner || 'Owner', done: false })),
        tasks: (p.tasks || []).map(t => ({ id: uid(), key: String(t.key), start: t.start || '', due: t.due || '', title: t.title, assignee: WORKERS.includes(t.assignee) ? t.assignee : 'research', description: t.description || '', deliverable: t.deliverable || '', priority: t.priority || 'trung bình', market: MARKETS[t.market] ? t.market : 'all', dependsOn: (t.dependsOn || []).map(String).filter(k => keys.has(k)), status: 'todo', output: '', review: '', revisions: 0 })) };
      S.goals.unshift(g);
      log('owner', 'Giao mục tiêu: ' + g.goal);
      log('ceo', `Đã nhận kế hoạch & chia ${g.tasks.length} đầu việc cho các phòng ban — Owner bấm ▶ để bắt đầu`);
    }
    else { // kế hoạch đã nạp trước đó: bổ sung ngày & mốc, không đụng tới kết quả đã có
      if (p.startDate && !g.startDate) g.startDate = p.startDate;
      if (p.endDate && !g.endDate) g.endDate = p.endDate;
      if (!g.milestones && p.milestones) g.milestones = p.milestones.map(m => ({ id: uid(), date: m.date, title: m.title, checks: m.checks || [], owner: m.owner || 'Owner', done: false }));
      for (const pt of p.tasks || []) { const t = g.tasks.find(x => String(x.key) === String(pt.key)); if (t) { if (!t.start && pt.start) t.start = pt.start; if (!t.due && pt.due) t.due = pt.due; } }
    }
    S.activeGoal = g.id; save(); applyBranding(); refresh(); openModal(name.startsWith('seo') || p.milestones ? 'coordModal' : 'boardModal');
  } catch (e) { log('ceo', 'Không tải được kế hoạch "' + name + '": ' + e.message, 'err'); }
}

// ================= Boot =================
$('#mCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#mPrompt').value); $('#mCopy').textContent = '✔ Đã copy'; setTimeout(() => $('#mCopy').textContent = '📋 Copy yêu cầu', 1500); } catch { $('#mPrompt').select(); } };
$('#mOk').onclick = () => manualDone(true);
$('#mSkip').onclick = () => manualDone(false);
$('#mSkipAll').onclick = () => { while (manualQueue.length) manualQueue.shift().reject(new Error('Owner đã bỏ qua yêu cầu')); manualDone(false); };
applyBranding(); updateMktZone(); renderLog(); updateInboxCount(); refresh(); pollRelay(); loadPlanFromUrl();
if (!S.log.length) {
  log('ceo', 'Chào Owner! Cả team đã sẵn sàng. Bấm “🎯 Giao mục tiêu” hoặc bấm vào bàn Owner để bắt đầu.');
  if (isDemo()) log('owner', 'Đang ở chế độ DEMO — vào ⚙️ Cài đặt để nhập API key và hồ sơ doanh nghiệp.');
}
