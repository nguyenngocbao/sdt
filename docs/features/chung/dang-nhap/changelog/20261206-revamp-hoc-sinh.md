# Revamp giao diện học sinh: Revamp khung cổng học sinh

- Ngày: 2026-12-06

## Thay đổi

Thanh đầu SDT2.0, tab đang chọn xanh lá, vùng nội dung desktop rộng hơn; nền sáng mềm và token riêng cổng học sinh. Giữ nguyên tên tab, URL, cookie phiên và quyền truy cập. Điện thoại vẫn có tab đáy và vùng an toàn.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng và kiểm thử luật chốt thành công.
- Chrome headless với API giả lập dùng nội dung nhiệm vụ thật: desktop 1440px, điện thoại 390px và 320px; vào NV03, nhập câu trả lời, lưu và sang bước Phân tích; không tràn ngang, không lộ NV04 hay thanh chặng.
- Kiểm tra trạng thái chưa có bài, chờ cô duyệt và lớp đối chứng (không hiện khối gợi ý).
- Chưa xác minh luồng với CSDL thật và thiết bị iOS/Android thật.
