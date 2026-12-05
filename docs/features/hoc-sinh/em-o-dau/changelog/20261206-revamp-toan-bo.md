# Revamp toàn bộ giao diện SDT

- Ngày: 2026-12-06

## Thay đổi

Bổ sung phần tóm tắt số bài đã nộp, tự làm và có gợi ý từ dữ liệu API hiện có; radar, điểm và lộ trình giữ nguyên dữ liệu và cách tính.

## Đã kiểm tra

- `npm run check`: typecheck, build cả hai cổng và kiểm thử luật chốt.
- Chrome headless trên local với API/CSDL thật: các màn học sinh, giáo viên, quản trị và đăng nhập ở 1440px, 390px, 320px; không lỗi JavaScript, API đọc hay tràn ngang toàn trang.
- Kiểm tra tương tác đăng nhập, thu gọn/menu mobile, tab chốt, mở form lớp (không gửi), giới thiệu nhiều bước; khảo sát chọn mức và cập nhật tiến độ bằng giả lập trạng thái chưa khảo sát, không gửi kết quả.
- Chưa thử trên thiết bị iOS/Android thật. Không gửi duyệt/chấm/chốt, không mở bài hay thay đổi dữ liệu lớp trong quá trình kiểm tra giao diện.
