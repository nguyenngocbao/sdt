# G31 — Giao diện: bố cục máy tính và xưng hô trung tính

- Ngày: 2026-12-11 · Nhánh: `stg`

## Thay đổi

- Trên máy tính (từ 1024px): cột trái có ảnh cầu giấy, lời giới thiệu và tiến độ "Câu x trên 5"; cột phải là khung trò chuyện. Từ 768px đáp án xếp 2 cột, có chữ A–E; nút Gửi gọn bên phải kèm dòng nhắc.
- Đáp án D câu 1 đổi thành "Hiểu ngay khi thầy cô giảng" (lưu theo thứ tự đáp án, dữ liệu cũ không đổi nghĩa).

## Vì sao

Giáo viên có thể là thầy hoặc cô, nên không gọi cứng "cô". Màn học sinh dùng "thầy cô", màn giáo viên bỏ đại từ. Cùng đợt rà giao diện theo kỹ năng design-taste-frontend (giữ màu xanh và font Be Vietnam Pro): sửa bố cục trên máy tính, bỏ dấu "·" nối chuỗi, nền phẳng.

## Kiểm tra

`npm run lint`, `npm test`, `npm run build` qua; chụp màn hình bản chạy thử (`npm run xem-thu`) ở 1366px và điện thoại. Chưa chạy `npm run test:db`.
