# AI Office 3D — Văn phòng nhân viên AI

Một văn phòng 3D chạy trên trình duyệt. Trong đó có **Owner (bạn) → CEO → 8 nhân viên AI**, nhận mục tiêu, tự xây chiến lược, chia việc, làm việc, review và báo cáo.

| Nhân viên | Vai trò | Công cụ tích hợp |
|---|---|---|
| An – CEO | Nhận mục tiêu, lập chiến lược, chia việc, review, báo cáo | Bảng công việc, báo cáo tổng kết |
| Linh – R&D | Nghiên cứu & phát triển thị trường | — |
| Hà – Tư vấn | Tư vấn bán hàng | Hộp thư WhatsApp / KakaoTalk / Messenger |
| Mai – CSKH | Feedback & phản hồi khách đa nền tảng | Hộp thư đa kênh |
| Nam – Content | Nội dung, lịch đăng, copy quảng cáo | — |
| Vy – Design | Design brief, màu, font, prompt ảnh AI | — |
| Khoa – Video | Kịch bản video ngắn, shot list | — |
| Quân – Ads | Digital Ads: Google Ads, Meta/Facebook Ads, TikTok Ads, Baidu/Ocean Engine (CN), Naver/Kakao Moment (KR), Yandex Direct/VK/Telegram Ads (CIS) | Cấu trúc chiến dịch, ngân sách, mẫu quảng cáo, tracking |
| Tú – IT | Sửa lỗi & nâng cấp website | Đọc code từ GitHub, tạo Pull Request |

---

## 1. Quy trình làm việc (cách hệ thống "work")

```
Owner giao MỤC TIÊU + ĐỊNH HƯỚNG
        │
        ▼
CEO phân tích → CHIẾN LƯỢC + KPI → chia 6–12 ĐẦU VIỆC (giao đúng người, có thứ tự phụ thuộc)
        │
        ▼   (Owner duyệt kế hoạch — hoặc bật "chạy tự động")
Các phòng ban làm song song theo thứ tự phụ thuộc
(R&D xong → Content/Sales/CSKH dùng kết quả R&D → Design/Video/IT dùng kết quả Content…)
        │
        ▼
CEO REVIEW từng kết quả → chưa đạt thì trả về sửa (tối đa 1 vòng) → Owner góp ý/duyệt
        │
        ▼
CEO viết BÁO CÁO TỔNG KẾT + kế hoạch 30 ngày → Owner xuất Markdown để triển khai thực tế
```

Song song với quy trình trên:
- **Trao đổi trực tiếp**: bấm vào bất kỳ nhân viên nào để chat, giao việc nhanh hoặc dùng các mẫu trong tab 🧰 Công cụ.
- **Hộp thư đa kênh**: tin nhắn khách từ WhatsApp/KakaoTalk/Messenger về một chỗ, Tư vấn/CSKH soạn trả lời bằng AI (đúng ngôn ngữ khách), bạn bấm Gửi.
- **IT sửa website**: mở file từ repo GitHub → IT viết code sửa → bấm "Tạo Pull Request" → bạn review & merge trên GitHub.

Mọi dữ liệu (mục tiêu, kết quả, hội thoại) lưu trong trình duyệt (localStorage). Dùng **⚙️ Cài đặt → Sao lưu dữ liệu** để backup / chuyển máy.

### Thị trường mục tiêu — bộ phận Marketing phụ trách toàn bộ
Bộ phận Marketing gồm Content, Design, Video và Ads, cùng phụ trách tất cả thị trường được chọn trong **⚙️ Cài đặt**. Mặc định có: **Trung Quốc (CN), Hàn Quốc (KR), CIS, Thị trường nói tiếng Anh (EN)**. Có thể bật thêm Việt Nam hoặc ghi thị trường khác.
- Mỗi thị trường có sẵn bộ thông tin: ngôn ngữ, nền tảng, mạng quảng cáo, kênh chat và lưu ý pháp lý/văn hoá. Mọi nhân viên đều đọc bộ thông tin này.
- Khi lập kế hoạch, CEO buộc phải giao **ít nhất 1 việc Ads + 1 việc nội dung bản địa hoá cho mỗi thị trường**, và gắn mã thị trường cho từng việc.
- Nội dung được viết bằng ngôn ngữ của thị trường, kèm bản dịch tiếng Việt để Owner duyệt.
- Nút **🌏 Thị trường** cho xem tiến độ từng thị trường, giao mục tiêu thâm nhập thị trường, hoặc yêu cầu kế hoạch Ads/nội dung riêng cho thị trường đó. Trên Bảng công việc có bộ lọc theo thị trường.
- Nhân viên Ads lập kế hoạch và nội dung quảng cáo; việc bấm chạy quảng cáo trong tài khoản Google/Meta… do bạn thực hiện. Muốn nhân viên Ads đọc số liệu thật thì xem mục Lộ trình nâng cấp.

---

## 2. Đưa lên GitHub & dùng ngay (5 phút)

1. Tạo repo mới trên GitHub, ví dụ `ai-office`.
2. Upload các file: `index.html`, `app.js`, `styles.css`, `README.md`, thư mục `server/`.
   - Cách nhanh: trên trang repo bấm **Add file → Upload files**, kéo thả toàn bộ.
   - Hoặc dùng git:
     ```bash
     git init && git add . && git commit -m "AI Office 3D"
     git branch -M main
     git remote add origin https://github.com/TEN-BAN/ai-office.git
     git push -u origin main
     ```
3. Vào **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Sau ~1 phút, mở `https://TEN-BAN.github.io/ai-office/`. Xong.

> Chạy thử trên máy: `npx serve .` (hoặc `python3 -m http.server`) rồi mở `http://localhost:3000`. Không mở trực tiếp file `index.html` bằng double-click (trình duyệt chặn module).

---

## 3. Kết nối "bộ não" AI

Vào **⚙️ Cài đặt → Bộ não AI**:

- **Anthropic Claude** (khuyên dùng): tạo API key tại console.anthropic.com → dán vào ô API key, model `claude-sonnet-5-5` (cân bằng tốc độ/chất lượng) hoặc `claude-opus-5-5` (cho CEO và các việc khó, đắt hơn).
- **OpenAI hoặc tương thích OpenAI** (OpenRouter, Gemini OpenAI-compatible, Groq…): chọn "OpenAI / tương thích", nhập Base URL và model tương ứng.
- **Thủ công (miễn phí API)**: không cần key. Mỗi khi nhân viên cần làm việc, AI Office hiện hộp thoại chứa yêu cầu soạn sẵn (vai trò, hồ sơ doanh nghiệp, thị trường, đầu vào từ đồng nghiệp). Bạn bấm Copy, dán vào claude.ai hoặc Gemini, rồi dán câu trả lời ngược lại. Bảng công việc, CEO review và báo cáo vẫn chạy đầy đủ.
- **Gemini miễn phí**: lấy key tại aistudio.google.com, chọn "OpenAI / tương thích", Base URL `https://generativelanguage.googleapis.com/v1beta/openai/`, model Flash đang miễn phí. Giới hạn lượt/ngày thấp; ở gói miễn phí, dữ liệu có thể được Google dùng để cải thiện sản phẩm.
- **Demo**: không cần key, mọi nhân viên trả lời bằng nội dung mẫu để bạn làm quen giao diện.

Điền luôn **Hồ sơ doanh nghiệp** (sản phẩm, khách hàng, giọng thương hiệu, chính sách). Mọi nhân viên đều đọc hồ sơ này. Hồ sơ càng chi tiết, kết quả càng sát thực tế.

🔒 API key chỉ lưu trong trình duyệt của bạn, không nằm trong code và không lên GitHub. Đừng chia sẻ trang khi đã nhập key trên máy người khác. Nên đặt giới hạn chi tiêu (spend limit) cho key.

---

## 4. Nhân viên IT sửa website qua GitHub

1. Tạo **fine-grained token**: GitHub → Settings → Developer settings → Personal access tokens → Fine-grained → chỉ chọn repo website → quyền **Contents: Read and write**, **Pull requests: Read and write**.
2. **⚙️ Cài đặt → GitHub**: nhập `owner/repo-website`, nhánh (`main`), token.
3. Bấm vào **Tú – IT → 🧰 Công cụ** → "Tải cấu trúc repo" → nhập đường dẫn file (vd `index.html`) → "Đọc file".
4. Chat: *"Trang chủ bị lỗi menu trên điện thoại, sửa giúp"*. IT trả về file đã sửa → bấm **🚀 Tạo Pull Request**.
5. Vào GitHub xem thay đổi (Files changed) → **Merge** nếu ổn. IT **không bao giờ** sửa thẳng nhánh chính, nên bạn luôn kiểm soát được.

---

## 5. Kết nối kênh chat thật (WhatsApp / KakaoTalk / Messenger)

GitHub Pages chỉ chạy giao diện. Để nhận tin nhắn thật cần một server nhỏ nhận webhook: thư mục `server/` (Node 18+, không cần thư viện).

### 5.1 Deploy relay server (miễn phí, ví dụ Render)
1. render.com → New → **Web Service** → chọn repo `ai-office` → **Root directory: `server`** → Build command: *(để trống)* → Start command: `node server.js`.
2. Thêm Environment Variables theo `server/.env.example` (tối thiểu `RELAY_TOKEN`, `VERIFY_TOKEN`, `ALLOW_ORIGIN=https://TEN-BAN.github.io`).
3. Có URL dạng `https://ai-office-relay.onrender.com`. Mở URL thấy "AI Office relay OK" là chạy.
4. Trong AI Office: **⚙️ Cài đặt → Kênh chat thật** → nhập Relay URL + Relay token.

> Lưu ý: gói free của Render "ngủ" khi không có truy cập, nên tin đầu tiên có thể trễ ~30 giây. Gói trả phí rẻ nhất hoặc Railway/Fly.io sẽ chạy liên tục. Dữ liệu tin nhắn lưu ở `data/messages.json`. Trên gói free, file này có thể mất khi server khởi động lại; muốn giữ lâu dài thì gắn persistent disk.

### 5.2 WhatsApp (WhatsApp Cloud API – Meta)
1. developers.facebook.com → Create App → loại **Business** → thêm sản phẩm **WhatsApp**.
2. API Setup: lấy **Phone number ID** → `WA_PHONE_ID`, tạo **System User token** vĩnh viễn → `WA_TOKEN`.
3. Configuration → Webhook: Callback URL `https://<relay>/webhook/whatsapp`, Verify token = `VERIFY_TOKEN` → Subscribe trường **messages**.
4. App Settings → Basic → App Secret → `APP_SECRET` (để xác thực chữ ký).
- Quy tắc của WhatsApp: chỉ trả lời tự do trong **24 giờ** kể từ tin cuối của khách. Ngoài 24 giờ phải dùng message template đã duyệt.

### 5.3 Facebook Messenger
1. Cùng app Meta → thêm sản phẩm **Messenger** → kết nối Fanpage → tạo **Page access token** → `FB_PAGE_TOKEN`.
2. Webhook: `https://<relay>/webhook/messenger`, Verify token như trên, subscribe **messages**.
3. Để khách thật (không phải admin/tester) nhắn được, app cần quyền `pages_messaging` (App Review) và chuyển sang chế độ Live.

### 5.4 KakaoTalk Channel
1. Tạo **KakaoTalk Channel** (center-pf.kakao.com), rồi vào **Kakao i Open Builder** (chatbot.kakao.com) và tạo bot gắn với kênh.
2. Tạo **Skill** với URL `https://<relay>/webhook/kakao` → gắn skill vào **Fallback block** (để mọi tin nhắn đều đi qua).
3. Xin bật **Callback (AI chatbot callback)** cho bot. Khi đó khách nhận ngay tin "đã nhận", và câu trả lời của tư vấn viên được gửi tiếp qua callback.
- Giới hạn của Kakao: mỗi callback chỉ dùng được **1 lần trong ~1 phút**. Hãy dùng "✨ AI soạn trả lời" rồi gửi nhanh. Nếu cần chat thời gian dài với khách Hàn, nên đăng ký thêm Kakao 상담톡 qua đối tác chính thức.


### 5.5 Naver Search API (cho R&D đo độ phủ trên Naver)
Linh (R&D), Quân (Ads), Nam (Content), An (CEO) và Mai (CSKH) gọi được Naver Search API chính thức qua relay server. Mỗi truy vấn trả về **tổng số kết quả** trên Naver Blog, Naver Cafe, Tin tức, KnowledgeiN, kèm các bài mẫu mới nhất.

1. Lấy khoá Naver. Cách mới (mặc định): đăng ký **Naver Cloud Platform → NAVER API HUB**, đăng ký ứng dụng có API **Search** (검색), rồi lấy **Client ID** và **Client Secret**. Nếu đã có ứng dụng cũ trên **Naver Developers** (developers.naver.com) với API "검색" thì vẫn dùng được: đặt `NAVER_API=openapi`.
2. Trên Render (relay server), thêm biến môi trường: `NAVER_API=hub` (hoặc `openapi`), `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET`.
3. Mở URL relay: dòng chữ hiện "Naver: đã cấu hình" là xong.
4. Trong AI Office: ⚙️ Cài đặt → nhập Relay URL + token → tick "Cho phép tra Naver Search API".
5. Dùng: bấm **Linh – R&D → 🧰 Công cụ → 📊 Đo độ phủ trên Naver**. Mỗi dòng nhập một tên đối thủ, nên nhập cả tên tiếng Hàn, ví dụ `"라이온 스파" 푸꾸옥`. Bấm **Đo số liệu**, rồi **Gửi Linh phân tích**. Hoặc chat thẳng với Linh: Linh tự gọi Naver khi cần.

Lưu ý: `total` là số kết quả Naver trả về cho truy vấn, có thể lẫn bài không liên quan (trùng tên). Nên dùng dấu ngoặc kép và kèm địa danh (푸꾸옥 / Phu Quoc), rồi xem bài mẫu để kiểm tra. Relay lưu kết quả 10 phút để tiết kiệm lượt gọi.

---

## 6. Gợi ý vận hành hằng ngày

- **Đầu tuần**: Owner giao 1 mục tiêu tuần/tháng → duyệt kế hoạch CEO → chạy.
- **Trong ngày**: mở Hộp thư, để Tư vấn/CSKH soạn trả lời, bạn kiểm tra rồi gửi.
- **Cuối tuần**: CEO review + báo cáo tổng kết → Xuất Markdown → lưu vào Google Drive/Notion.
- Kết quả nhân viên AI là **bản nháp chuyên nghiệp**: số liệu thị trường, giá đối thủ cần kiểm chứng; ảnh và video cần dựng từ brief/prompt bằng Canva, Midjourney, CapCut…

## 7. Lộ trình nâng cấp (khi cần)

1. Lưu dữ liệu lên cloud (Supabase/Firebase) để nhiều người cùng dùng và đồng bộ nhiều máy.
2. Proxy API key qua server (giấu key, phân quyền nhân viên thật).
3. Tự động trả lời khách ngoài giờ (có giới hạn chủ đề + chuyển người thật khi khó).
4. Kết nối Google Ads API / Meta Marketing API / GA4 để nhân viên Ads, R&D và CEO đọc số liệu chiến dịch thật và đề xuất tối ưu.
6. Thêm kênh chat theo thị trường: Telegram Bot (CIS), WeChat Official Account (Trung Quốc), LINE (nếu mở Nhật/Thái).
5. Kết nối công cụ tạo ảnh/video (Canva API, các API tạo video) để Design/Video xuất file thật.

## Cấu trúc file

```
index.html      Giao diện + các hộp thoại
styles.css      Giao diện
app.js          Cảnh 3D (Three.js), nhân viên AI, quy trình mục tiêu → chiến lược → việc → review → báo cáo, hộp thư, GitHub
server/         Relay server nhận/gửi tin WhatsApp · Messenger · KakaoTalk
```
