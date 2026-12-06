# G26 · Bố cục máy tính cho cổng học sinh

- Ngày: 2026-12-06
- Thiết kế: artifact "Bố cục học sinh desktop và điện thoại" (D1–D4 theo đề xuất).

## Thay đổi

Từ 1024px trở lên đổi bố cục và cỡ chữ; dưới 1024px giữ một cột như G25 (thứ tự khối không đổi). Chức năng, luồng lưu nháp, gợi ý và nộp bài không đổi.

- Khung nội dung 1200px (lề 40px), chữ thân 17px, tiêu đề trang 64px, thanh trên 72px, tab 46px. Màn khảo sát vẫn 760px.
- Màn Bài học: dưới khối "Việc tiếp theo" chia hai cột 7/5; trái là "Bài khác cô đã mở", phải là thẻ "Cần để ý" (gộp các lời nhắc, thay cho các thanh vàng rời) và dải gợi ý. Khối "Việc tiếp theo" cao hơn (340px), tiêu đề 46px, nút 60px. Trên điện thoại thứ tự vẫn là lời nhắc, gợi ý, danh sách.
- Màn làm bài: hai cột. Trái là đề và hình (câu hỏi 38px); phải là thẻ "Câu trả lời của em" (ô chọn, ô nhập, gợi ý, thông báo lỗi) dính khi cuộn, nút Quay lại / Sang bước nằm cuối thẻ. Phân khối: `truong`, `goi_mo`, `ai`, `de_xuat` ở phải, mọi khối còn lại ở trái (`KHOI_LAM` trong `Wizard.tsx`). Bước chỉ có một loại khối thì một cột rộng tối đa 880px. Thanh bước thành các đoạn có nhãn (tên từ `nv.buoc`).
- Ô chọn đáp án thường (không phải mức, thẻ, tích) thành thẻ chọn cao ≥ 56px (64px trên máy tính); đáp án bắt đầu bằng "A – " có chữ cái A/B trong ô. Cùng `input type=radio`, cùng hành vi. Ô nhập cao tối thiểu 168px trên máy tính.
- Lời nhắc ở máy chủ (`server/src/tong-quan.mjs`) gọi "Bài 2" thay vì "NV02" (cùng cách gọi với giao diện); các câu cố định "Ở NV01…" đổi thành "Ở Bài 1…".

## Đã kiểm tra

- `npm run check` và `npm run test:db` đạt.
- Chụp và xem ở 1440px, 1024px, 800px và 375px: Bài học, Kết quả, màn làm bài ở bước "Dự đoán" (chỉ xem, không bấm sang bước tiếp, không lưu).
- Chưa kiểm: các bước khác của mọi bài (video, bằng chứng từ bài trước, bảng mức tải, bạn học, so sánh lần, tổng hợp), trạng thái "đã nộp / sửa", hộp gợi ý khi dừng lâu, thẻ "Cần để ý" với dữ liệu thật (tài khoản mẫu chưa có lời nhắc), màn khảo sát và Hướng dẫn ở máy tính, thiết bị thật. Lời nhắc mới sau khi sửa máy chủ chỉ kiểm bằng test, chưa thấy trên màn.
- Khác bản thiết kế: thanh đầu màn làm bài ở máy tính là thẻ bo góc nằm trong khung 1200px (bản thiết kế vẽ thanh tràn cả màn), vì thanh nằm trong cột nội dung.
