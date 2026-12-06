# G22 — Popup Tạo lớp có tên trường

## Thay đổi

- Trang chủ giáo viên: bấm "Tạo lớp mới" mở popup thay cho form chèn giữa trang. Ô: Tên trường (chọn hoặc gõ, gợi ý trường cô đã dùng), Năm học (danh sách, mặc định năm học hiện tại theo lịch tháng 8), Lớp, mục gập Nâng cao (chế độ lớp). Thêm học sinh vẫn làm sau ở Cài đặt lớp.
- Cài đặt lớp: thêm ô Tên trường ở Thông tin lớp để sửa.
- Máy chủ: migration `V10__truong_cua_lop.sql` thêm cột `lop_hoc.truong`; `POST /api/lop` nhận `truong`, `che_do`; `PATCH /api/lop/:id` nhận `truong`; danh sách lớp trả `truong`.
- Giao diện: `src/components/gv/PopupTaoLop.tsx`, CSS `gv-dim`, `gv-dlg`, `gv-menu`, `gv-seg` trong `src/styles/giao-vien.css`.

## Vì sao

Giáo viên cần ghi trường khi tạo lớp, và chọn đúng chế độ lớp ngay từ đầu vì đổi sau làm lệch dữ liệu nghiên cứu.

## Ảnh hưởng dữ liệu

Thêm cột `truong TEXT` (nullable, lớp cũ để trống). Không đưa vào các bảng xuất CSV ẩn danh.

## Đã kiểm tra

- `npm run check`; `node server/test/lop.mjs` (thêm kiểm tạo lớp có trường và chế độ, sửa trường, chế độ sai 400).
- Trên trình duyệt (CSDL tạm): popup 480px, bo 20px, đệm 24px, ô cao 44px; lỗi khi bỏ trống; gợi ý "＋ Thêm"; Nâng cao; Enter tạo lớp và vào Cài đặt lớp; điện thoại 390px là tấm trượt, nút cao 52px; gợi ý "Trường cô đã dùng" sau khi đã có lớp.
