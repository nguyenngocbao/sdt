# Gợi ý hệ thống

Câu gợi mở soạn sẵn cho từng nhiệm vụ, chọn theo luật, chỉ mở khi em đã tự thử và đã qua một phần thời lượng phù hợp với em. Không gọi mô hình AI nào ([ADR 0002](../../../decisions/0002-goi-y-theo-luat-khong-goi-ai.md)).

## Thời điểm mở

Em xin gợi ý (bấm nút, hoặc đồng ý khi hệ thống hỏi) thì máy chủ kiểm theo thứ tự:

1. Đã làm [khảo sát](../khao-sat/README.md); nếu chưa: `412 CAN_KHAO_SAT`.
2. Lớp không phải [lớp đối chứng](../../giao-vien/lop-hoc/README.md); nếu là: `403 LOP_DOI_CHUNG`.
3. **Đã tự thử**: có mốc, đã từng nộp nhiệm vụ này, hoặc nháp có ít nhất một ô có nội dung; nếu chưa: `409 CHUA_THU`.
4. **Đã qua ngưỡng thời gian** kể từ sự kiện `BAT_DAU` của lượt làm hiện tại; nếu chưa: `409 CHUA_DEN_LUC` kèm số phút còn lại. Bỏ qua điều kiện này khi bài vừa bị cô yêu cầu sửa.

Ngưỡng (phút) = thời lượng dự kiến của nhiệm vụ × 0,45 × hệ số mức hỗ trợ:

| Mức hỗ trợ | Hệ số | Ví dụ NV03 (45 phút) |
|---|---|---|
| `NHIEU` (mở sớm) | 0,6 | 12,2 phút |
| `VUA` | 1 | 20,3 phút |
| `IT` (mở muộn) | 1,3 | 26,3 phút |

Mức hỗ trợ của em = mức từ khảo sát; nếu có nhiệm vụ đang bị cô yêu cầu sửa thì tăng một mức về phía mở sớm. Chưa khảo sát thì coi là `VUA`. Thời lượng từng nhiệm vụ: [bảng nhiệm vụ](README.md#khái-niệm-chính).

Đủ điều kiện thì máy chủ trả câu gợi ý kế tiếp trong danh sách của nhiệm vụ (lần 1 lấy câu 1, lần 2 câu 2…, hết danh sách thì giữ câu cuối) và ghi sự kiện `XIN_GOI_Y`.

## Các dạng gợi ý khác

- **Hỏi khi dừng lâu**: ở một số nhiệm vụ, giao diện hỏi "Em cần một gợi ý không?" khi em không thao tác 90 giây và đã qua ngưỡng; chọn "Em đang suy nghĩ" thì 5 phút sau mới hỏi lại. Hỏi không phải là xin; chỉ khi em chọn nhận mới ghi `XIN_GOI_Y`.
- **Gợi mở NV01**: câu hỏi theo đúng chữ em viết trong giả thuyết, tự hiện như một bước của bài. Không tính là xin gợi ý; lần đầu hiện được ghi riêng sự kiện `XEM_GOI_MO`.
- **Phản hồi tự kiểm** (NV02, NV04): câu nhắc theo từng câu còn nhầm. Lớp đối chứng chỉ thấy đúng/sai, không thấy câu nhắc.
- **Đề xuất thử thách NV10** theo số liệu thử tải của em; lớp đối chứng không thấy.

## Bối cảnh tự làm / có hỗ trợ

Bài nộp có `so_goi_y` = số lần `XIN_GOI_Y` trong lượt làm dẫn tới lần nộp đó. `so_goi_y > 0` là **có hỗ trợ**, bằng 0 là **tự làm**. Đây là nguồn của bối cảnh khi [chấm chỉ báo](../../giao-vien/cham/README.md) và của "% có gợi ý" trên radar. Tự làm và có hỗ trợ đều là cách học, không hơn kém nhau; xin gợi ý không bị trừ điểm.

## Vị trí

- Ngưỡng, hệ số, luật mức hỗ trợ, điều kiện xin: `server/src/nv.mjs` (`TI_LE_NGUONG`, `HE_SO_MUC`, `mucHoTro`, `xinGoiY`).
- Nội dung câu gợi ý từng nhiệm vụ: `server/src/nv-man.mjs`.
- Hỏi khi dừng lâu, hiện gợi ý: `src/components/hs/Wizard.tsx`.
- Bảng `nv_su_kien`; nơi đặt luật: [module luật](../../../modules/luat/README.md).

## Giới hạn hiện tại

- Các số 0,45, hệ số mức và ngưỡng 90 giây là giả thuyết, cần chạy thử với học sinh.
- [Chốt chặng](../../giao-vien/chot-chang/README.md) đã khai báo hệ số mở gợi ý theo nhánh (Củng cố 0,6 / Chuẩn 1 / Mở rộng 1,3) nhưng **chưa áp dụng**: thời điểm mở gợi ý hiện chỉ theo khảo sát và yêu cầu sửa.
