# G20 — Lộ trình bài thành Bài học, nơi duy nhất để mở bài, duyệt, chấm, chốt

- Ngày: 2026-12-06 · Nhánh: `sdt2/g19-sap-xep-man-giao-vien` (ticket `g20-luong-giao-vien-theo-lop`) · PR: https://github.com/nguyenngocbao/sdt/pull/7

## Thay đổi

- Đổi "Lộ trình bài" thành "Bài học" (`/giaovien/lop/bai-hoc`): cột bài theo 4 phần, sau bài cuối mỗi phần là "Kết quả Phần k"; bên phải là bài đang chọn hoặc kết quả phần. Trên màn hẹp, cột thành ô chọn.
- Mỗi bài có danh sách em (lọc Cần cô, Đã nộp, Đang làm, Chưa làm; em cần cô lên đầu) và khung xử lý một em: duyệt, chấm các mục của bài, "Lưu và sang em tiếp".
- Kết quả phần (chốt) chuyển vào đây từ màn Chốt chặng riêng. API mới `GET /api/gv/bai/:ma`.

## Vì sao

Bản G19 vẫn chia màn theo loại việc của hệ thống (duyệt, chấm, chốt, mở bài) và trộn việc của lớp với việc chung trong một menu; giáo viên mới vào không biết xem gì. G20 đi theo cách giáo viên làm việc: vào thấy các lớp và việc cần làm, vào một lớp thì có menu riêng của lớp (Tổng quan, Bài học, Học sinh, Cài đặt lớp), mỗi thao tác chỉ có một nơi làm, và dùng lời thường thay cho thuật ngữ hệ thống.

## Ảnh hưởng dữ liệu

Không có bảng hay migration mới; không đổi luật, ngưỡng hay quyền. Thêm API chỉ đọc.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng, test luật chốt.
- `npm run test:db`: toàn bộ test với PostgreSQL thật; thêm `server/test/lop-gv.mjs` (quyền, trang chủ và thứ tự việc, danh sách em theo bài, bài chờ duyệt có mã bài nộp, bảng học sinh, lớp mới chưa có em).
- Xem trên trình duyệt với API và CSDL tạm của nhánh ở 1440px: Trang chủ → Vào lớp → Tổng quan → "Duyệt ngay" mở đúng bài 06 và em; duyệt xong số việc giảm; chấm bài 01 rồi "Lưu và sang em tiếp" sang đúng em kế; Kết quả Phần 1; Học sinh và hồ sơ em; Cài đặt lớp; đường dẫn cũ `/giaovien/chot-chang?chot=C2` mở Kết quả Phần 2. Bài học và Trang chủ ở 390px không tràn ngang.
- Chưa thử: tạo lớp, thêm học sinh, yêu cầu sửa, xác nhận hướng đi và mở phần cho cả lớp qua giao diện mới (gọi API cũ, không đổi); chưa thử trên thiết bị thật.

## Bổ sung: Kết quả phần (bản thiết kế Màn 5, phiên bản 2)

- Giữ "Đã xác nhận x/n em" và ô lọc "Chỉ em chưa xác nhận" trên bảng.
- Em chưa đủ bài chấm vẫn có 3 nút chọn hướng đi, kèm dòng "Chưa đủ bài chấm: cô chọn theo nhận định của mình"; "Chọn theo gợi ý" bỏ qua em này. Đã thử: xác nhận "Chuẩn" cho một em chưa đủ dữ liệu, bộ lọc ẩn em đó.
