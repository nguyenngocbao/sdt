# G25 · Đổi style cổng học sinh

- Ngày: 2026-12-06
- Thiết kế: artifact "Thiết kế style cổng học sinh" (bảng màu A, giữ xanh SDT), học tone của trang báo cáo bán lẻ midterm-dataviz.

## Thay đổi

Chỉ đổi hình thức, không đổi chức năng, nội dung hay dữ liệu.

- Màn Bài học: tiêu đề hai tông ("Chào **Minh Đức**"), dòng chủ đề thành eyebrow có thanh dọc; "Việc tiếp theo của em" thành khối tối bo 28px, ảnh cầu mờ dần vào nền, nút trắng có chip mũi tên (ký tự "→" trong nhãn nút thành icon); dải gợi ý có vòng tròn chứa icon; "Bài khác cô đã mở", "Bài luyện thêm cô giao" có tiêu đề trong đầu thẻ, dòng bài có vòng số nhỏ và mũi tên nhích khi di chuột. Đường kẻ giữa các dòng bài hiện đúng (trước đó bị `:first-child` xóa hết).
- Khung: thanh trên mờ kính (60px điện thoại, 68px máy tính), tab trên nằm trong viên thuốc, tab đáy trên điện thoại là thanh nổi, logo và avatar có vòng.
- Nút `hs-btn` dùng chung (bao gồm màn làm bài, khảo sát) thành viên thuốc, màu phẳng, bóng nhuộm; thẻ `hs-card` có bóng nhuộm; thanh tiến độ cao 10px, gradient.
- Màn Kết quả: tiêu đề hai tông, bốn ô điểm gom vào một thẻ (2×2 điện thoại, 4×1 máy tính), mỗi phần có đầu thẻ; "Em đã đi tới đâu" trong thẻ.
- Nền có ba lớp màu loang; chữ phụ 13px đổi sang `#66766d` (tương phản khoảng 4,8:1, trước đó khoảng 4,2:1).
- Cột nội dung máy tính tối đa 912px (trước 760px); màn làm bài và khảo sát (`is-toan-man`) giữ 760px.

## Đã kiểm tra

- `npm run check`: typecheck, build, kiểm thử luật.
- Đo thật trên localhost (1024px): h1 56px/700/-3,36px, h2 20px/700, hero bo 28px, nút 52px bo 999px, dòng bài 68px, tab trên 44px, chữ phụ #66766d. Khớp bản thiết kế.
- Chụp màn Bài học (1024px, 375px), Kết quả (375px) và màn làm bài (375px, chỉ xem, không lưu) bằng tài khoản mẫu.
- Chưa kiểm: tương phản bằng công cụ (số trong tài liệu là tính từ giá trị màu), màn Kết quả khi đã có điểm và nhận xét, màn khảo sát, tab Hướng dẫn, dòng chữ có dấu chồng ở cỡ 56px với tên dài, thiết bị iOS/Android thật.
