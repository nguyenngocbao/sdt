# 0004. Hệ thống gợi ý, giáo viên quyết định

- Trạng thái: chấp nhận
- Ngày: 2026-12-05

## Bối cảnh

Luật cá nhân hoá (lộ trình bài luyện, nhánh ở mỗi chốt chặng) là giả thuyết, chưa được thẩm định sư phạm. Giáo viên biết những điều hệ thống không thấy (em vắng buổi trước, làm nhóm, hoàn cảnh riêng). Nghiên cứu cũng cần biết giáo viên đồng ý hay không đồng ý với máy ở đâu.

## Quyết định

- Với các quyết định ảnh hưởng tới hướng học của em (lộ trình cá nhân, nhánh ở mỗi chốt, mở chặng), máy chủ chỉ tính **gợi ý** kèm lý do; giáo viên xác nhận hoặc chọn khác.
- Gợi ý luôn do máy chủ tính lại lúc ghi, không nhận từ trình duyệt.
- Mỗi quyết định lưu cả gợi ý của máy, quyết định của giáo viên, lí do (bắt buộc khi khác gợi ý), dữ liệu đầu vào và phiên bản luật.
- Học sinh không thấy tên nhánh; chỉ thấy việc cần làm và điểm của chặng đã được chốt.

## Hệ quả

- Giáo viên giữ quyền sư phạm; luật sai không tự áp lên học sinh.
- Có dữ liệu để đánh giá luật: tỉ lệ và lý do giáo viên chọn khác gợi ý.
- Giáo viên phải dành thời gian xác nhận ở mỗi chốt; màn chốt có nút chọn theo gợi ý cho cả lớp để giảm thao tác.
- Đổi luật phải tăng phiên bản để phân biệt quyết định ghi theo luật cũ và mới.
