# G31 — Giao diện: bố cục máy tính và xưng hô trung tính

- Ngày: 2026-12-11 · Nhánh: `stg`

## Thay đổi

- Lời chào "Xin chào, {họ tên}", mục "Các lớp đang dạy"; bỏ chữ "cô" ở các nhãn và thông báo của giáo viên (Cần xử lý, Cần chấm, Chờ duyệt).
- Nền phẳng thay các vệt màu loang; dấu "·" nối chuỗi đổi thành dấu phẩy.

## Vì sao

Giáo viên có thể là thầy hoặc cô, nên không gọi cứng "cô". Màn học sinh dùng "thầy cô", màn giáo viên bỏ đại từ. Cùng đợt rà giao diện theo kỹ năng design-taste-frontend (giữ màu xanh và font Be Vietnam Pro): sửa bố cục trên máy tính, bỏ dấu "·" nối chuỗi, nền phẳng.

## Kiểm tra

`npm run lint`, `npm test`, `npm run build` qua; chụp màn hình bản chạy thử (`npm run xem-thu`) ở 1366px và điện thoại. Chưa chạy `npm run test:db`.
