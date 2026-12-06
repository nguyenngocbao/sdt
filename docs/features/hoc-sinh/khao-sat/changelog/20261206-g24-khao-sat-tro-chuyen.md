# G24 — Khảo sát đầu vào dạng trò chuyện

## Thay đổi

- 18 câu Likert 1–7 (MSLQ dịch) thành 5 câu, mỗi câu 4 đáp án viết riêng; điểm ngầm 1/3/5/7 chỉ ở máy chủ.
- Giao diện trò chuyện với "Bạn đồng hành", câu hỏi chữ đậm, không dùng emoji.
- `KHAO_SAT_PHIEN_BAN` = `tu-bien-soan-v0.3-chua-tham-dinh`. API `GET /api/khao-sat` trả `dap_an` thay `thang_diem`; `POST` nhận chỉ số 0–3.
- Hồ sơ học sinh (GV) chỉ hiện "muốn hiểu sâu" khi dữ liệu cũ có.

## Giữ nguyên

Cách chọn mức hỗ trợ NHIEU/VUA/IT và ngưỡng; chặn 412 khi chưa khảo sát.

## Chưa xác minh

Độ giá trị của bộ câu mới; cần giáo viên hướng dẫn duyệt lời câu hỏi.
