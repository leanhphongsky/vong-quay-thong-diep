# Cấu trúc thư mục tranh theo 7 chủ đề

Mỗi chủ đề có một thư mục ảnh riêng tại `images/topics/<topic-id>/`:

| STT | Mã thư mục (`<topic-id>`) | Chủ đề | Màu chủ đạo | Trạng thái hiện tại |
| --- | --- | --- | --- | --- |
| 01 | `su-nghiep` | Phát Triển Sự Nghiệp | Đỏ | Tạm khóa (chờ bộ tranh) |
| 02 | `hon-nhan` | Hôn Nhân Gia Đình | Cam | Tạm khóa (chờ bộ tranh) |
| 03 | `nuoi-day-con` | Nuôi Dạy Con Cái | Xanh lá | Tạm khóa (chờ bộ tranh) |
| 04 | `tri-tam-khai-sang` | Trí Tâm Khai Sáng | Lam ngọc | Đang mở (`66` tranh `01.webp`–`66.webp`) |
| 05 | `suc-khoe-tinh-than` | Sức Khỏe Tinh Thần | Chàm | Tạm khóa (chờ bộ tranh) |
| 06 | `tam-linh` | Phát Triển Tâm Linh | Gold | Tạm khóa (chờ bộ tranh) |
| 07 | `tien-hon-nhan` | Yêu - Tiền Hôn Nhân | Tím | Tạm khóa (chờ bộ tranh) |

## Quy ước thêm bộ tranh mới cho chủ đề

1. Đặt ảnh xem lớn chất lượng cao vào `images/topics/<topic-id>/cards/01.webp`, `02.webp`, ...
2. Đặt ảnh thu nhỏ thư viện vào `images/topics/<topic-id>/thumbs/01.webp`, `02.webp`, ...
3. Khai báo danh sách thông điệp tương ứng (`image: '01.webp'`, ...) trong `TOPICS['<topic-id>'].messages` ở `js/data.js`. Khi `messages.length > 0`, chủ đề sẽ tự động mở khóa trên cả Trang Chủ và Vòng Quay.
