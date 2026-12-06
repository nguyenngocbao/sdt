# G20 — Học sinh: bảng điểm theo phần và hồ sơ em, bỏ chấm ở đây

- Ngày: 2026-12-06 · Nhánh: `sdt2/g19-sap-xep-man-giao-vien` (ticket `g20-luong-giao-vien-theo-lop`) · PR: https://github.com/nguyenngocbao/sdt/pull/7

## Thay đổi

- Màn "Học sinh" (`/giaovien/lop/hoc-sinh`): bảng cả lớp (đã làm, điểm Phần 1–4, điểm cả bài, cô cần) thay cho bảng em × 13 bài; tìm theo tên.
- Hồ sơ em mở bên cạnh, 3 tab: Tổng quan, Bài đã làm, Bài luyện thêm. Bỏ tab Chấm chỉ báo: việc cần làm với em dẫn sang đúng bài ở Bài học.
- API mới `GET /api/gv/hoc-sinh-lop`.

## Vì sao

Bản G19 vẫn chia màn theo loại việc của hệ thống (duyệt, chấm, chốt, mở bài) và trộn việc của lớp với việc chung trong một menu; giáo viên mới vào không biết xem gì. G20 đi theo cách giáo viên làm việc: vào thấy các lớp và việc cần làm, vào một lớp thì có menu riêng của lớp (Tổng quan, Bài học, Học sinh, Cài đặt lớp), mỗi thao tác chỉ có một nơi làm, và dùng lời thường thay cho thuật ngữ hệ thống.

## Ảnh hưởng dữ liệu

Không có bảng hay migration mới; không đổi luật, ngưỡng hay quyền. Thêm API chỉ đọc.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng, test luật chốt.
- `npm run test:db`: toàn bộ test với PostgreSQL thật; thêm `server/test/lop-gv.mjs` (quyền, trang chủ và thứ tự việc, danh sách em theo bài, bài chờ duyệt có mã bài nộp, bảng học sinh, lớp mới chưa có em).
- Xem trên trình duyệt với API và CSDL tạm của nhánh ở 1440px: Trang chủ → Vào lớp → Tổng quan → "Duyệt ngay" mở đúng bài 06 và em; duyệt xong số việc giảm; chấm bài 01 rồi "Lưu và sang em tiếp" sang đúng em kế; Kết quả Phần 1; Học sinh và hồ sơ em; Cài đặt lớp; đường dẫn cũ `/giaovien/chot-chang?chot=C2` mở Kết quả Phần 2. Bài học và Trang chủ ở 390px không tràn ngang.
- Chưa thử: tạo lớp, thêm học sinh, yêu cầu sửa, xác nhận hướng đi và mở phần cho cả lớp qua giao diện mới (gọi API cũ, không đổi); chưa thử trên thiết bị thật.
