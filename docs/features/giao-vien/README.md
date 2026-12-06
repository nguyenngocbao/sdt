# Giáo viên

Cổng giáo viên (`/giaovien`) dành cho giáo viên theo dõi, duyệt, chấm và quyết định hướng đi cho từng em; dùng chủ yếu trên máy tính.

Menu chia hai nhóm (G19). Nhóm trên mang tên **lớp đang chọn** (đổi ở thanh đầu hoặc ở Lớp của tôi); mọi màn trong nhóm hiện dữ liệu của lớp đó, số cạnh mục là việc còn lại. Nhóm **Chung** gồm Lớp của tôi và Hướng dẫn.

| Nhóm | Mục menu | Màn | Chức năng | Làm gì |
|---|---|---|---|---|
| Lớp | Hôm nay | `/giaovien/hom-nay` (mặc định) | [Hôm nay](hom-nay/README.md) | Việc cần làm: chờ duyệt, chờ chấm, chốt tới lúc, bài nên mở |
| Lớp | Lộ trình bài | `/giaovien/lo-trinh` | [Lộ trình bài](lo-trinh-bai/README.md) | Timeline chặng → bài → chốt: mở/đóng bài, công bố NV03, mở chặng |
| | (từ mốc chốt) | `/giaovien/chot-chang?chot=…` | [Chốt chặng](chot-chang/README.md) | Điểm chặng, chọn nhánh cho từng em |
| Lớp | Học sinh | `/giaovien/hoc-sinh` | [Học sinh](tien-do-lop/README.md) | Bảng em × nhiệm vụ; hồ sơ em: tổng quan, bài nộp, [chấm chỉ báo](cham/README.md), lộ trình cá nhân |
| Lớp | Cần xử lý | `/giaovien/can-xu-ly` | [Duyệt bài](duyet-bai/README.md), [Chấm](cham/README.md) | Hàng chờ duyệt NV06, NV07, NV10, NV11A; hàng chờ chấm chỉ báo |
| Lớp | Cài đặt lớp | `/giaovien/cai-dat-lop` | [Lớp học](lop-hoc/README.md) | Thông tin, chế độ thực nghiệm/đối chứng, học sinh, xuất CSV |
| Chung | Lớp của tôi | `/giaovien/lop-cua-toi` | [Lớp học](lop-hoc/README.md) | Danh sách lớp, chọn lớp làm việc, tạo lớp |
| Chung | Hướng dẫn | `/giaovien/huong-dan` | [Hướng dẫn](../chung/huong-dan/README.md) | Các bước dùng hệ thống |

Đường dẫn cũ vẫn mở đúng nơi mới: `/giaovien/tien-do` → Học sinh, `duyet-bai` → Cần xử lý, `cham` → Cần xử lý (tab Chờ chấm), `lop-hoc` → Cài đặt lớp.

Quản trị dùng cùng cổng và các màn trên, thêm quyền [quản trị](../quan-tri/README.md). Nguyên tắc chung: hệ thống gợi ý, giáo viên quyết định ([ADR 0004](../../decisions/0004-he-thong-goi-y-giao-vien-quyet-dinh.md)).
