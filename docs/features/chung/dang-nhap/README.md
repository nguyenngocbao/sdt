# Đăng nhập và hai cổng

Học sinh và giáo viên dùng hai cổng riêng, đăng nhập bằng email và mật khẩu; mỗi màn có đường dẫn riêng.

## Mục đích

Học sinh chỉ thấy phần của học sinh, dùng tốt trên điện thoại; giáo viên có giao diện làm việc trên máy tính. Lý do tách cổng: [ADR 0001](../../../decisions/0001-hai-cong-doc-lap.md).

## Khái niệm chính

| Cổng | Đường dẫn | Màn |
|---|---|---|
| Học sinh | `/` → `/bai-hoc`, `/tong-quan`, `/huong-dan` | [Bài học](../../hoc-sinh/bai-hoc/README.md), [Em ở đâu](../../hoc-sinh/em-o-dau/README.md), [Hướng dẫn](../huong-dan/README.md) |
| Giáo viên | `/giaovien` → `/giaovien/tien-do`, `duyet-bai`, `cham`, `chot-chang`, `lop-hoc`, `huong-dan` | [Tiến độ lớp](../../giao-vien/tien-do-lop/README.md), [Duyệt bài](../../giao-vien/duyet-bai/README.md), [Chấm](../../giao-vien/cham/README.md), [Chốt chặng](../../giao-vien/chot-chang/README.md), [Lớp học](../../giao-vien/lop-hoc/README.md), Hướng dẫn |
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

- Dưới 768px: thanh đầu gọn (thương hiệu SDT2.0, nút giới thiệu, tài khoản) và thanh tab ở đáy (Bài học · Em ở đâu · Hướng dẫn). Từ 768px: tab lên thanh đầu, vùng nội dung rộng tối đa 1152px; màn làm nhiệm vụ giới hạn 896px. Tên chủ đề và lớp hiển thị thêm từ 1280px.
- Chạm lại tab đang mở thì màn về trạng thái đầu (đang làm nhiệm vụ thì về danh sách).
- Nút đi tiếp, thanh gửi, hộp hỏi gợi ý luôn nằm trên thanh tab, không bị che. Bảng tài khoản và hộp giới thiệu mở từ đáy màn hình.
- Trang đăng nhập: nền sáng, thương hiệu SDT2.0 và nội dung riêng theo vai trò; desktop có ảnh chủ đề cạnh form, mobile gom một cột và ẩn ảnh lớn để ưu tiên form.

## Vị trí

Code: [module web](../../../modules/web/README.md) (entry cổng, khung, store), [module API](../../../modules/api/README.md#phiên-và-phân-quyền) (phiên, phân quyền).

## Giới hạn hiện tại

- Cookie phiên chung cả tên miền: một trình duyệt chỉ đăng nhập được một tài khoản cùng lúc.
- Chưa có quên mật khẩu hay tự đổi mật khẩu; giáo viên đặt lại mật khẩu cho học sinh ở [Lớp học](../../giao-vien/lop-hoc/README.md).
- Cổng giáo viên/quản trị dùng thanh bên trắng, mục đang chọn xanh lá; có thể thu gọn trên desktop hoặc mở menu trên điện thoại. Thanh đầu giữ bộ chọn lớp, giới thiệu và tài khoản; không có tìm kiếm toàn hệ thống hay thông báo đẩy.
- Chưa thử trên máy iOS/Android thật.

Lịch sử thay đổi: [changelog/](changelog/).
