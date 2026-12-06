# Tổng quan lớp

Màn đầu tiên khi vào một lớp: lớp đang ở đâu và cô nên làm gì tiếp.

## Cách hoạt động

- **Lớp đang ở đâu**: 4 phần của bài học (chặng ở [Chốt chặng](../chot-chang/README.md)). Phần đang học = phần của bài mở sau cùng; phần trước đó là "xong".
- **Việc tiếp theo**: một khung nổi bật với một nút, chọn theo thứ tự:
  1. Lớp chưa có em → Thêm học sinh (Cài đặt lớp).
  2. Chưa mở bài nào → Mở bài đầu tiên (mở ngay).
  3. Có bài chờ duyệt → Duyệt (Bài học, bài và em đầu tiên đang chờ).
  4. Có kết quả phần tới lúc → Xem kết quả phần (Bài học).
  5. Có mục chờ chấm → Chấm (Bài học, lọc "Cần cô").
  6. Cả lớp đã nộp bài mở sau cùng → Mở bài tiếp theo.
  7. Còn lại → lớp đang làm bài nào, bao nhiêu em đã nộp.
- **Ô số**: chờ duyệt, chờ chấm, chưa nộp bài đang học; bấm được, dẫn tới Bài học đúng bài.
- **Bài đang mở cho lớp**: mỗi bài kèm số em đã nộp / sĩ số (bấm để xem bài), và bài kế tiếp với nút "Mở cho lớp".
- **Số trên menu** (mục Bài học): bài chờ duyệt + mục chờ chấm + kết quả phần tới lúc của lớp. Tải lại khi đổi màn, đổi lớp, hoặc khi một màn vừa duyệt, chấm, chốt, mở bài (sự kiện `sdt:viec-doi`).
- **Nhiệm vụ mốc** để biết kết quả phần tới lúc: kiểm tra nhanh sau bài 02; Phần 1–4 sau bài cuối của phần (04, 06, 09, 12), lấy từ `CHANG` trong `luat-chot.mjs`. Đây chỉ là gợi ý "tới lúc", không đổi luật.

## Vị trí

`server/src/viec-can-lam.mjs` (`viecCanLam`, `tomTatChot`, `NV_TOI_LUC_CHOT`), `mo-bai.mjs` (`duLieuMoBai`); API `GET /api/gv/viec-can-lam`, `GET /api/gv/mo-bai`. Giao diện `src/screens/ManO_TongQuanLop.tsx`, số trên menu ở `src/components/layout/Shell.tsx` (`useViecCanLam`).

## Giới hạn hiện tại

- Đếm chờ chấm tính lại cho từng em mỗi lần gọi; đủ nhanh với lớp vài chục em.
- Không tự cập nhật khi học sinh vừa nộp.

Lịch sử thay đổi: [changelog/](changelog/).
