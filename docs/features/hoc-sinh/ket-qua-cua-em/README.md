# Kết quả của em

Màn "Kết quả" của học sinh (`/ket-qua`, trước G21 là "Em ở đâu" ở `/tong-quan`): điểm từng phần, nhận xét của cô và em đã đi tới đâu. Màn này **chỉ để xem**; việc cần làm (bài luyện thêm, điều cần để ý) nằm ở [Bài học](../bai-hoc/README.md).

## Mục đích

Cho em xem cô đã chấm gì, được bao nhiêu điểm, và mình đã đi tới đâu, mà không phải đọc bảng số liệu. Tự làm và có xin gợi ý đều là cách học, không hơn kém nhau và không bị trừ điểm.

## Cách hoạt động

Gọn trong khoảng một màn hình điện thoại, một cột, theo [bản thiết kế FE đã duyệt](../README.md#giao-diện-g21):

- **Điểm từng phần**: 4 ô, điểm mỗi phần tối đa 2,5; "–" khi cô chưa xem xong phần đó (chỉ phần cô đã chốt, không hiện tên nhánh). Cách tính: [Chốt chặng](../../giao-vien/chot-chang/README.md).
- **Thầy cô nhận xét**: chỉ các mục đã chấm, bài mới nhất lên trước; mỗi mục có nhãn "Mức x/4" (xanh khi 3–4, vàng khi 1–2), tên mục bằng lời thường (tên ngắn trong `src/data/khbd.ts`), bài nào và lời nhận xét. Chưa chấm bài nào thì một dòng báo "Thầy cô chưa chấm bài nào của em". Phần chưa có điểm ghi "Chưa có điểm"; em chưa xong bài nào thì "Em đã đi tới đâu" là một câu thay cho các thanh 0%. Không hiện mã chỉ báo, không hiện mục chưa chấm.
- **Em đã đi tới đâu**: 4 thanh ngang (Hiểu vấn đề, Tìm hiểu ý tưởng, Chọn và làm cầu, Thử và cải tiến) cho tỉ lệ bài em đã nộp trong số bài em thấy ở mỗi hợp phần A–D, kèm dòng "không phải điểm số". Thay cho biểu đồ mạng nhện; dữ liệu `truc` giữ nguyên.

Mọi con số tiến độ chỉ tính trên các bài em thấy được (bài cô đã mở hoặc em đã làm); không hiện tổng số bài của cả chủ đề.

Đã chuyển sang [Bài học](../bai-hoc/README.md) (G21): **Cần để ý** (các lời nhắc, tối đa 2 dòng; điều kiện nhắc: chưa làm khảo sát; cô yêu cầu sửa bài; bỏ sót bài trước khi làm bài sau; dùng gợi ý ở ≥ 70% bài khi đã nộp ≥ 4; nộp nhanh dưới 1/5 thời lượng dự kiến; tự làm mà cô chấm thấp), **Bài luyện thêm cô giao** (chỉ bản cô đã xác nhận; hướng dẫn, nơi làm, thời lượng, ô viết bài làm tối đa 4000 ký tự; cách sinh: [Chấm](../../giao-vien/cham/README.md#lộ-trình-cá-nhân)), số bài đã làm. Mức mỗi bài cô chấm hiện thêm khi mở lại bài đã làm ("Cô chấm bài này").

## Vị trí

- Máy chủ: `server/src/tong-quan.mjs` (radar `truc`, nhắc), `chot.mjs` (`diemCongBo`), `lo-trinh.mjs` (`loTrinhCuaEm`, `nopBaiLam`), `danh-gia.mjs` (`hoSoCuaHocSinh`).
- Giao diện: `src/screens/ManJ_TongQuan.tsx`; bài luyện thêm `src/components/hoso/LoTrinhCaNhan.tsx` (dùng ở Bài học).
- API: `/api/tong-quan/cua-toi`, `/api/ho-so/cua-toi`, `/api/lo-trinh/*` ([bảng route](../../../modules/api/api.md)).

## Giới hạn hiện tại

- Đường dẫn cũ `/tong-quan` vẫn mở màn này.
- Mức cô chấm gắn theo chỉ báo, không theo bài; ở Kết quả mỗi mục ghi bài mang minh chứng của chỉ báo đó.

Lịch sử thay đổi: [changelog/](changelog/).
