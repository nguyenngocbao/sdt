# Khảo sát đầu vào

5 câu hỏi dạng trò chuyện về niềm tin học tập, làm một lần trước nhiệm vụ đầu tiên, dùng để chọn lúc mở gợi ý ban đầu cho từng em.

## Mục đích

Em tự tin thấp cần gợi ý sớm hơn; em tự tin và thấy chủ đề có giá trị nên được tự vật lộn lâu hơn. Khảo sát cho hệ thống điểm xuất phát đó trước khi có bài làm nào. Kết quả không dùng để xếp loại.

## Khái niệm chính

- **Nguồn**: tự biên soạn (G24), không còn là bản dịch MSLQ. Phiên bản: `tu-bien-soan-v0.3-chua-tham-dinh`. Lời câu hỏi và đáp án do nhóm soạn, cần giáo viên hướng dẫn xem lại.
- **5 câu, mỗi câu 4 đáp án viết riêng theo nội dung câu** (không dùng thang 1–7 chung). Điểm ngầm 1/3/5/7 theo thứ tự đáp án nằm ở máy chủ; em không thấy điểm.
- **Hai thang con**: tự hiệu quả (3 câu: q12, q20, q21) và giá trị nhiệm vụ (2 câu: q10, q23); điểm thang con là trung bình điểm ngầm. Không còn thang mục tiêu nội tại.
- **Mức hỗ trợ ban đầu**:
  - `NHIEU` (mở gợi ý sớm): tự hiệu quả ≤ 3,5.
  - `IT` (mở muộn): tự hiệu quả ≥ 5,5 và giá trị ≥ 4.
  - `VUA`: các trường hợp còn lại.

## Cách hoạt động

1. Màn [Bài học](../bai-hoc/README.md) thấy em chưa có khảo sát thì hiện khảo sát thay cho danh sách nhiệm vụ. Máy chủ cũng chặn: bắt đầu nhiệm vụ hay xin gợi ý khi chưa khảo sát trả `412 CAN_KHAO_SAT`.
2. Em trả lời lần lượt 5 câu, mỗi câu chọn một đáp án; API nhận chỉ số đáp án 0–3 của từng câu (`{ q12: 2, … }`); thiếu câu hoặc chỉ số ngoài 0–3 trả 400.
3. Máy chủ tính điểm thang con và mức hỗ trợ, ghi một dòng vào `khao_sat_dau_vao`. Bản mới nhất được dùng.
4. Mức hỗ trợ sau đó có thể tăng khi giáo viên yêu cầu sửa bài: xem [Gợi ý hệ thống](../bai-hoc/goi-y.md).

## Giao diện

Theo bản thiết kế G24 (https://claude.ai/artifact/MZYYV4EQRarGf4WGWnRV58): cuộc trò chuyện với "Bạn đồng hành" (avatar lá). Lời chào, rồi từng câu "Câu n/5. …" là bong bóng chữ đậm 700 sau vài giây "đang gõ" (bỏ trễ khi bật giảm chuyển động). Khung đáy gồm 4 ô đáp án cao 52px và nút "Gửi"; đáp án đã gửi thành bong bóng xanh của em. Sau câu 5 máy chủ ghi kết quả, bot cảm ơn và hiện "Vào bài học →". Ẩn thanh tab đáy trong lúc làm. CSS: khối "Khảo sát đầu vào dạng trò chuyện (G24)" cuối `src/styles/hoc-sinh.css`.

## Vị trí

- Câu hỏi, cách tính, ngưỡng: `server/src/khao-sat.mjs` ([module luật](../../../modules/luat/README.md)).
- Giao diện: `src/components/nv/KhaoSat.tsx`, hiện trong `src/screens/ManI_BaiHoc.tsx`.
- API: `GET/POST /api/khao-sat` ([bảng route](../../../modules/api/api.md)); bảng `khao_sat_dau_vao`.

## Giới hạn hiện tại

- Câu hỏi, đáp án và hai ngưỡng 3,5 / 5,5 là giả thuyết, chưa thẩm định và chưa chạy thử với học sinh. Vì không còn là thang MSLQ nên không so sánh trực tiếp với nghiên cứu gốc; 3 câu cho tự hiệu quả và 2 câu cho giá trị cho độ tin cậy thấp.
- Dữ liệu khảo sát cũ (phiên bản MSLQ, thang 1–7) vẫn nằm trong `khao_sat_dau_vao`; không trộn với dữ liệu mới khi phân tích, tách theo `phien_ban`.

Lịch sử thay đổi: [changelog/](changelog/).
