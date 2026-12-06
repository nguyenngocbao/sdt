# Bài học (trong một lớp)

Nơi duy nhất để mở bài cho lớp, duyệt, chấm và xem kết quả từng phần. Mỗi thao tác chỉ có một nơi làm: Trang chủ, Tổng quan và Học sinh chỉ dẫn tới đây.

## Mục đích

Học sinh thấy một bài khi **cả ba** điều kiện đúng: cô đã mở bài cho lớp, phần (chặng) của bài đã mở cho em, và bài trước cần duyệt đã được duyệt ([luật hiển thị](../../hoc-sinh/bai-hoc/README.md#khái-niệm-chính)). Đặt bài, việc của từng em và kết quả phần trên một màn để cô thấy và xử lý trong một chỗ.

## Cách hoạt động

### Cột bài theo phần

4 phần, mỗi phần là các bài (biểu tượng: ✓ cả lớp đã nộp, chấm xanh đang mở, ổ khoá chưa mở; số vàng là việc cô còn phải làm ở bài đó). Sau bài 02 là "Kiểm tra nhanh trước bài 03" (chốt nhanh); sau bài cuối mỗi phần là "Kết quả Phần k", tô vàng khi có em tới lúc. Trên màn hẹp, cột thành ô chọn "Đang xem". Mặc định chọn bài mở sau cùng. URL giữ lựa chọn: `?bai=NV05` (thêm `&em=…`, `&loc=can-co`) hoặc `?chot=C1`.

### Mở bài cho lớp

- Bài chưa mở: nút **"Mở bài cho lớp"**. Bài mở sau cùng: nút **"Mở Bài kế ›"** (mở bài tiếp theo và chuyển sang bài đó).
- **Đóng bài** (chữ nhỏ): em chưa bắt đầu không thấy nữa; em đã bắt đầu, lưu nháp hoặc nộp vẫn thấy và làm tiếp. Mở lại được.
- Thanh số em đã nộp / sĩ số. Khi bài đã mở mà có em chưa thấy: ghi số em và lí do (chưa được xác nhận ở kết quả phần trước, hoặc bài trước cần cô duyệt).
- "Xem đề bài" hiện mô tả và các bước của bài.
- Áp dụng cho cả lớp thực nghiệm và lớp đối chứng; mỗi lần mở/đóng ghi nhật ký (`MO_BAI`, `DONG_BAI`).

### Danh sách em của bài

- Lọc: Tất cả, **Cần cô**, Đã nộp, Đang làm, Chưa làm. Em cần cô luôn lên đầu.
- Mỗi em một dòng, tối đa một nút: **Duyệt** (bài chờ duyệt), **Chấm** (có mục chờ chấm, ghi "nộp lại" nếu em nộp lại), **Xem** (đã nộp). Trạng thái khác: mức đã chấm, đang sửa theo nhận xét, đang làm, chưa bắt đầu, chưa thấy bài.
- Bấm nút: khung xử lý mở bên phải (dưới trên màn hẹp):
  - Bài của em (bản mới nhất), thời điểm nộp, có mở gợi ý không.
  - **Duyệt** (bài cần duyệt chưa có quyết định): nhận xét (bắt buộc khi yêu cầu sửa), "Yêu cầu sửa" / "Duyệt" (bài 07: "Đủ điều kiện thử tải"). Luật ở [Duyệt bài](../duyet-bai/README.md).
  - **Chấm các mục của bài** (1–2 chỉ báo, gọi bằng tên): chọn mức 1–4 có mô tả, ghi "vì sao cô chọn mức này". Mục đã chấm hiện mức và nút "Chấm lại". Luật ở [Chấm](../cham/README.md).
  - **"Lưu và sang em tiếp"**: lưu rồi mở em kế tiếp còn cần cô ở bài này; hết em thì gợi ý bài khác còn việc.
- Bài 03: nút "Chiếu dự đoán và công bố cho lớp" ([công bố NV03](../duyet-bai/README.md#công-bố-nv03)).

### Kết quả phần

Chọn "Kết quả Phần k" (hoặc "Kiểm tra nhanh trước bài 03"): điểm phần của từng em, mức các mục đã chấm (mục chưa chấm bấm được để sang chấm), gợi ý hướng đi (Củng cố, Chuẩn, Mở rộng) kèm lí do và bài bù, dòng "Đã xác nhận x/n em" và ô lọc "Chỉ em chưa xác nhận", cô chọn hướng đi (khác gợi ý phải ghi lí do; em chưa đủ bài chấm vẫn chọn được, kèm dòng "Chưa đủ bài chấm: cô chọn theo nhận định của mình"), "Chọn theo gợi ý cho em còn lại" (bỏ qua em chưa có gợi ý), "Xác nhận hướng đi", "Mở Phần k+1 cho cả lớp". Luật ở [Chốt chặng](../chot-chang/README.md). Lớp đối chứng chỉ xem điểm và mở phần cho cả lớp.

## Vị trí

- Máy chủ: `server/src/mo-bai.mjs` (`duLieuMoBai`, `ghiMoBai`), `lop-gv.mjs` (`danhSachTheoBai`), `viec-can-lam.mjs`, `chot.mjs`, `nv.mjs` (`duyetNv`), `danh-gia.mjs` (`ghiDanhGia`).
- API `GET/POST /api/gv/mo-bai`, `GET /api/gv/bai/:ma`, `GET /api/gv/cham/:ma`, `POST /api/gv/danh-gia`, `POST /api/gv/nv/:id/duyet`, `GET/POST /api/gv/chot`, `POST /api/gv/chot/mo-chang`, `GET/POST /api/gv/cong-bo` ([bảng route](../../../modules/api/api.md)).
- Giao diện `src/screens/ManP_BaiHoc.tsx`, `src/components/gv/KhungXuLy.tsx` (duyệt, chấm), `src/components/gv/KetQuaPhan.tsx` (kết quả phần), `src/components/nv/CongBoNv03.tsx`.

## Giới hạn hiện tại

- Mở bài cho cả lớp, chưa mở được cho từng em riêng; chưa hẹn giờ tự mở theo lịch tiết học.
- Màn không tự cập nhật khi học sinh vừa nộp.

Lịch sử thay đổi: [changelog/](changelog/).
