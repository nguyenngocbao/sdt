# Module API

Máy chủ Node thuần (`node:http`, không framework) trong `server/src/`, một tiến trình: định tuyến, phiên, phân quyền và toàn bộ luật nghiệp vụ. Chỉ phụ thuộc gói `pg`.

## Tổ chức mã

| File | Làm gì |
|---|---|
| `app.mjs` | Điểm vào: tạo pool CSDL, tạo tài khoản mẫu khi bật, định tuyến mọi route, phiên, nhật ký kiểm toán |
| `lop.mjs` | Route `/api/lop`, `/api/hoc-sinh`, `/api/giao-vien`; quyền theo lớp; chọn lớp đang dạy từ header |
| `nv-man.mjs` | Nội dung 12 nhiệm vụ: màn, khối, câu tự kiểm, câu gợi ý, thử thách NV10, rubric NV09 |
| `nv.mjs` | Làm bài: mở/khoá, nháp, mốc, nộp, duyệt, gợi ý, tiến độ em và lớp |
| `lop-nv.mjs` | Phần có người khác: góp ý bạn, công bố NV03 |
| `mo-bai.mjs` | Giáo viên mở/đóng từng nhiệm vụ cho lớp |
| `viec-can-lam.mjs`, `lop-gv.mjs` | Chỉ đọc cho cổng giáo viên: việc cần làm của một lớp; trang chủ mọi lớp, danh sách em theo bài, bảng học sinh |
| `khao-sat.mjs` | Câu hỏi và chấm khảo sát |
| `chi-bao.mjs`, `danh-gia.mjs` | 12 chỉ báo ↔ nhiệm vụ; chấm và trạng thái chỉ báo |
| `tong-quan.mjs` | Dữ liệu "Kết quả của em" |
| `nhiem-vu.mjs`, `lo-trinh.mjs` | Danh mục bài luyện; sinh, xác nhận, nộp lộ trình |
| `luat-chot.mjs`, `chot.mjs`, `chang.mjs` | Luật chốt và điểm; màn chốt; chặng và bài nào mở cho ai |
| `xuat.mjs` | Xuất CSV |

File chứa luật và hằng số phiên bản: [module luật](../luat/README.md). Bảng route: [api.md](api.md).

## Cách viết một route

- Route khai báo thẳng trong `app.mjs` theo nhóm đường dẫn; mỗi nhóm kiểm phiên và vai trò một lần ở đầu (`/api/gv/*` chỉ GV và QT; nhóm học sinh chỉ HS có `hoc_sinh_id`).
- Hàm nghiệp vụ trả `{ code, data }`; `app.mjs` chỉ chuyển thành JSON. Lỗi chưa bắt trả 500 với câu chung, chi tiết ghi log máy chủ.
- Ghi nhiều dòng thì dùng `pool.connect()` + `BEGIN/COMMIT`, rollback khi lỗi.
- Thao tác quan trọng của giáo viên, quản trị gọi `audit(user, HANH_DONG, doi_tuong, chi_tiet)` sau khi thành công.
- Không nhận từ trình duyệt những giá trị máy chủ tự tính được (gợi ý, trạng thái, bối cảnh, điểm).
- Học sinh chỉ được thấy dữ liệu của nhiệm vụ em thấy được: lọc ở máy chủ (`tienDoChoEm`, `danhMucChoEm`, `nvHienChoEm`), không dựa vào việc ẩn trên giao diện.

## Phiên và phân quyền

- Đăng nhập tạo cookie `sdt_session` (HttpOnly, `SameSite=Lax`, 12 giờ, `Secure` khi `COOKIE_SECURE=true`) chứa token ký HMAC-SHA256 bằng `SESSION_SECRET`. Cookie dùng chung cả tên miền.
- Mật khẩu băm `scrypt`. Mỗi yêu cầu đọc lại người dùng từ CSDL; tài khoản bị khoá mất phiên ngay.
- Vai trò `HOC_SINH`, `GIAO_VIEN`, `QUAN_TRI`. Đăng nhập kèm `vai_tro` khác vai trò tài khoản thì 403.
- Giáo viên dạy nhiều lớp: lớp làm việc lấy từ header `x-lop-id`, chỉ nhận lớp được gán; mọi truy vấn lớp dùng `user.lop_id` đã chọn. Quyền xem một học sinh: `canAccessHs` (cùng lớp được gán, hoặc quản trị).
- Nhật ký `nhat_ky_kiem_toan` ghi các thao tác quan trọng, ví dụ đăng nhập/xuất, duyệt bài, công bố NV03, chấm chỉ báo, sinh và xác nhận lộ trình, chốt, mở chặng, sửa lớp/học sinh, tạo tài khoản, xuất CSV. Danh sách đầy đủ: tìm `audit(` trong `server/src/`.

## Chạy và kiểm thử

Biến môi trường: `DATABASE_URL`, `SESSION_SECRET`, `COOKIE_SECURE`, `TAO_TAI_KHOAN_MAU`, `PORT`, `HOST` (xem [vận hành](../../operations.md#biến-môi-trường)). Test API: `npm run test:db`, khung dùng chung `server/test/khung.mjs` ([phát triển](../../development.md#kiểm-tra)).
