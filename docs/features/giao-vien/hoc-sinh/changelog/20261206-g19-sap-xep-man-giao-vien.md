# G19 — Màn Tiến độ lớp thành Học sinh, có hồ sơ em

- Ngày: 2026-12-06 · Nhánh: `sdt2/g19-sap-xep-man-giao-vien` · PR: chưa mở

## Thay đổi

- Đổi tên mục menu và đường dẫn thành "Học sinh" (`/giaovien/hoc-sinh`; `/giaovien/tien-do` vẫn mở được).
- Bỏ khối mở bài (sang Lộ trình bài), thay bằng dải tóm tắt và nút sang Lộ trình bài. Chú giải lên trên bảng; thêm cột "Cần xử lý"; hai cột nghiên cứu chỉ hiện ở chế độ nghiên cứu.
- Bấm em mở hồ sơ em có 4 tab (Tổng quan, Bài nộp, Chấm chỉ báo, Lộ trình cá nhân), nút Em trước/Em sau, em và tab giữ trên URL.

## Vì sao

Màn giáo viên trước đó trộn việc dạy hằng ngày, việc theo mốc và quản trị ở cùng một cấp menu; một việc (cho học sinh thấy bài) bị chia ở hai màn; hồ sơ một em nằm ở hai màn; không có chỗ cho biết hôm nay còn việc gì. G19 nhóm lại theo lớp đang chọn: Hôm nay, Lộ trình bài, Học sinh, Cần xử lý, Cài đặt lớp; và nhóm Chung: Lớp của tôi, Hướng dẫn.

## Ảnh hưởng dữ liệu

Không có bảng hay migration mới; không đổi luật, ngưỡng hay quyền.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng, test luật chốt.
- `npm run test:db`: toàn bộ test với PostgreSQL thật, thêm `server/test/viec-can-lam.mjs` (quyền, đếm chờ duyệt/chờ chấm, chốt tới lúc, dữ liệu timeline, lớp đối chứng).
- Xem trên trình duyệt với API và CSDL tạm của nhánh (dữ liệu mẫu có bài nộp, bài chờ duyệt): Hôm nay, Lộ trình bài (mở khối công bố NV03, mở bảng Chốt 1), Cần xử lý (hai tab), hồ sơ em mở từ hàng chờ chấm với chỉ báo mở sẵn, chấm hai chỉ báo thì số trên menu và nhãn tab giảm theo, Lớp của tôi, Cài đặt lớp, đường dẫn cũ `/giaovien/cham` và `/giaovien/lop-hoc` ở 1440px; Lộ trình bài ở 390px không tràn ngang.
- Chưa thử: tạo lớp mới, thêm học sinh, duyệt/yêu cầu sửa và ghi chốt qua giao diện mới (các luồng này giữ nguyên code gọi API cũ); chưa thử trên thiết bị thật; cổng quản trị chỉ kiểm qua cùng mã.
