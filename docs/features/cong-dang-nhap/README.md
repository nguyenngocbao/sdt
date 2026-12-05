# Cổng và đăng nhập

Hai giao diện độc lập cho học sinh và giáo viên, mỗi màn có URL riêng; cổng học sinh thiết kế cho điện thoại trước.

## Mục đích

Học sinh chủ yếu dùng điện thoại và không cần thấy chức năng giáo viên. Tách thành hai trang riêng giúp phần học sinh tải về nhẹ, đường dẫn rõ, và có thể đưa cổng giáo viên sang tên miền khác mà không sửa code. Lý do chọn cách này: [ADR 0001](../../decisions/0001-hai-cong-doc-lap.md).

## Khái niệm chính

| Cổng | Đường dẫn | Màn (mã) | Trang | Entry |
|---|---|---|---|---|
| Học sinh | `/` → `/bai-hoc`, `/tong-quan`, `/huong-dan` | Bài học (I), Em ở đâu (J), Hướng dẫn (H) | `index.html` | `src/cong/hocSinh.tsx` |
| Giáo viên | `/giaovien` → `/giaovien/tien-do`, `duyet-bai`, `cham`, `chot-chang`, `lop-hoc`, `huong-dan` | Tiến độ lớp (L), Duyệt bài (M), Chấm (E), Chốt chặng (N), Lớp học (F), Hướng dẫn (H) | `giaovien.html` | `src/cong/giaoVien.tsx` |
| Quản trị | `/quantri/…` | như giáo viên | `giaovien.html` | `src/cong/giaoVien.tsx` |

Học sinh là cổng mặc định ở gốc tên miền; không có trang chọn cổng, trang đăng nhập không có liên kết sang cổng khác. Quản trị không mở màn của học sinh vì API học sinh chỉ trả dữ liệu cho tài khoản học sinh.

## Cách hoạt động

- **Khởi động**: entry gọi `chayCong(cấu hình)`. Cấu hình gồm vai trò được dùng, danh sách màn theo vai trò, màn nào nạp từ file nào và khung giao diện. `UngDungCong` kiểm tra phiên (`/api/auth/me`): chưa đăng nhập thì hiện form; đăng nhập đúng vai trò thì hiện khung; sai vai trò thì hiện thông báo kèm nút sang đúng cổng hoặc đăng xuất.
- **URL ↔ màn**: `AppProvider` trong `src/lib/store.tsx` lấy màn từ URL theo `DUONG_DAN_MAN`, chuẩn hoá URL khi vào, đẩy URL mới khi đổi màn và theo nút Back/Forward. Đoạn URL lạ quay về màn đầu của cổng. Gốc của từng cổng ở `src/lib/cong.ts`.
- **Chạm lại tab đang mở**: store tăng bộ đếm `lan`, khung dùng làm key nên màn nạp lại; đang làm nhiệm vụ mà chạm "Bài học" là về danh sách.
- **Đăng xuất** đưa về gốc của cổng đang mở.
- **Đường dẫn cũ** chuyển hướng 301: `/hoc-sinh…`, `/dang-nhap/hoc-sinh` → `/`; `/giao-vien…`, `/dang-nhap/giao-vien` → `/giaovien`; `/quan-tri…`, `/dang-nhap/quan-tri` → `/quantri`.
- **Giới thiệu nhanh**: lần đầu mỗi tài khoản mở cổng sẽ thấy hộp giới thiệu theo vai trò (nội dung ở `src/data/huongDan.ts`), nhớ đã xem bằng `localStorage`; mở lại từ nút bóng đèn (học sinh) hoặc nút Hướng dẫn. Màn Hướng dẫn dùng chung hai cổng.

### Cổng học sinh: điện thoại trước

Khung `ShellHocSinh` (khai báo qua `khung` trong `cong/hocSinh.tsx`; cổng giáo viên dùng `Shell` có thanh bên). Class viết cho màn hẹp trước rồi mở rộng bằng `sm:`/`md:`.

- Dưới 768px: thanh đầu gọn (chủ đề, lớp, giới thiệu, tài khoản) và thanh tab cố định ở đáy cao 64px, chừa `safe-area-inset-bottom`. Từ 768px: tab lên thanh đầu, nội dung một cột rộng tối đa 768px.
- Biến CSS `--chan-duoi` là chiều cao thanh tab đáy (0 khi không có). Thanh dính đáy (khảo sát, nút đi tiếp trong nhiệm vụ), hộp hỏi gợi ý và toast đặt `bottom` theo biến này.
- Vùng chạm tối thiểu 44px; ô nhập dùng chữ 16px dưới 640px để iOS không tự phóng to.
- Bảng tài khoản và hộp giới thiệu mở dạng bottom sheet.
- Trang đăng nhập dùng chung hai cổng: dưới 1024px là dải thương hiệu ngắn và form ngay màn đầu; từ 1024px là bố cục hai cột.

## Vị trí

- Entry và khung: `src/cong/`, `src/components/layout/` (`Shell.tsx`, `ShellHocSinh.tsx`, `GioiThieu.tsx`), `src/screens/DangNhap.tsx`.
- Trạng thái giao diện: `src/lib/store.tsx` (màn đang mở, chế độ nghiên cứu, toast). Phiên và lớp đang chọn: `src/lib/auth.tsx`.
- Chọn trang HTML và chuyển hướng: plugin `sdt-cong-rieng` trong `vite.config.ts` (dev) và `nginx.conf` (Docker). **Hai nơi phải giữ khớp.**
- Phiên ở máy chủ: `server/src/app.mjs` (`/api/auth/*`), xem [kiến trúc](../../architecture.md#phiên-và-phân-quyền).

## Quan hệ với đơn vị khác

Mọi feature khác hiện trong khung của cổng tương ứng. Lớp đang chọn của giáo viên (header `x-lop-id`) do [Quản lý lớp](../quan-ly-lop/README.md) cung cấp danh sách.

## Giới hạn hiện tại

- Cookie phiên dùng chung cả tên miền: một trình duyệt chỉ đăng nhập được một tài khoản ở một thời điểm.
- Muốn đưa cổng giáo viên sang tên miền riêng: chép khối `location ~ ^/(giaovien|quantri)` trong `nginx.conf` sang server block mới.
- Tìm kiếm trên thanh đầu cổng giáo viên đang tắt.
- Chưa thử trên máy iOS/Android thật, chỉ thử bằng giả lập 375px.
