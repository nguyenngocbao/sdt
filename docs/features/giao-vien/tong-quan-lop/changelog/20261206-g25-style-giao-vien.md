# G25 · Đổi style cổng giáo viên

- Ngày: 2026-12-06
- Thiết kế: artifact "Thiết kế style cổng giáo viên" (cùng token và bảng màu A với cổng học sinh G25).

## Thay đổi

Chỉ đổi hình thức, không đổi chức năng, nội dung hay dữ liệu.

- Nền ấm có ba lớp màu loang; thanh trên mờ kính 68px; thanh bên 216px, mục đang chọn là khối xanh đậm chữ trắng; tab "Trang chủ / Hướng dẫn" nằm trong viên thuốc.
- Màn Tổng quan lớp: bốn phần gom vào một thẻ (ô đang học có vạch trên và chấm); "Việc tiếp theo" là khối tối với nút trắng có chip mũi tên; ba số đếm gom vào một thẻ, số khác 0 đậm hơn và có chấm đỏ (trước đây chỉ "Chờ duyệt" đổi màu vàng); "Bài đang mở cho lớp" có đầu thẻ, số bài cố định chiều rộng, "x/y đã nộp" là viên thuốc nhỏ.
- Dùng chung cho mọi màn giáo viên và quản trị: thẻ bo 18px có bóng nhuộm, nút viên thuốc, thanh tiến độ gradient 10px, tiêu đề phần có thanh dọc xanh, chữ tối đa 700.

## Đã kiểm tra

- `npm run check` đạt.
- Đo trên localhost ở 1280px: thanh trên 68px, tên lớp 20px/700, mục thanh bên 44px, tiêu đề phần 18px/700, khối "Việc tiếp theo" bo 22px, nút 46px, số đếm 30px/700, dòng bài 54px. Khớp bản thiết kế.
- Chụp màn Tổng quan lớp (1280px, 390px), Bài học, Học sinh, Cài đặt lớp và Trang chủ (1280px) bằng tài khoản giáo viên mẫu.
- Chưa kiểm: hộp chấm và chốt chặng, popup Tạo lớp và Nhập Excel, menu đổi lớp (thẻ `gv-card` nay có `overflow:hidden`), Hướng dẫn, các màn quản trị, menu trượt trên điện thoại, trạng thái có việc chờ duyệt và chờ chấm thật, thiết bị thật.
