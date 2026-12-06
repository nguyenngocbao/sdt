# G20 — Đường dẫn cổng giáo viên theo lớp

- Ngày: 2026-12-06 · Nhánh: `sdt2/g19-sap-xep-man-giao-vien` (ticket `g20-luong-giao-vien-theo-lop`) · PR: https://github.com/nguyenngocbao/sdt/pull/7

## Thay đổi

- Màn mặc định của cổng giáo viên là `/giaovien/trang-chu`; màn trong lớp dưới `/giaovien/lop` (`lop/bai-hoc`, `lop/hoc-sinh`, `lop/cai-dat`). Đường dẫn cũ của G18, G19 chuyển sang màn mới (`BI_DANH` trong `src/lib/store.tsx`).
- Khung giáo viên có hai tầng menu (`MAN_TRONG_LOP`, `NAV_CHUNG`, `NAV_LOP` trong `Shell.tsx`).

## Vì sao

Bản G19 vẫn chia màn theo loại việc của hệ thống (duyệt, chấm, chốt, mở bài) và trộn việc của lớp với việc chung trong một menu; giáo viên mới vào không biết xem gì. G20 đi theo cách giáo viên làm việc: vào thấy các lớp và việc cần làm, vào một lớp thì có menu riêng của lớp (Tổng quan, Bài học, Học sinh, Cài đặt lớp), mỗi thao tác chỉ có một nơi làm, và dùng lời thường thay cho thuật ngữ hệ thống.

## Ảnh hưởng dữ liệu

Không có bảng hay migration mới; không đổi luật, ngưỡng hay quyền. Thêm API chỉ đọc.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng, test luật chốt.
- `npm run test:db`: toàn bộ test với PostgreSQL thật; thêm `server/test/lop-gv.mjs` (quyền, trang chủ và thứ tự việc, danh sách em theo bài, bài chờ duyệt có mã bài nộp, bảng học sinh, lớp mới chưa có em).
- Xem trên trình duyệt với API và CSDL tạm của nhánh ở 1440px: Trang chủ → Vào lớp → Tổng quan → "Duyệt ngay" mở đúng bài 06 và em; duyệt xong số việc giảm; chấm bài 01 rồi "Lưu và sang em tiếp" sang đúng em kế; Kết quả Phần 1; Học sinh và hồ sơ em; Cài đặt lớp; đường dẫn cũ `/giaovien/chot-chang?chot=C2` mở Kết quả Phần 2. Bài học và Trang chủ ở 390px không tràn ngang.
- Chưa thử: tạo lớp, thêm học sinh, yêu cầu sửa, xác nhận hướng đi và mở phần cho cả lớp qua giao diện mới (gọi API cũ, không đổi); chưa thử trên thiết bị thật.

## Bổ sung: giao diện theo bản thiết kế FE đã duyệt

- Sau khi bản đầu lệch phác thảo (giữ khung G18: thanh bên to, tiêu đề lớn, chữ nhỏ), giao diện giáo viên được làm lại theo bản thiết kế FE chi tiết đã duyệt: thanh trên 64px; ngoài lớp không thanh bên; trong lớp thanh bên 208px chỉ 4 mục, tên lớp 20px có ▾ để đổi lớp; bỏ tiêu đề lớn và đường dẫn ở mọi màn; chữ nội dung 15px. CSS mới `src/styles/giao-vien.css`; bỏ CSS khung cũ trong `theme.css`.
- Đối chiếu bằng ảnh chụp màn thật ở 1280px và 390px với từng khung, và đo bằng mã các thông số (chiều cao thanh trên, độ rộng thanh bên, cỡ chữ, chiều cao nút, nhãn, dòng, bảng).
