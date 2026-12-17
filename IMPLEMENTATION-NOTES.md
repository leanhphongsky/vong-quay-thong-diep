# Ghi chú triển khai — Vòng Quay Thông Điệp Sống

Cập nhật ngày 17/12/2026. Dự án là website HTML/CSS/JavaScript thuần kết hợp Supabase, không có bước build. Công việc hiện nằm trong workspace; chưa xuất bản phiên bản này và chưa xác minh Supabase production.

## Phần đã hoàn thiện & cập nhật mới nhất

- **Tổ chức tranh theo từng chủ đề (`images/topics/<topic-id>/`):** toàn bộ thông điệp trên website là **tranh thông điệp** (không dùng thẻ chữ tạm). Mỗi chủ đề có thư mục riêng `images/topics/<topic-id>/cards/` (ảnh lớn chất lượng cao) và `images/topics/<topic-id>/thumbs/` (ảnh thu nhỏ thư viện).
- **Khóa tạm thời các chủ đề chưa có tranh:**
  - **Chủ đề 04 — Trí Tâm Khai Sáng (`tri-tam-khai-sang`):** đã có đủ **66 tranh** (`01.webp`–`66.webp`), mở khóa và quay bình thường.
  - **6 chủ đề còn lại (`su-nghiep`, `hon-nhan`, `nuoi-day-con`, `suc-khoe-tinh-than`, `tam-linh`, `tien-hon-nhan`):** hiện chưa có bộ tranh riêng nên tự động ở trạng thái **Tạm khóa** trên cả Trang Chủ và Trang Vòng Quay (hiển thị nhãn `Tạm khóa`, khóa đĩa quay, ẩn nút quay và cung cấp nút chuyển nhanh về chủ đề đang mở). Khi bổ sung tranh vào `images/topics/<topic-id>/` và khai báo trong `js/data.js`, chủ đề sẽ tự động mở khóa.
- **Trang chủ (`index.html`, `css/home.css`, `js/home.js`):** hero hai cột với 3 tranh WebP xoè, số liệu thực tế **7 chủ đề / 66 tranh thông điệp / 9 giai điệu** (tự động cộng tổng theo dữ liệu thật). Đã bỏ `figcaption` thừa dưới cụm tranh hero, căn hàng nút CTA và sửa khung ảnh chân dung tròn đồng nhất.
- **Sửa lỗi giao diện sau bản bàn giao trước:**
  - Sửa lỗi vòng tròn trang trí trên canvas đĩa quay cắt ngang qua chữ của 12 cung (`drawWheel` trong `js/app.js`).
  - Sửa lỗi icon kính lúp đè lên chữ `"Tìm kiếm thông điệp..."`, bổ sung khoảng đệm chuẩn cho khung tiến trình mở khóa và khung bộ lọc thư viện.
  - Mở rộng kích thước cột lưới Thư Viện (`minmax(205px, 1fr)`), dùng `object-fit: contain` để không cắt chữ/viền tranh, cải thiện độ tương phản lớp khóa mờ trong cả Light/Dark mode và thêm `color-scheme: light / dark` cho thanh cuộn trình duyệt.
  - Khôi phục lối vào nhanh `"Trải Nghiệm Ngay (Chế Độ Khách)"` và thẻ `<main>` chuẩn trợ năng trên `login.html`.
- **Chiêm nghiệm, Dialog, Đăng nhập & Đồng bộ Supabase:** giữ nguyên đầy đủ cơ chế ghi chú theo ngày/chủ đề (múi giờ Việt Nam UTC+7), quản lý focus/Escape cho dialog lồng nhau (`js/dialogs.js`), xác thực Supabase Auth + RLS và lưu/thử lại dữ liệu offline (`js/storage.js`).

## Chạy bản xem trước tại máy

Cần Node.js. Trong thư mục project, chạy:

```powershell
node tools/preview.cjs
```

Mở [http://localhost:4173](http://localhost:4173) (hoặc truyền cổng khác, ví dụ `node tools/preview.cjs 8081`). Dừng server bằng `Ctrl+C`.

## Kiểm tra

Chạy toàn bộ kiểm thử tự động:

```powershell
node --test tests/*.test.cjs
```

Hiện tại **33/33 kiểm thử đạt 100%**, bao gồm: kiểm tra cấu trúc 7 thư mục ảnh theo chủ đề, trạng thái khóa/mở và chặn quay ở chủ đề tạm khóa, tự động mở khóa khi thêm bộ tranh mới, lượt quay GSAP với thời hạn 5,8 giây, reduced-motion, lưu/đồng bộ ghi chú theo ngày và chủ đề, chia sẻ/tải ảnh WebP và Story 9:16, phiên admin và xử lý lỗi hòm thư tâm sự.

## Supabase cần thực hiện thủ công trước khi phát hành

1. Mở dự án Supabase, vào **SQL Editor**, xem và chạy `supabase-setup.sql` để cập nhật cột `topic_id`, `display_name`, index và chính sách RLS.
2. Trong **Authentication → Users**, tạo hoặc xác nhận tài khoản quản trị khớp với `ADMIN_EMAILS` trong `js/storage.js` và điều kiện admin trong SQL.
3. Cấu hình Site URL / Redirect URLs trong Supabase Auth theo tên miền triển khai thực tế và kiểm tra đồng bộ bằng tài khoản thường + tài khoản quản trị.

## Nội dung và tài sản cần giữ

- **Trí Tâm Khai Sáng:** 66 tranh tại `images/topics/tri-tam-khai-sang/thumbs/01.webp`–`66.webp` và `images/topics/tri-tam-khai-sang/cards/01.webp`–`66.webp`.
- **6 chủ đề còn lại:** thư mục `images/topics/<topic-id>/{cards,thumbs}/` đã tạo sẵn (xem hướng dẫn thêm tranh mới tại `images/topics/README.md`).
- Giữ thư mục nguồn `Thông điệp/` trên đĩa và không đưa `HANDOFF-CODEX.md` vào commit Git (đã có trong `.gitignore`).
- Giữ nguyên khóa `localStorage` để bảo toàn lịch sử người dùng cũ.
