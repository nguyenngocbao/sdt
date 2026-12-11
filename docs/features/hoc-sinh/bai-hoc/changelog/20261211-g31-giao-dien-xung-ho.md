# G31 — Giao diện: bố cục máy tính và xưng hô trung tính

- Ngày: 2026-12-11 · Nhánh: `stg`

## Thay đổi

- Màn làm bài trên máy tính: phần hướng dẫn lên trước video, video cao tối đa 46vh, khung làm bài rộng 380px.
- Lời cho học sinh dùng "thầy cô" (chờ thầy cô duyệt, thầy cô nhắc sửa, bài luyện thêm thầy cô giao); nhãn trạng thái "Chờ duyệt", "Đã duyệt".
- Hướng dẫn ghi đúng 5 câu khảo sát (trước ghi 18 câu).

## Vì sao

Giáo viên có thể là thầy hoặc cô, nên không gọi cứng "cô". Màn học sinh dùng "thầy cô", màn giáo viên bỏ đại từ. Cùng đợt rà giao diện theo kỹ năng design-taste-frontend (giữ màu xanh và font Be Vietnam Pro): sửa bố cục trên máy tính, bỏ dấu "·" nối chuỗi, nền phẳng.

## Kiểm tra

`npm run lint`, `npm test`, `npm run build` qua; chụp màn hình bản chạy thử (`npm run xem-thu`) ở 1366px và điện thoại. Chưa chạy `npm run test:db`.
