# Đánh giá theo chỉ báo

Giáo viên chấm 12 chỉ báo lõi theo mức M1–M4 trên bài nộp nhiệm vụ; học sinh thấy bức tranh của mình ở màn "Em ở đâu".

## Mục đích

Đánh giá năng lực thiết kế theo chỉ báo, gắn với bằng chứng cụ thể trong bài, và giữ phân biệt mức đạt được khi tự làm hay khi có hỗ trợ. Đây là đầu vào cho [lộ trình cá nhân](../lo-trinh/README.md) và [chốt chặng](../chot-chang/README.md).

## Khái niệm chính

- **Hợp phần**: A Xác định vấn đề và yêu cầu thiết kế; B Nghiên cứu kiến thức và phát triển giải pháp; C Đánh giá, lựa chọn, hiện thực hóa giải pháp; D Kiểm thử, đánh giá và cải tiến thiết kế.
- **12 chỉ báo lõi và nhiệm vụ mang minh chứng**:

  | Chỉ báo | NV | Chỉ báo | NV | Chỉ báo | NV |
  |---|---|---|---|---|---|
  | A2.3 | NV01 | B2.3 | NV05 | D2.3 | NV09 |
  | B1.2 | NV02 | C1.3 | NV06 | D3.2 | NV11A |
  | B1.3 | NV03 | C3.1 | NV07 | D3.4 | NV12 |
  | B2.1 | NV05 | D1.2 | NV08 | D4.2 | NV12 |

  Tên và mô tả mức của từng chỉ báo nằm trong `src/data/khbd.ts` và `src/data/rubric.ts`.
- **Mức** M1–M4, chỉ giáo viên đặt, bắt buộc ghi lí do (căn cứ trong bài) và phiên bản bảng mô tả mức.
- **Bối cảnh**: máy chủ tự ghi `DOC_LAP` (tự làm) hoặc `CO_HO_TRO` theo số lần xin gợi ý của bài được chấm, xem [Gợi ý hệ thống](../nhiem-vu/goi-y.md#bối-cảnh-tự-làm--có-hỗ-trợ).
- **Trạng thái một ô** (học sinh × chỉ báo), luôn tính lại, không lưu:
  - `CHUA_CO_CO_HOI`: em chưa tới nhiệm vụ mang chỉ báo.
  - `THIEU_MINH_CHUNG`: em đã làm nhiệm vụ sau nhưng chưa nộp nhiệm vụ này.
  - `CHO_GV`: có bài mới chưa được chấm (nộp lại sau lần chấm cũ cũng về trạng thái này).
  - `DOC_LAP` / `CO_HO_TRO`: đã chấm trên bài mới nhất.

## Cách hoạt động

1. Màn **Chấm** (giáo viên) chọn em, xem mọi bài nộp kèm nhận xét duyệt, thẻ "Điểm theo chặng" và từng chỉ báo.
2. Giáo viên chấm một chỉ báo trên **bản mới nhất** của nhiệm vụ mang chỉ báo đó; chấm trên bản cũ trả 409. Chấm lại là dòng mới, trỏ về lần chấm trước (`thay_the_cho`); lịch sử giữ đủ.
3. Màn **Em ở đâu** (học sinh) gồm:
   - Radar 4 hợp phần: tỉ lệ nhiệm vụ đã nộp, % bài nộp có gợi ý, mức trung bình giáo viên chấm.
   - Tự làm / có hỗ trợ, mức gợi ý hiện tại và lý do.
   - Lời nhắc: chưa khảo sát, bài cần sửa, bỏ sót nhiệm vụ, dùng gợi ý ở ≥ 70% bài (khi đã nộp ≥ 4), nộp nhanh dưới 1/5 thời lượng, tự tin cao nhưng tự kiểm NV02 sai nhiều.
   - Tối đa 3 chỉ báo cần cải thiện (mức 1–2), điểm các chặng đã chốt, lộ trình được giao, bảng mức đã chấm.

## Vị trí

- Danh sách chỉ báo ↔ nhiệm vụ, tên hợp phần: `server/src/chi-bao.mjs`.
- Chấm và trạng thái: `server/src/danh-gia.mjs`. Tổng quan học sinh: `server/src/tong-quan.mjs`.
- Giao diện: `src/screens/ManE_Cham.tsx`, `src/screens/ManJ_TongQuan.tsx`, `src/components/hoso/` (`ChiBaoUi.tsx`, `hoSo.ts`), `src/components/nv/Radar.tsx`.
- Bảng: `danh_gia_nv` (chỉ thêm).

## Quan hệ với đơn vị khác

- Chấm trên bài nộp của [nhiệm vụ](../nhiem-vu/README.md).
- Mức đã chấm là đầu vào của [lộ trình cá nhân](../lo-trinh/README.md) và điểm, nhánh ở [chốt chặng](../chot-chang/README.md).

## Giới hạn hiện tại

- Ánh xạ chỉ báo → nhiệm vụ và bảng mô tả mức là đề xuất, cần giáo viên và cô Phương xác nhận.
- Các ngưỡng lời nhắc (70%, 1/5 thời lượng, tự tin ≥ 4) là giả thuyết.
