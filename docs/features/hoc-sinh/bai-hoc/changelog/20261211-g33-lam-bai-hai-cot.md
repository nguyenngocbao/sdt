# G33 - Màn làm bài: khung hai cột thống nhất, trạng thái trống, màn nộp chia bước

- Ngày: 2026-12-11. Nhánh: `stg`

## Thay đổi

- Máy tính: mọi màn làm bài dùng khung 7/5 (đọc bên trái, làm và nút bên phải). Màn chỉ đọc có câu hướng dẫn ngắn ở cột phải. Màn chỉ có các nhóm ô (ví dụ Tự đánh giá và Nhận xét) đặt hai nhóm cạnh nhau.
- Khối trống mới (`KhoiTrong` trong `Wizard.tsx`) cho `xem`, `ban_hoc`, `gop_y_nhan`: biểu tượng, một dòng chính, một câu giải thích, nút "Tải lại" khi cần.
- Màn tổng hợp (`tong_hop`) chia theo bước, mỗi bước có nút "Sửa" quay về màn đầu của bước đó; trên máy tính câu trả lời xếp hai cột.
- Nút đi tiếp thống nhất "Tiếp tục" kèm mũi tên, bỏ "Lưu & tiếp tục →". Biểu tượng gợi ý dùng icon bóng đèn thay emoji. Nhãn `.hs-lab` thôi viết hoa.
- Thang mức (`kieu: 'muc'`) trên điện thoại xếp lưới 2x2.
- CSS mới `src/styles/lam-bai.css`, nạp sau `mau-c.css`.

## Vì sao

Rà Bài 9 cho thấy màn 1, 2, 3, 6 là một cột giữa còn màn 4, 5 hai cột, nút đổi chỗ khi chuyển màn; khối trống là ô viền đứt nhỏ; màn nộp là một danh sách dài không nhóm. Sửa theo kỹ năng design-taste-frontend, giữ màu xanh và font Be Vietnam Pro. Áp cho mọi bài dùng Wizard, không chỉ Bài 9.

## Kiểm tra

`npm run lint`, `npm test` (3/3), `npm run build` qua; chụp đủ 6 màn Bài 9 ở 1366px và 390px trên bản chạy thử. Chưa chạy `npm run test:db`. Nội dung bài ở `server/src/nv-man.mjs` (dấu "·", dòng "Chưa sửa cầu trong nhiệm vụ này") giữ nguyên.
