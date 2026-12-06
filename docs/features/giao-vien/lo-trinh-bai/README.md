# Lộ trình bài

Một timeline cho lớp đang chọn: 4 chặng, trong mỗi chặng là các bài, sau nhiệm vụ cuối của chặng là mốc chốt và nút mở chặng sau. Gom ba việc trước G19 nằm ở ba màn: mở/đóng bài (Tiến độ lớp), công bố NV03 (Duyệt bài), mốc chốt và mở chặng (Chốt chặng).

## Mục đích

Học sinh thấy một bài khi **cả ba** điều kiện đúng: cô đã mở bài cho lớp, chặng của bài đã mở cho em, và bài trước cần duyệt đã được duyệt ([luật hiển thị](../../hoc-sinh/bai-hoc/README.md#khái-niệm-chính)). Đặt mở bài, chốt và mở chặng trên cùng một trục để cô thấy vì sao "số em thấy bài" thấp hơn sĩ số.

## Cách hoạt động

### Mở bài cho lớp

- Nút **"Mở bài tiếp theo: NVxx"** (đầu màn): mở bài kế sau bài đã mở cuối cùng, theo thứ tự nhiệm vụ. Bài đó có nhãn "tiếp theo".
- Mỗi bài: nơi làm, thời lượng, có cần cô duyệt; khi đang mở thì có ngày mở, **số em thấy được / sĩ số**, số em đã nộp, nút **Đóng**; chưa mở thì nút **Mở** (mở trước được bài bất kỳ, ví dụ bài làm ở nhà).
- **Đóng** bài: em chưa bắt đầu không thấy nữa; em đã bắt đầu, lưu nháp hoặc nộp vẫn thấy và làm tiếp. Mở lại được.
- Chưa mở bài nào thì nhắc "học sinh vào sẽ không có bài để làm".
- Áp dụng cho cả lớp thực nghiệm và lớp đối chứng. Mỗi lần mở/đóng ghi nhật ký kiểm toán (`MO_BAI`, `DONG_BAI`).

### Chặng, mốc chốt và mở chặng

- Đầu mỗi chặng: "Luôn mở" (chặng 1), "Đã mở cho cả lớp", hoặc **số em đã vào chặng / sĩ số** (em được chốt ở chốt trước).
- **Mốc chốt** (lớp thực nghiệm): chốt nhanh nằm sau NV02; C1, C2, C3, chốt cuối nằm sau nhiệm vụ cuối của chặng. Mỗi mốc ghi số em đã chốt / sĩ số và số em đã nộp nhiệm vụ mốc mà chưa chốt (tô vàng khi có). Nút "Mở bảng chốt" mở [Chốt chặng](../chot-chang/README.md) đúng chốt đó.
- **Mở chặng sau cho cả lớp** (dưới chặng 1–3): như nút trên bảng chốt. Lớp đối chứng chỉ có đường này.
- **NV03**: nút "Công bố" mở khối chiếu tối đa hai dự đoán NV01 (ẩn tên) và công bố phần chốt kiến thức ([chi tiết](../duyet-bai/README.md#công-bố-nv03)).

## Giao diện

Mỗi chặng là một thẻ; bài là các dòng có biểu tượng khoá/mở; mốc chốt là dải có cờ. Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung).

## Vị trí

- `server/src/mo-bai.mjs` (`duLieuMoBai`: bài, chặng của bài, chặng mở cho cả lớp, số em đã vào chặng, tóm tắt chốt; `ghiMoBai`), `chang.mjs` (`baiMoCuaLop`), `viec-can-lam.mjs` (`baiTiepTheo`, `tomTatChot`).
- API `GET/POST /api/gv/mo-bai`, `POST /api/gv/chot/mo-chang`, `GET/POST /api/gv/cong-bo` ([bảng route](../../../modules/api/api.md)). Bảng `mo_bai`, `mo_chang` (chỉ thêm).
- Giao diện `src/screens/ManP_LoTrinhBai.tsx`, `src/components/nv/CongBoNv03.tsx`.

## Giới hạn hiện tại

- Mở bài cho cả lớp, chưa mở được cho từng em riêng; chưa hẹn giờ tự mở theo lịch tiết học.
- Màn không tự cập nhật; tải lại để thấy số em mới nộp.

Lịch sử thay đổi: [changelog/](changelog/).
