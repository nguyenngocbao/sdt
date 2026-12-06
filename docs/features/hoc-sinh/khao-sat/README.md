# Khảo sát đầu vào

18 câu về động cơ học tập, làm một lần trước nhiệm vụ đầu tiên, dùng để chọn lúc mở gợi ý ban đầu cho từng em.

## Mục đích

Em tự tin thấp cần gợi ý sớm hơn; em tự tin và thấy chủ đề có giá trị nên được tự vật lộn lâu hơn. Khảo sát cho hệ thống điểm xuất phát đó trước khi có bài làm nào. Kết quả không dùng để xếp loại.

## Khái niệm chính

- **Nguồn**: 18 câu chọn từ phần động cơ của thang MSLQ (Pintrich và cs., 1991), dịch và chỉnh lời cho học sinh lớp 10. Phiên bản: `mslq-1991-dong-co-vi-v0.1-chua-tham-dinh`.
- **Thang**: Likert 1–7, chỉ có nhãn ở hai đầu ("Hoàn toàn không đúng với em" … "Hoàn toàn đúng với em"). Giữ đúng 7 mức và nhãn hai đầu để dữ liệu so được với nghiên cứu gốc.
- **Ba thang con**: mục tiêu nội tại (4 câu), giá trị nhiệm vụ (6 câu), tự hiệu quả (8 câu). Điểm thang con là trung bình các câu của nó.
- **Mức hỗ trợ ban đầu**:
  - `NHIEU` (mở gợi ý sớm): tự hiệu quả ≤ 3,5.
  - `IT` (mở muộn): tự hiệu quả ≥ 5,5 và giá trị ≥ 4.
  - `VUA`: các trường hợp còn lại.

## Cách hoạt động

1. Màn [Bài học](../bai-hoc/README.md) thấy em chưa có khảo sát thì hiện khảo sát thay cho danh sách nhiệm vụ. Máy chủ cũng chặn: bắt đầu nhiệm vụ hay xin gợi ý khi chưa khảo sát trả `412 CAN_KHAO_SAT`.
2. Em trả lời đủ 18 câu rồi gửi; thiếu câu hoặc giá trị ngoài 1–7 trả 400.
3. Máy chủ tính điểm thang con và mức hỗ trợ, ghi một dòng vào `khao_sat_dau_vao`. Bản mới nhất được dùng.
4. Mức hỗ trợ sau đó có thể tăng khi giáo viên yêu cầu sửa bài: xem [Gợi ý hệ thống](../bai-hoc/goi-y.md).

## Giao diện

Theo bản thiết kế (G21): thanh tiến độ "n/18 câu" dính trên cùng, một dòng nói không có đúng sai và ý nghĩa thang 1–7; mỗi câu một thẻ, chữ 16px, 7 ô mức cao 44px chia đều một hàng; thanh đáy một nút ("Còn n câu" xám khi chưa đủ, "Xong, vào bài học" khi đủ). Ẩn thanh tab đáy trong lúc làm. Giữ đủ 7 mức, nhãn hai đầu, thứ tự câu và điều kiện trả lời đủ.

## Vị trí

- Câu hỏi, cách tính, ngưỡng: `server/src/khao-sat.mjs` ([module luật](../../../modules/luat/README.md)).
- Giao diện: `src/components/nv/KhaoSat.tsx`, hiện trong `src/screens/ManI_BaiHoc.tsx`.
- API: `GET/POST /api/khao-sat` ([bảng route](../../../modules/api/api.md)); bảng `khao_sat_dau_vao`.

## Giới hạn hiện tại

- Bản dịch và hai ngưỡng 3,5 / 5,5 là giả thuyết, chưa thẩm định và chưa chạy thử với học sinh.
- Khảo sát nằm trong một trang dài 18 câu, mỗi câu có 7 mức; không chia trang.

Lịch sử thay đổi: [changelog/](changelog/).
