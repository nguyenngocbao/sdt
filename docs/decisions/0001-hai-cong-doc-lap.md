# 0001. Hai cổng học sinh và giáo viên độc lập

- Trạng thái: chấp nhận
- Ngày: 2026-12-06

## Bối cảnh

Trước đây học sinh và giáo viên dùng chung một ứng dụng, chung trang đăng nhập có chọn cổng, đường dẫn dạng `/hoc-sinh`, `/giao-vien`. Học sinh chủ yếu dùng điện thoại, nhưng vẫn tải mã của các màn giáo viên và thấy lựa chọn cổng không dành cho mình. Về sau có thể cần đưa cổng giáo viên sang tên miền riêng.

## Quyết định

- Hai trang HTML, hai entry trong một bản build Vite (multi-page): học sinh ở gốc tên miền `/`, giáo viên và quản trị ở `/giaovien`, `/quantri`.
- Không có trang chọn cổng; hai cổng không liên kết sang nhau. Mỗi màn có URL riêng.
- Phần dùng chung (kiểm tra phiên, form đăng nhập, thông báo nhầm cổng) nằm ở `src/cong/UngDungCong.tsx`; mỗi cổng chọn khung riêng (học sinh: khung điện thoại trước có thanh tab đáy).
- Đường dẫn cũ chuyển hướng 301.

## Hệ quả

- Bản build của cổng học sinh không chứa mã màn giáo viên; hai giao diện phát triển riêng được.
- Định tuyến URL → trang HTML phải khai báo ở hai nơi giữ khớp nhau: `vite.config.ts` (dev) và `nginx.conf` (Docker).
- Cookie phiên vẫn chung tên miền: một trình duyệt chỉ có một phiên; mở nhầm cổng thì thấy thông báo kèm nút sang đúng cổng hoặc đăng xuất.
- Tách tên miền cho cổng giáo viên chỉ cần cấu hình nginx, không sửa code.
