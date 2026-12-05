# Quản lý lớp

Giáo viên và quản trị tạo lớp, đặt chế độ thực nghiệm hay đối chứng, thêm và quản lý tài khoản học sinh; quản trị gán giáo viên vào lớp.

## Mục đích

Một giáo viên có thể dạy nhiều lớp, và một nghiên cứu cần cả lớp thực nghiệm lẫn lớp đối chứng. Mọi dữ liệu học tập phía giáo viên đều giới hạn theo lớp đang chọn.

## Khái niệm chính

- **Lớp**: mã lớp (chữ không dấu, số, `-`, `_`, tối đa 20 ký tự; không nhập thì sinh từ tên, trùng thì thêm hậu tố), tên, năm học.
- **Chế độ lớp**:
  - `THUC_NGHIEM` (mặc định): đủ gợi ý hệ thống, phản hồi tự kiểm, đề xuất NV10, chốt nhánh.
  - `DOI_CHUNG`: chỉ thu bài; không gợi ý, không câu nhắc tự kiểm, không đề xuất NV10, không ghi được chốt nhánh. Dùng để so sánh trong thực nghiệm sư phạm.
- **Lớp đang chọn**: giáo viên dạy nhiều lớp chọn lớp làm việc ở thanh đầu; trình duyệt gửi header `x-lop-id`, máy chủ chỉ nhận lớp giáo viên được gán.
- **Nhóm**: tên nhóm (1–20 ký tự) gắn cho học sinh để tổ chức trên lớp, đặt qua `POST /api/gv/nhom`.

## Cách hoạt động

- **Tạo lớp**: giáo viên tạo thì tự được gán vào lớp đó. Sửa tên, năm học, chế độ: giáo viên phụ trách hoặc quản trị.
- **Thêm học sinh hàng loạt** (tối đa 200 em mỗi lần): kiểm email hợp lệ và không trùng; có dòng lỗi hoặc email đã dùng thì **không thêm em nào**. Mã học sinh `HS<số>` tự sinh. Không nhập email thì dùng `<mã>@sdt.local`; không nhập mật khẩu thì sinh ngẫu nhiên. Kết quả trả mật khẩu ban đầu một lần để giáo viên phát cho học sinh.
- **Sửa học sinh**: đổi họ tên, chuyển lớp (phải phụ trách cả lớp đích), khoá/mở tài khoản (khoá là mất phiên ngay), đặt lại mật khẩu ngẫu nhiên hoặc đặt mật khẩu mới (tối thiểu 8 ký tự).
- **Gán giáo viên** (chỉ quản trị): đặt danh sách giáo viên đang hoạt động cho một lớp; gỡ hết lớp thì giáo viên không thấy học sinh nào.
- **Tạo tài khoản lẻ** (chỉ quản trị): `POST /api/admin/nguoi-dung` cho mọi vai trò.
- Mọi thao tác trên ghi `nhat_ky_kiem_toan`.

## Vị trí

- Máy chủ: `server/src/lop.mjs` (định tuyến `/api/lop`, `/api/hoc-sinh`, `/api/giao-vien`, quyền theo lớp, lớp đang chọn), `server/src/app.mjs` (`/api/admin/nguoi-dung`, đặt nhóm).
- Giao diện: `src/screens/ManF_QuanLyLop.tsx`; chọn lớp ở thanh đầu `src/components/layout/Shell.tsx`, lưu ở `src/lib/auth.tsx`.
- Bảng: `lop_hoc`, `hoc_sinh`, `nguoi_dung`, `giao_vien_lop`, `nhat_ky_kiem_toan`.

## Quan hệ với đơn vị khác

Chế độ lớp quyết định [gợi ý hệ thống](../nhiem-vu/goi-y.md) và [chốt chặng](../chot-chang/README.md) có chạy hay không; [xuất nghiên cứu](../xuat-nghien-cuu/README.md) ghi kèm chế độ lớp ở mỗi dòng.

## Giới hạn hiện tại

- Chưa có xoá lớp hay xoá học sinh (chỉ khoá tài khoản).
- Học sinh chưa tự đổi được mật khẩu.
- Giao diện chưa có chỗ đặt nhóm; API đã có.
