# G11 — Học theo từng màn

- Ngày: 2026-12-03 · Nhánh: `sdt2/g11-man-theo-mau` · Commit: `74afdcb`, `2cd74d1`

## Thay đổi

- Mỗi nhiệm vụ thành chuỗi màn có thanh bước; nháp tự lưu sau 1,2 giây; màn khoá giữ bản đầu (mốc).
- Tự kiểm NV02, NV04 do máy chủ chấm; câu gợi mở NV01 theo chữ em viết.
- Góp ý bạn ẩn danh ở NV06, NV09, NV12; màn chờ phần cô chốt NV03.
- NV11 tách thành NV11A (bản vẽ, cần duyệt) và NV11B (chế tạo, thử lại).
- Cổng học sinh có bố cục riêng ba tab: Bài học, Em đang ở đâu, Hướng dẫn.

## Vì sao

Làm theo nguyên mẫu màn hình "HS – Nguyên mẫu NV": mỗi nhiệm vụ đi từng màn để làm được trên điện thoại và ghi lại bản đầu làm minh chứng.

## Ảnh hưởng dữ liệu

Bảng mới `nv_nhap` (sửa được), `nv_moc`, `nv_gop_y` (chỉ thêm), `nv_cong_bo` (V12).

## Ghi chú

Điền ngược từ lịch sử git ngày 2026-12-06 khi chuẩn hoá tài liệu; không có biên bản kiểm tra riêng của đợt này.
