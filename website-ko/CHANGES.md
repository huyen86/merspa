# Trang tiếng Hàn Mer Spa – bản sửa (12/2026)

Bản này thay cho trang `https://merspaphuquoc.com/ko/` hiện tại. Trang thật là ứng dụng React (chữ nằm trong file JS đã biên dịch), nên đây là bản HTML độc lập: mở được ngay, ảnh và logo lấy từ merspaphuquoc.com.

- Xem thử: https://huyen86.github.io/merspa/website-ko/
- Sửa giá, tỷ giá, nội dung: sửa `build.py` rồi chạy `python3 build.py` để tạo lại `index.html`.
- Đưa lên website thật: thay trang `/ko/` bằng `index.html` này, hoặc gửi danh sách dưới đây cho người quản lý mã nguồn (Manus) để áp vào bản React.

## Đã sửa
1. **Dịch hết phần còn tiếng Anh**: phần review, nút viết review, chân trang, "Find time for yourself". Chỉ giữ tên dịch vụ tiếng Anh làm dòng phụ.
2. **Review**: thêm thẻ Naver (★5.0, 91 review, 59 bài blog) bên cạnh Google (★4.9, 1.200+) và Tripadvisor, thêm danh sách bài Naver Blog mới nhất. Bài nào cũng dẫn về trang Naver, không chép nội dung bài.
3. **Đưa gia đình, trẻ em, bà bầu lên đầu trang**: câu chính "아이와 함께, 임산부도 편안하게." và thêm một mục riêng cho massage trẻ em, massage bà bầu, phòng gia đình.
4. **Nút KakaoTalk luôn hiện** ở góc phải màn hình; giá có thêm **KRW tham khảo** (1만 동 ≈ 560원, sửa trong `KRW_PER_VND`).
5. **Happy hour 20%** đưa lên thanh trên cùng và thêm mục "할인 혜택".
6. **Kỹ thuật**: nút chuyển EN/한국어, mọi ảnh có mô tả tiếng Hàn, tiêu đề và mô tả trang có "가족 마사지", JSON-LD tiếng Hàn kèm tên "메르스파", giữ hreflang và canonical.
7. Thêm phần **hỏi đáp tiếng Hàn** (7 câu) và bản đồ Google.

## Ghi chú ảnh
Ảnh `room-curtains.webp` và `room-bright.webp` trên merspaphuquoc.com chặn hiển thị từ tên miền khác (Cross-Origin-Resource-Policy: same-site). Trên website thật chúng hiện bình thường; ở bản xem thử GitHub Pages, trang tự thay bằng ảnh sảnh chờ.

## Cần chủ spa kiểm tra
- "2027 Menu": giữ nguyên như trang gốc. Nếu bảng giá 2027 chưa áp dụng thì đổi thành 2026.
- Nút "온라인 예약" đang trỏ tới Fresha (lấy từ Linktree của spa). Nếu trang gốc dùng hệ thống đặt lịch khác thì thay link `FRESHA`.
- Ưu đãi review giữ đúng điều kiện trang gốc (Google và Tripadvisor). Muốn tính cả Naver thì sửa trong `build.py`.
- Tỷ giá KRW là tham khảo, nên cập nhật vài tháng một lần.
