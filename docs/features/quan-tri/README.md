# Quản trị

Tài khoản quản trị dùng cổng giáo viên ở `/quantri`, thấy mọi lớp và có thêm quyền quản lý tài khoản và phân công giáo viên.

## Cách hoạt động

- **Mọi màn giáo viên** ([Giáo viên](../giao-vien/README.md)) với mọi lớp, không cần được gán.
- **Gán giáo viên vào lớp**: đặt danh sách giáo viên đang hoạt động cho một lớp (thay toàn bộ danh sách cũ). Giáo viên bị gỡ hết lớp thì không thấy học sinh nào.
- **Xem danh sách giáo viên** và các lớp mỗi người được gán.
- **Tạo tài khoản lẻ** (chỉ qua API, chưa có giao diện) cho mọi vai trò (mã, email, họ tên, vai trò, mật khẩu, lớp). Tạo học sinh thì tạo kèm hồ sơ học sinh; tạo giáo viên thì gán vào lớp đã chọn. Trùng mã hoặc email trả 409.
- Mọi thao tác ghi nhật ký kiểm toán.

## Giao diện

Dùng cùng khung và thành phần với [cổng giáo viên](../giao-vien/README.md): thanh bên trắng, mục đang chọn xanh lá, bảng và biểu mẫu nền sáng. Phần phân công giáo viên vẫn chỉ hiện với quản trị.

## Vị trí

`server/src/lop.mjs` (`/api/giao-vien`, `/api/lop/:id/giao-vien`), `server/src/app.mjs` (`/api/admin/nguoi-dung`); giao diện trong `src/screens/ManF_QuanLyLop.tsx`. Bảng `nguoi_dung`, `giao_vien_lop`.

## Giới hạn hiện tại

- Quản trị không mở được màn của học sinh (API học sinh chỉ trả dữ liệu cho tài khoản học sinh).
- Chưa có màn xem nhật ký kiểm toán; đọc trực tiếp bảng `nhat_ky_kiem_toan`.
- Chưa có giao diện xem mọi tài khoản hay tạo tài khoản lẻ; API `GET/POST /api/admin/nguoi-dung` đã có. Học sinh thì thêm hàng loạt ở [Lớp học](../giao-vien/lop-hoc/README.md).

Lịch sử thay đổi: [changelog/](changelog/).
