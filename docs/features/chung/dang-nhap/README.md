# Đăng nhập và hai cổng

Học sinh và giáo viên dùng hai cổng riêng, đăng nhập bằng email và mật khẩu; mỗi màn có đường dẫn riêng.

## Mục đích

Học sinh chỉ thấy phần của học sinh, dùng tốt trên điện thoại; giáo viên có giao diện làm việc trên máy tính. Lý do tách cổng: [ADR 0001](../../../decisions/0001-hai-cong-doc-lap.md).

## Khái niệm chính

| Cổng | Đường dẫn | Màn |
|---|---|---|
| Học sinh | `/` → `/bai-hoc`, `/ket-qua`, `/huong-dan` | [Bài học](../../hoc-sinh/bai-hoc/README.md), [Kết quả của em](../../hoc-sinh/ket-qua-cua-em/README.md), [Hướng dẫn](../huong-dan/README.md) |
| Giáo viên | `/giaovien` → `/giaovien/trang-chu`; trong một lớp `/giaovien/lop`, `lop/bai-hoc`, `lop/hoc-sinh`, `lop/cai-dat`; `huong-dan` (đường dẫn cũ của G18, G19 chuyển sang màn mới) | [các màn giáo viên](../../giao-vien/README.md) |
| Quản trị | `/quantri/…` | như giáo viên, thêm quyền [quản trị](../../quan-tri/README.md) |

Học sinh là cổng mặc định ở gốc tên miền. Không có trang chọn cổng; trang đăng nhập không có liên kết sang cổng khác.

## Cách hoạt động

- Mở một cổng khi chưa đăng nhập thì thấy form đăng nhập của cổng đó. Tài khoản sai vai trò so với cổng bị từ chối.
- Đã đăng nhập bằng tài khoản vai trò khác (ví dụ giáo viên mở `/`): thấy thông báo "Trang này dành cho …" kèm nút sang đúng cổng hoặc đăng xuất.
- Mở thẳng một đường dẫn màn thì vào đúng màn; Back/Forward của trình duyệt chuyển màn; đường dẫn lạ về màn đầu của cổng.
- Đường dẫn cũ chuyển hướng: `/hoc-sinh…`, `/dang-nhap/hoc-sinh` → `/`; `/giao-vien…`, `/dang-nhap/giao-vien` → `/giaovien`; `/quan-tri…`, `/dang-nhap/quan-tri` → `/quantri`.
- Phiên kéo dài 12 giờ. Đăng xuất đưa về trang đầu của cổng đang mở. Tài khoản bị khoá mất phiên ngay.
- Giáo viên dạy nhiều lớp chọn lớp đang làm việc ở thanh đầu; mọi màn giáo viên hiện dữ liệu của lớp đó.

### Giao diện cổng học sinh trên điện thoại

- Theo bản thiết kế FE đã duyệt (G21): dưới 768px thanh đầu 56px (logo, tài khoản) và thanh tab ở đáy 64px (Bài học · Kết quả · Hướng dẫn); khảo sát ẩn thanh tab, làm bài ẩn cả thanh đầu. Từ 768px: thanh đầu 64px có 3 tab ở giữa, một cột nội dung rộng tối đa 760px. Tên chủ đề và lớp hiển thị thêm từ 1280px.
- Chạm lại tab đang mở thì màn về trạng thái đầu (đang làm nhiệm vụ thì về danh sách).
- Thanh nút (làm bài, khảo sát) dính sát đáy màn hình, ô nhập luôn nằm trên nó. Bảng tài khoản và hộp giới thiệu mở từ đáy màn hình.
- Trang đăng nhập: nền sáng, logo cỏ bốn lá kèm chữ "Student Digital Twin" và nội dung riêng theo vai trò; desktop có ảnh chủ đề cạnh form, mobile gom một cột và ẩn ảnh lớn để ưu tiên form.

## Vị trí

Code: [module web](../../../modules/web/README.md) (entry cổng, khung, store), [module API](../../../modules/api/README.md#phiên-và-phân-quyền) (phiên, phân quyền).

## Giới hạn hiện tại

- Cookie phiên chung cả tên miền: một trình duyệt chỉ đăng nhập được một tài khoản cùng lúc.
- Chưa có quên mật khẩu hay tự đổi mật khẩu; giáo viên đặt lại mật khẩu cho học sinh ở [Lớp học](../../giao-vien/lop-hoc/README.md).
- Cổng giáo viên/quản trị dùng thanh bên trắng, mục đang chọn xanh lá; có thể thu gọn trên desktop hoặc mở menu trên điện thoại. Thanh đầu giữ bộ chọn lớp, giới thiệu và tài khoản; không có tìm kiếm toàn hệ thống hay thông báo đẩy.
- Chưa thử trên máy iOS/Android thật.

Lịch sử thay đổi: [changelog/](changelog/).
- Logo (G34): `src/components/ui/Logo.tsx`, hình cỏ bốn lá (bốn lá ứng với bốn hợp phần A, B, C, D) kèm chữ "Student Digital Twin" cỡ nhỏ, không ghi "2.0". Dùng chung cho màn đăng nhập, thanh trên trang giáo viên (điện thoại chỉ hiện hình) và trang học sinh. Favicon ở `public/favicon.svg`.
