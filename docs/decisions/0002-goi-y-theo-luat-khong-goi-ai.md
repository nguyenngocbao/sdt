# 0002. Gợi ý cho học sinh theo luật, không gọi mô hình AI

- Trạng thái: chấp nhận
- Ngày: 2026-12-03

## Bối cảnh

Bản trước có một tính năng AI hẹp (tắt mặc định, lọc câu hỏi, qua hàng chờ giáo viên, ghi nhật ký mỗi lần gọi). Khi chuyển sang 12 nhiệm vụ theo từng màn, cần gợi ý xuất hiện ngay trong lúc em làm bài, nội dung kiểm soát được trước khi dạy, và giải thích được cho hội đồng vì sao em nhận câu đó. Gọi mô hình AI thì nội dung khó thẩm định trước, tốn chi phí, phụ thuộc mạng và dịch vụ ngoài, và đưa bài làm của học sinh ra bên thứ ba.

## Quyết định

- Gợi ý là câu gợi mở soạn sẵn cho từng nhiệm vụ (`server/src/nv-man.mjs`), chọn theo luật: đã tự thử, đã qua ngưỡng thời gian theo mức hỗ trợ, lần xin thứ mấy.
- Phần "cá nhân hoá" nằm ở **thời điểm** mở gợi ý và ở các phản hồi tính từ bài của chính em (câu gợi mở theo chữ em viết ở NV01, câu nhắc theo câu tự kiểm còn nhầm, đề xuất thử thách NV10 theo số liệu thử tải).
- Không gọi mô hình AI nào cho học sinh.

## Hệ quả

- Nội dung gợi ý thẩm định được trước khi dạy; luật kiểm thử được bằng test thuần.
- Không có chi phí API, không gửi bài làm ra ngoài.
- Gợi ý không trả lời được câu hỏi tự do của em; chất lượng phụ thuộc vào câu soạn sẵn.
- Bảng `ai_lan_goi` và các biến `AI_*` trong `.env.example` còn lại từ bản trước, không được dùng.
