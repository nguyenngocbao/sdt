# Bảng route API

Mọi route nằm trong `server/src/app.mjs` (route lớp học trong `server/src/lop.mjs`, hàm `dinhTuyenLop`). Dữ liệu vào/ra là JSON; lỗi trả `{ message, ma? }`. Phiên và phân quyền: [module API](README.md#phiên-và-phân-quyền).

Vai trò: **HS** học sinh, **GV** giáo viên, **QT** quản trị, **—** không cần đăng nhập.

[ks]: ../../features/hoc-sinh/khao-sat/README.md
[bh]: ../../features/hoc-sinh/bai-hoc/README.md
[gy]: ../../features/hoc-sinh/bai-hoc/goi-y.md
[eod]: ../../features/hoc-sinh/ket-qua-cua-em/README.md
[tdl]: ../../features/giao-vien/hoc-sinh/README.md
[hn]: ../../features/giao-vien/tong-quan-lop/README.md
[tc]: ../../features/giao-vien/trang-chu/README.md
[ltb]: ../../features/giao-vien/bai-hoc/README.md
[db]: ../../features/giao-vien/duyet-bai/README.md
[ch]: ../../features/giao-vien/cham/README.md
[cc]: ../../features/giao-vien/chot-chang/README.md
[lh]: ../../features/giao-vien/lop-hoc/README.md
[qt]: ../../features/quan-tri/README.md
[dn]: ../../features/chung/dang-nhap/README.md

## Phiên

| Phương thức | Đường dẫn | Ai | Việc | Chức năng |
|---|---|---|---|---|
| GET | `/health` | — | Kiểm tra sống | |
| POST | `/api/auth/login` | — | `{ email, mat_khau, vai_tro }` → đặt cookie, trả `user` | [Đăng nhập][dn] |
| POST | `/api/auth/logout` | — | Xoá cookie | [Đăng nhập][dn] |
| GET | `/api/auth/me` | đã đăng nhập | Người dùng hiện tại và các lớp được gán | [Đăng nhập][dn] |

## Học sinh

| Phương thức | Đường dẫn | Ai | Việc | Chức năng |
|---|---|---|---|---|
| GET | `/api/khao-sat` | HS, GV, QT | 5 câu kèm 4 đáp án mỗi câu (không có điểm); HS kèm bản đã làm | [Khảo sát][ks] |
| POST | `/api/khao-sat` | HS | `{ tra_loi: { q12: 0–3, … } }` (chỉ số đáp án) | [Khảo sát][ks] |
| GET | `/api/nv/danh-muc` | HS, GV, QT | Danh mục NV (HS: chỉ NV em thấy; GV, QT: đủ 13), hợp phần, ngưỡng gợi ý | [Bài học][bh] |
| GET | `/api/nv/cua-toi` | HS | Tiến độ các NV em thấy, khảo sát, mức hỗ trợ (không có danh sách chặng) | [Bài học][bh] |
| GET | `/api/nv/:ma` | HS | Chi tiết một NV cho em: màn, nháp, mốc, bài nộp, gợi ý, góp ý | [Bài học][bh] |
| POST | `/api/nv/:ma/bat-dau` | HS | Ghi sự kiện bắt đầu | [Bài học][bh] |
| PUT | `/api/nv/:ma/nhap` | HS | Lưu nháp `{ man, du_lieu, anh }` | [Bài học][bh] |
| POST | `/api/nv/:ma/moc` | HS | Giữ bản đầu của màn khoá | [Bài học][bh] |
| POST | `/api/nv/:ma/nop` | HS | Nộp bài `{ du_lieu, anh, ma_gui }`; bài cần duyệt đang chờ hoặc đã duyệt thì 409 | [Bài học][bh] |
| POST | `/api/nv/:ma/goi-y` | HS | Xin gợi ý | [Gợi ý][gy] |
| GET | `/api/nv/:ma/gop-y` | HS | Sản phẩm ẩn tên của một bạn để góp ý | [Bài học][bh] |
| POST | `/api/nv/:ma/gop-y` | HS | Gửi góp ý cho bạn | [Bài học][bh] |
| GET | `/api/tong-quan/cua-toi` | HS | Radar, hỗ trợ, nhắc, điểm chặng đã chốt | [Kết quả của em][eod] |
| GET | `/api/ho-so/cua-toi` | HS | Trạng thái 12 chỉ báo | [Kết quả của em][eod] |
| GET | `/api/lo-trinh/cua-toi` | HS | Lộ trình đã xác nhận | [Kết quả của em][eod] |
| POST | `/api/lo-trinh/bai-lam` | HS | `{ nhiem_vu_id, noi_dung, ma_gui }` | [Kết quả của em][eod] |

`:ma` là `NV01`–`NV12`, `NV11A`, `NV11B`. Nhiệm vụ em chưa thấy được (chưa mở cho lớp, chặng chưa mở, bài trước chưa duyệt) trả `404` ở mọi đường `/api/nv/:ma…`; `danh-muc`, `cua-toi`, `tong-quan` chỉ chứa nhiệm vụ em thấy. Mã lỗi riêng: `412 CAN_KHAO_SAT`, `403 LOP_DOI_CHUNG`, `409 CHUA_THU`, `409 CHUA_DEN_LUC`.

## Giáo viên (`/api/gv/*`: GV, QT)

| Phương thức | Đường dẫn | Việc | Chức năng |
|---|---|---|---|
| GET | `/api/gv/trang-chu` | Các lớp được thấy (sĩ số, bài đang học, số bài mở, số việc) và việc cần làm của mọi lớp theo mức gấp; không phụ thuộc lớp đang chọn | [Trang chủ][tc] |
| GET | `/api/gv/bai/:ma` | Một bài của lớp đang chọn: thông tin bài, chỉ báo của bài, từng em (trạng thái, mục đã chấm, `can_co`: DUYET/CHAM, mã bài nộp chờ duyệt) | [Bài học][ltb] |
| GET | `/api/gv/hoc-sinh-lop` | Bảng học sinh: số bài đã làm, điểm từng phần, bài chờ duyệt, chỉ báo chờ chấm | [Học sinh][tdl] |
| GET | `/api/gv/viec-can-lam` | Việc cần làm ở lớp đang chọn: `cho_duyet`, `cho_cham`, `bai_mo`, `chot` (đã chốt / tới lúc), `chang_da_mo`; không kèm nội dung bài | [Tổng quan lớp][hn] |
| GET | `/api/gv/mo-bai` | Từng NV đang mở hay không, chặng của NV, số em thấy được, số em đã nộp, bài nên mở tiếp; từng chặng (`mo_ca_lop`, `so_em_mo`) và tóm tắt chốt | [Bài học][ltb] |
| POST | `/api/gv/mo-bai` | `{ ma_nv, mo: true\|false }` mở hoặc đóng một bài cho lớp đang chọn | [Bài học][ltb] |
| GET | `/api/gv/nv/tien-do` | Tiến độ cả lớp theo NV (kèm NV nào đang mở) | [Học sinh][tdl] |
| GET | `/api/gv/nv/hoc-sinh/:ma` | Chi tiết một em kèm tổng quan | [Học sinh][tdl] |
| GET | `/api/gv/nv/hang-cho` | Bài chờ duyệt | [Duyệt bài][db] |
| POST | `/api/gv/nv/:id/duyet` | `{ quyet_dinh: DA_DUYET \| CAN_SUA, nhan_xet }` | [Duyệt bài][db] |
| GET | `/api/gv/cong-bo` | Dự đoán NV03 của lớp để chọn chiếu | [Bài học][ltb] |
| POST | `/api/gv/cong-bo` | Công bố phần chốt NV03 | [Bài học][ltb] |
| GET | `/api/gv/cham/:ma` | Dữ liệu chấm một em, kèm điểm theo chặng | [Chấm][ch] |
| POST | `/api/gv/danh-gia` | `{ bai_id, chi_bao, muc, li_do, rubric_ban }` | [Chấm][ch] |
| GET | `/api/gv/lo-trinh/:ma` | Lộ trình đã xác nhận và bản nháp | [Chấm][ch] |
| POST | `/api/gv/lo-trinh/:ma` | Sinh bản nháp | [Chấm][ch] |
| POST | `/api/gv/lo-trinh/:id/xac-nhan` | `{ bo: [nhiem_vu_id] }` | [Chấm][ch] |
| GET | `/api/gv/chot?chot=NHANH\|C1\|C2\|C3\|CUOI` | Cả lớp ở một chốt | [Chốt chặng][cc] |
| POST | `/api/gv/chot` | `{ chot, quyet_dinh: [{ ma_hs, nhanh, li_do? }] }` | [Chốt chặng][cc] |
| POST | `/api/gv/chot/mo-chang` | `{ chang: 2–4 }` mở cho cả lớp | [Chốt chặng][cc] |
| POST | `/api/gv/chot/nhan-gia-thuyet` | `{ ma_hs, loai }` | [Chốt chặng][cc] |
| POST | `/api/gv/nhom` | `{ ma_hs, nhom }` | [Lớp học][lh] |
| GET | `/api/gv/xuat?bang=…&lop=…` | CSV | [Lớp học][lh] |

## Lớp và tài khoản

| Phương thức | Đường dẫn | Ai | Việc | Chức năng |
|---|---|---|---|---|
| GET | `/api/lop` | GV, QT | Các lớp của tôi (QT: mọi lớp) | [Lớp học][lh] |
| POST | `/api/lop` | GV, QT | `{ ten, nam_hoc, truong?, che_do?, id? }` | [Lớp học][lh] |
| PATCH | `/api/lop/:id` | GV phụ trách, QT | `{ ten?, nam_hoc?, truong?, che_do? }` | [Lớp học][lh] |
| GET | `/api/lop/:id/hoc-sinh` | GV phụ trách, QT | Danh sách học sinh | [Lớp học][lh] |
| POST | `/api/lop/:id/hoc-sinh` | GV phụ trách, QT | `{ danh_sach: [{ ho_ten, email?, mat_khau? }] }`; mã `HS<số>` tự sinh | [Lớp học][lh] |
| PATCH | `/api/hoc-sinh/:ma` | GV phụ trách, QT | `{ ho_ten?, lop_id?, dang_hoat_dong?, dat_lai_mat_khau?, mat_khau? }` | [Lớp học][lh] |
| GET | `/api/giao-vien` | QT | Giáo viên và lớp được gán | [Quản trị][qt] |
| PUT | `/api/lop/:id/giao-vien` | QT | `{ giao_vien_ids: [] }` | [Quản trị][qt] |
| GET | `/api/admin/nguoi-dung` | QT | Mọi tài khoản | [Quản trị][qt] |
| POST | `/api/admin/nguoi-dung` | QT | `{ id, email, ho_ten, vai_tro, mat_khau, lop_id?, hoc_sinh_id? }` | [Quản trị][qt] |
