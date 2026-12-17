# HANDOFF — Vòng Quay Thông Điệp Sống

Cập nhật 17/12/2026. Website HTML/CSS/JS thuần + Supabase, không có bước build. Repo: https://github.com/leanhphongsky/vong-quay-thong-diep (nhánh `master`).

## Chạy & kiểm thử
- Xem trước: `node tools/preview.cjs 8081` rồi mở http://127.0.0.1:8081 (không mở bằng `file://`).
- Kiểm thử: `node --test tests/*.test.cjs` (hiện 33/33 đạt). Test chạy trên môi trường giả lập, không thay thế kiểm tra trên trình duyệt thật.

## Kiến trúc nội dung
- 7 chủ đề khai báo trong `js/data.js` (`TOPICS`). Mỗi chủ đề có `imageDir: images/topics/<topic-id>`, tranh ở `cards/` (xem lớn) và `thumbs/` (thư viện), tên `01.webp…`.
- Chủ đề **chưa có thông điệp (`messages: []`) tự động bị khóa** (`isTopicLocked`): Home hiện nhãn "Tạm khóa", trang quay hiện khiên khóa + nút chuyển về chủ đề đang mở, thư viện hiện trạng thái khóa.
- Hiện chỉ **Trí Tâm Khai Sáng (`tri-tam-khai-sang`) có 66 tranh**; 6 chủ đề còn lại chờ tranh.
- **Thêm tranh cho chủ đề mới:** đặt WebP vào `images/topics/<id>/{cards,thumbs}/`, thêm mảng `messages` (`id`, `image: '01.webp'`, `name`, `category`, `desc`, `action`) vào chủ đề đó trong `js/data.js`, đặt `totalCards`. Chủ đề tự mở khóa. Giữ ID ổn định để không làm sai lịch sử đã lưu (ID chủ đề cũ: 101+, 201+, 301+, 501+, 601+, 701+ — xem `inferTopicIdFromMessageId`).
- Không dùng lại PNG gốc trong web; thư mục `Thông điệp/` giữ trên đĩa, không theo dõi bởi Git.

## Tệp chính
`index.html` + `css/home.css` + `js/home.js` (trang chủ) · `spin.html` + `js/app.js` (vòng quay, thư viện, lá thư) · `js/data.js` · `js/storage.js` (Supabase/localStorage) · `js/story-generator.js` · `js/dialogs.js` · `css/global.css` (có các lớp ghi đè nối đuôi; lớp cuối cùng là bản chuẩn).

## Thay đổi gần nhất
- Tổ chức ảnh theo thư mục chủ đề, khóa chủ đề thiếu tranh, bỏ 72 thông điệp chữ giả.
- Sửa UI: nhãn đĩa quay bị vòng tròn cắt, ô tìm kiếm đè icon, padding khung thư viện, lưới thư viện, `color-scheme` Light/Dark, login có nút khách.
- Hiệu ứng morph khi đổi tab trong lá thư (`openCompanionTab` trong `js/app.js`): ghim chiều cao khung rồi tween sang chiều cao mới, cả khi co và giãn. **Chưa được xác nhận trên trình duyệt thật cho chiều "nhỏ → lớn"** — nếu vẫn thô, kiểm tra `.letter-sheet-card` (đang `overflow:hidden`, `animation` bị tắt khi morph) và `.letter-companion-col` (`transition: all`).
- Lưu ý mã hóa: ghi tệp bằng UTF-8 không BOM; `Add-Content` của PowerShell 5 từng làm hỏng `global.css`.

## Việc còn lại / lưu ý
1. Nhận bộ tranh 6 chủ đề còn lại từ chủ dự án rồi thêm theo hướng dẫn trên.
2. **Supabase (chưa làm trên production):** chạy `supabase-setup.sql` trong SQL Editor; tạo tài khoản admin trong Authentication → Users khớp `ADMIN_EMAILS` trong `js/storage.js`; cấu hình Site URL/Redirect; kiểm tra tài khoản thường vs admin và đồng bộ giữa hai thiết bị. Không đưa service-role key vào frontend.
3. Kiểm tra trên thiết bị thật: tải ảnh, clipboard, Story 9:16, âm thanh.
4. `HANDOFF-CODEX.md` (cũ, chứa thông tin tài khoản) nằm trong `.gitignore` — không đưa lên Git; mật khẩu admin chỉ đặt trong Supabase Auth.
5. Quy ước làm việc: sau mỗi thay đổi đã qua kiểm thử thì commit và `git push origin master`.
