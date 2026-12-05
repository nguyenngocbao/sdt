# API

Mọi route nằm trong `server/src/app.mjs` (route lớp học trong `server/src/lop.mjs`, hàm `dinhTuyenLop`). Dữ liệu vào/ra là JSON; lỗi trả `{ message, ma? }`. Phiên là cookie `sdt_session`, xem [kiến trúc](../architecture.md#phiên-và-phân-quyền). Với giáo viên, lớp làm việc lấy từ header `x-lop-id`.

Vai trò: **HS** học sinh, **GV** giáo viên, **QT** quản trị, **—** không cần đăng nhập.

## Phiên

| Phương thức | Đường dẫn | Ai | Việc |
|---|---|---|---|
| GET | `/health` | — | Kiểm tra sống |
| POST | `/api/auth/login` | — | `{ email, mat_khau, vai_tro }` → đặt cookie, trả `user` |
| POST | `/api/auth/logout` | — | Xoá cookie |
| GET | `/api/auth/me` | đã đăng nhập | Người dùng hiện tại và các lớp được gán |

## Học sinh

| Phương thức | Đường dẫn | Ai | Việc | Feature |
|---|---|---|---|---|
| GET | `/api/khao-sat` | HS, GV, QT | Câu hỏi, thang; HS kèm bản đã làm | [Khảo sát](../features/khao-sat/README.md) |
| POST | `/api/khao-sat` | HS | `{ tra_loi: { q1: 1–7, … } }` | Khảo sát |
| GET | `/api/nv/danh-muc` | HS, GV, QT | Danh mục 12 NV, hợp phần, ngưỡng gợi ý | [Nhiệm vụ](../features/nhiem-vu/README.md) |
| GET | `/api/nv/cua-toi` | HS | Tiến độ: trạng thái từng NV, chặng, khảo sát, mức hỗ trợ | Nhiệm vụ |
| GET | `/api/nv/:ma` | HS | Chi tiết một NV cho em: màn, nháp, mốc, bài nộp, gợi ý, góp ý | Nhiệm vụ |
| POST | `/api/nv/:ma/bat-dau` | HS | Ghi sự kiện bắt đầu | Nhiệm vụ |
| PUT | `/api/nv/:ma/nhap` | HS | Lưu nháp `{ man, du_lieu, anh }` | Nhiệm vụ |
| POST | `/api/nv/:ma/moc` | HS | Giữ bản đầu của màn khoá | Nhiệm vụ |
| POST | `/api/nv/:ma/nop` | HS | Nộp bài `{ du_lieu, anh, ma_gui }`; bài cần duyệt đang chờ hoặc đã duyệt thì 409 | Nhiệm vụ |
| POST | `/api/nv/:ma/goi-y` | HS | Xin gợi ý | [Gợi ý](../features/nhiem-vu/goi-y.md) |
| GET | `/api/nv/:ma/gop-y` | HS | Sản phẩm ẩn tên của một bạn để góp ý | Nhiệm vụ |
| POST | `/api/nv/:ma/gop-y` | HS | Gửi góp ý cho bạn | Nhiệm vụ |
| GET | `/api/tong-quan/cua-toi` | HS | "Em ở đâu": radar, hỗ trợ, nhắc, điểm chặng đã chốt | [Đánh giá](../features/danh-gia/README.md) |
| GET | `/api/ho-so/cua-toi` | HS | Trạng thái 12 chỉ báo | Đánh giá |
| GET | `/api/lo-trinh/cua-toi` | HS | Lộ trình đã xác nhận | [Lộ trình](../features/lo-trinh/README.md) |
| POST | `/api/lo-trinh/bai-lam` | HS | `{ nhiem_vu_id, noi_dung, ma_gui }` | Lộ trình |

`:ma` là `NV01`–`NV12`, `NV11A`, `NV11B`. Mã lỗi riêng: `412 CAN_KHAO_SAT`, `423 CHUA_MO_CHANG`, `403 LOP_DOI_CHUNG`, `409 CHUA_THU`, `409 CHUA_DEN_LUC`.

## Giáo viên (`/api/gv/*`: GV, QT)

| Phương thức | Đường dẫn | Việc | Feature |
|---|---|---|---|
| GET | `/api/gv/nv/tien-do` | Tiến độ cả lớp theo NV | Nhiệm vụ |
| GET | `/api/gv/nv/hang-cho` | Bài chờ duyệt | Nhiệm vụ |
| POST | `/api/gv/nv/:id/duyet` | `{ quyet_dinh: DA_DUYET \| CAN_SUA, nhan_xet }` | Nhiệm vụ |
| GET | `/api/gv/nv/hoc-sinh/:ma` | Chi tiết một em kèm tổng quan | Nhiệm vụ |
| GET | `/api/gv/cong-bo` | Dự đoán NV03 của lớp để chọn chiếu | Nhiệm vụ |
| POST | `/api/gv/cong-bo` | Công bố phần chốt NV03 | Nhiệm vụ |
| POST | `/api/gv/nhom` | `{ ma_hs, nhom }` | [Quản lý lớp](../features/quan-ly-lop/README.md) |
| GET | `/api/gv/cham/:ma` | Dữ liệu chấm một em, kèm điểm theo chặng | Đánh giá |
| POST | `/api/gv/danh-gia` | `{ bai_id, chi_bao, muc, li_do, rubric_ban }` | Đánh giá |
| GET | `/api/gv/lo-trinh/:ma` | Lộ trình đã xác nhận và bản nháp | Lộ trình |
| POST | `/api/gv/lo-trinh/:ma` | Sinh bản nháp | Lộ trình |
| POST | `/api/gv/lo-trinh/:id/xac-nhan` | `{ bo: [nhiem_vu_id] }` | Lộ trình |
| GET | `/api/gv/chot?chot=NHANH\|C1\|C2\|C3\|CUOI` | Cả lớp ở một chốt | [Chốt chặng](../features/chot-chang/README.md) |
| POST | `/api/gv/chot` | `{ chot, quyet_dinh: [{ ma_hs, nhanh, li_do? }] }` | Chốt chặng |
| POST | `/api/gv/chot/mo-chang` | `{ chang: 2–4 }` mở cho cả lớp | Chốt chặng |
| POST | `/api/gv/chot/nhan-gia-thuyet` | `{ ma_hs, loai }` | Chốt chặng |
| GET | `/api/gv/xuat?bang=…&lop=…` | CSV | [Xuất nghiên cứu](../features/xuat-nghien-cuu/README.md) |

## Lớp và tài khoản

| Phương thức | Đường dẫn | Ai | Việc |
|---|---|---|---|
| GET | `/api/lop` | GV, QT | Các lớp của tôi (QT: mọi lớp) |
| POST | `/api/lop` | GV, QT | `{ ten, nam_hoc, id? }` |
| PATCH | `/api/lop/:id` | GV phụ trách, QT | `{ ten?, nam_hoc?, che_do? }` |
| GET | `/api/lop/:id/hoc-sinh` | GV phụ trách, QT | Danh sách học sinh |
| POST | `/api/lop/:id/hoc-sinh` | GV phụ trách, QT | `{ danh_sach: [{ ho_ten, email?, mat_khau? }] }`; mã `HS<số>` tự sinh |
| PATCH | `/api/hoc-sinh/:ma` | GV phụ trách, QT | `{ ho_ten?, lop_id?, dang_hoat_dong?, dat_lai_mat_khau?, mat_khau? }` |
| GET | `/api/giao-vien` | QT | Giáo viên và lớp được gán |
| PUT | `/api/lop/:id/giao-vien` | QT | `{ giao_vien_ids: [] }` |
| GET | `/api/admin/nguoi-dung` | QT | Mọi tài khoản |
| POST | `/api/admin/nguoi-dung` | QT | Tạo tài khoản `{ id, email, ho_ten, vai_tro, mat_khau, lop_id?, hoc_sinh_id? }` |
