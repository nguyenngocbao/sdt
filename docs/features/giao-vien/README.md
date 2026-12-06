# Giáo viên

Cổng giáo viên (`/giaovien`) dành cho giáo viên theo dõi, duyệt, chấm và quyết định hướng đi cho từng em; dùng chủ yếu trên máy tính, làm được trên điện thoại.

## Luồng (G20)

Đăng nhập → **Trang chủ** (các lớp cô quản lý và việc cần làm của mọi lớp) → **Vào lớp** → menu riêng của lớp đó, 4 mục. Hai tầng menu không trộn nhau: ngoài lớp chỉ có Trang chủ và Hướng dẫn; trong lớp, đầu trang có "← Tất cả lớp" và tên lớp (đổi nhanh sang lớp khác).

| Tầng | Mục | Đường dẫn | Chức năng | Làm gì |
|---|---|---|---|---|
| Ngoài lớp | Trang chủ (mặc định) | `/giaovien/trang-chu` | [Trang chủ](trang-chu/README.md) | Thẻ các lớp, việc cần làm của mọi lớp (gấp nhất lên trước), tạo lớp |
| Trong lớp | Tổng quan | `/giaovien/lop` | [Tổng quan lớp](tong-quan-lop/README.md) | Lớp đang ở phần nào, một việc tiếp theo, số việc chờ, bài đang mở |
| Trong lớp | Bài học | `/giaovien/lop/bai-hoc` | [Bài học](bai-hoc/README.md) | Nơi duy nhất để mở bài, [duyệt](duyet-bai/README.md), [chấm](cham/README.md) và xem [kết quả từng phần](chot-chang/README.md) |
| Trong lớp | Học sinh | `/giaovien/lop/hoc-sinh` | [Học sinh](hoc-sinh/README.md) | Bảng cả lớp (đã làm, điểm từng phần, cô cần làm gì), hồ sơ em, bài luyện thêm |
| Trong lớp | Cài đặt lớp | `/giaovien/lop/cai-dat` | [Lớp học](lop-hoc/README.md) | Thông tin lớp, tài khoản học sinh; Nâng cao: chế độ lớp, xuất dữ liệu |
| Ngoài lớp | Hướng dẫn | `/giaovien/huong-dan` | [Hướng dẫn](../chung/huong-dan/README.md) | Các bước dùng hệ thống |

Giao diện theo **bản thiết kế FE đã duyệt** (8 màn, đúng kích thước 1280px và 390px, kèm bảng thông số); thông số nằm ở `src/styles/giao-vien.css`. Đổi giao diện thì sửa và duyệt bản thiết kế trước.

Quy ước giao diện chung của cổng giáo viên:

- **Mỗi thao tác một nơi**: mở bài, duyệt, chấm, chốt chỉ làm ở Bài học; Trang chủ, Tổng quan và Học sinh chỉ dẫn tới đó.
- **Lời thường**: "Phần" thay cho chặng, "Kết quả Phần k" thay cho chốt, "Bài 05" thay cho NV05, chấm theo tên mục thay cho mã chỉ báo. Mã NV và mã chỉ báo chỉ hiện khi bật chế độ nghiên cứu.
- **Một việc nổi bật**: mỗi màn tối đa một nút chính; việc gấp luôn lên đầu danh sách.
- Đường dẫn cũ (`tien-do`, `duyet-bai`, `cham`, `chot-chang`, `lop-hoc`, `hom-nay`, `lo-trinh`, `can-xu-ly`, `cai-dat-lop`, `lop-cua-toi`, `hoc-sinh`) vẫn mở đúng màn mới.

Quản trị dùng cùng cổng và luồng này, Trang chủ hiện mọi lớp, thêm quyền [quản trị](../quan-tri/README.md). Nguyên tắc chung: hệ thống gợi ý, giáo viên quyết định ([ADR 0004](../../decisions/0004-he-thong-goi-y-giao-vien-quyet-dinh.md)).
