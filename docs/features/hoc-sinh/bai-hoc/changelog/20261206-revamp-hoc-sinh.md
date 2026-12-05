# Revamp giao diện học sinh: Revamp Bài học và màn làm nhiệm vụ

- Ngày: 2026-12-06

## Thay đổi

Thẻ việc tiếp theo có ảnh lớp học, chữ và nút rõ; khối giới thiệu gợi mở tím; danh sách bài đang mở và bài đã làm. Màn nhiệm vụ có vùng nhập rộng và hình thức nhất quán. Chỉ dùng bài máy chủ trả về, không mở toàn chặng, không hiển thị bài chưa mở; không đổi luật và API.

## Đã kiểm tra

- `npm run check`: typecheck, build hai cổng và kiểm thử luật chốt thành công.
- Chrome headless với API giả lập dùng nội dung nhiệm vụ thật: desktop 1440px, điện thoại 390px và 320px; vào NV03, nhập câu trả lời, lưu và sang bước Phân tích; không tràn ngang, không lộ NV04 hay thanh chặng.
- Kiểm tra trạng thái chưa có bài, chờ cô duyệt và lớp đối chứng (không hiện khối gợi ý).
- Chưa xác minh luồng với CSDL thật và thiết bị iOS/Android thật.
