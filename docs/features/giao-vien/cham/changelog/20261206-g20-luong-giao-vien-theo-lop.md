# G20 — Chấm theo bài ở Bài học

- Ngày: 2026-12-06 · Nhánh: `sdt2/g19-sap-xep-man-giao-vien` (ticket `g20-luong-giao-vien-theo-lop`) · PR: https://github.com/nguyenngocbao/sdt/pull/7

## Thay đổi

- Chấm ở màn Bài học: chọn bài, bấm "Chấm" ở dòng em; khung chấm hiện bài của em và các mục của bài gọi bằng tên (mã chỉ báo chỉ ở chế độ nghiên cứu), có "Chấm lại" và "Lưu và sang em tiếp".
- Bỏ tab chấm ở hồ sơ em và `src/components/hoso/ChamChiBao.tsx`; thêm `src/components/gv/KhungXuLy.tsx`. Không đổi rubric, mức, cách lưu.

## Vì sao

Bản G19 vẫn chia màn theo loại việc của hệ thống (duyệt, chấm, chốt, mở bài) và trộn việc của lớp với việc chung trong một menu; giáo viên mới vào không biết xem gì. G20 đi theo cách giáo viên làm việc: vào thấy các lớp và việc cần làm, vào một lớp thì có menu riêng của lớp (Tổng quan, Bài học, Học sinh, Cài đặt lớp), mỗi thao tác chỉ có một nơi làm, và dùng lời thường thay cho thuật ngữ hệ thống.

## Ảnh hưởng dữ liệu

Không có bảng hay migration mới; không đổi luật, ngưỡng hay quyền. Thêm API chỉ đọc.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng, test luật chốt.
- `npm run test:db`: toàn bộ test với PostgreSQL thật; thêm `server/test/lop-gv.mjs` (quyền, trang chủ và thứ tự việc, danh sách em theo bài, bài chờ duyệt có mã bài nộp, bảng học sinh, lớp mới chưa có em).
- Xem trên trình duyệt với API và CSDL tạm của nhánh ở 1440px: Trang chủ → Vào lớp → Tổng quan → "Duyệt ngay" mở đúng bài 06 và em; duyệt xong số việc giảm; chấm bài 01 rồi "Lưu và sang em tiếp" sang đúng em kế; Kết quả Phần 1; Học sinh và hồ sơ em; Cài đặt lớp; đường dẫn cũ `/giaovien/chot-chang?chot=C2` mở Kết quả Phần 2. Bài học và Trang chủ ở 390px không tràn ngang.
- Chưa thử: tạo lớp, thêm học sinh, yêu cầu sửa, xác nhận hướng đi và mở phần cho cả lớp qua giao diện mới (gọi API cũ, không đổi); chưa thử trên thiết bị thật.
