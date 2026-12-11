# G31 — Giao diện: bố cục máy tính và xưng hô trung tính

- Ngày: 2026-12-11 · Nhánh: `stg`

## Thay đổi

- "Chưa có điểm" thay cho dấu gạch; chưa xong bài nào thì một câu thay cho các thanh 0%.
- Mục "Thầy cô nhận xét" thay "Cô nhận xét".

## Vì sao

Giáo viên có thể là thầy hoặc cô, nên không gọi cứng "cô". Màn học sinh dùng "thầy cô", màn giáo viên bỏ đại từ. Cùng đợt rà giao diện theo kỹ năng design-taste-frontend (giữ màu xanh và font Be Vietnam Pro): sửa bố cục trên máy tính, bỏ dấu "·" nối chuỗi, nền phẳng.

## Kiểm tra

`npm run lint`, `npm test`, `npm run build` qua; chụp màn hình bản chạy thử (`npm run xem-thu`) ở 1366px và điện thoại. Chưa chạy `npm run test:db`.
