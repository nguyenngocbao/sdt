# G19 — Bỏ màn Chấm riêng, chấm trong hồ sơ em

- Ngày: 2026-12-06 · Nhánh: `sdt2/g19-sap-xep-man-giao-vien` · PR: chưa mở

## Thay đổi

- Không còn mục "Chấm" trên menu. Chấm ở tab "Chấm chỉ báo" của hồ sơ em (màn Học sinh); điểm theo chặng ở tab Tổng quan, lộ trình ở tab Lộ trình cá nhân.
- Hàng chờ chấm của cả lớp ở Cần xử lý và Hôm nay; mở từ đó thì chỉ báo mở sẵn. `/giaovien/cham` chuyển sang tab Chờ chấm.
- Mã chấm chuyển từ `src/screens/ManE_Cham.tsx` sang `src/components/hoso/ChamChiBao.tsx`. Không đổi rubric, mức, cách lưu.

## Vì sao

Màn giáo viên trước đó trộn việc dạy hằng ngày, việc theo mốc và quản trị ở cùng một cấp menu; một việc (cho học sinh thấy bài) bị chia ở hai màn; hồ sơ một em nằm ở hai màn; không có chỗ cho biết hôm nay còn việc gì. G19 nhóm lại theo lớp đang chọn: Hôm nay, Lộ trình bài, Học sinh, Cần xử lý, Cài đặt lớp; và nhóm Chung: Lớp của tôi, Hướng dẫn.

## Ảnh hưởng dữ liệu

Không có bảng hay migration mới; không đổi luật, ngưỡng hay quyền.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng, test luật chốt.
- `npm run test:db`: toàn bộ test với PostgreSQL thật, thêm `server/test/viec-can-lam.mjs` (quyền, đếm chờ duyệt/chờ chấm, chốt tới lúc, dữ liệu timeline, lớp đối chứng).
- Xem trên trình duyệt với API và CSDL tạm của nhánh (dữ liệu mẫu có bài nộp, bài chờ duyệt): Hôm nay, Lộ trình bài (mở khối công bố NV03, mở bảng Chốt 1), Cần xử lý (hai tab), hồ sơ em mở từ hàng chờ chấm với chỉ báo mở sẵn, chấm hai chỉ báo thì số trên menu và nhãn tab giảm theo, Lớp của tôi, Cài đặt lớp, đường dẫn cũ `/giaovien/cham` và `/giaovien/lop-hoc` ở 1440px; Lộ trình bài ở 390px không tràn ngang.
- Chưa thử: tạo lớp mới, thêm học sinh, duyệt/yêu cầu sửa và ghi chốt qua giao diện mới (các luồng này giữ nguyên code gọi API cũ); chưa thử trên thiết bị thật; cổng quản trị chỉ kiểm qua cùng mã.
