# G34 - Logo cỏ bốn lá, chữ Student Digital Twin

- Ngày: 2026-12-11. Nhánh: `stg`

## Thay đổi

- Thêm `src/components/ui/Logo.tsx` (`CoBonLa`, `Logo`): cỏ bốn lá, mỗi lá một sắc xanh, hai tông `sang` (nền sáng) và `toi` (nền xanh đậm).
- Thay icon lá và chữ "SDT 2.0" ở `DangNhap.tsx`, `Shell.tsx`, `ShellHocSinh.tsx` bằng logo mới kèm chữ "Student Digital Twin" cỡ nhỏ (14px trên thanh, 17px ở đăng nhập). Trang giáo viên trên điện thoại chỉ hiện hình.
- Thêm favicon `public/favicon.svg` và thẻ `<link rel="icon">` trong `index.html`.
- Kiểu chữ logo thêm vào `src/styles/mau-c.css`.

## Vì sao

Nnbao muốn logo hiện đại hơn, bỏ "2.0", viết đầy đủ tên Student Digital Twin. Chọn cỏ bốn lá trong các mẫu đã xem; bốn lá gắn với bốn hợp phần A, B, C, D của chuỗi bài.

## Kiểm tra

`npm run lint`, `npm test` (3/3), `npm run build` qua; chụp màn đăng nhập, trang giáo viên, trang học sinh ở 1366px và 390px trên bản chạy thử. Chưa chạy `npm run test:db`.
