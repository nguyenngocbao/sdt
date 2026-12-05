# Em ở đâu

Màn tổng quan của học sinh (`/tong-quan`): em đã đi tới đâu, học thế nào, chỗ nào cần cải thiện, điểm các chặng đã chốt và lộ trình cô giao.

## Mục đích

Cho em tự nhìn được tiến trình và cách mình học (tự làm hay có gợi ý), và nhận việc luyện thêm đúng chỗ còn yếu. Tự làm và có gợi ý đều là cách học, không hơn kém nhau.

## Cách hoạt động

Đầu trang có lời chào và ba số liệu từ API: số bài đã nộp, số nhiệm vụ tự làm và số nhiệm vụ có gợi ý. Các thẻ dùng nền sáng, xanh lá cho tiến độ và tím cho hỗ trợ; số liệu trống không thay bằng dữ liệu minh họa.

Mọi con số tiến độ chỉ tính trên các bài em thấy được (bài cô đã mở hoặc em đã làm); không hiện tổng số bài của cả chủ đề. Màn gồm các thẻ, xếp một cột trên điện thoại:

- **Bản đồ học tập**: radar 4 hợp phần (A Vấn đề, B Giải pháp, C Chế tạo, D Cải tiến) với ba lớp: tỉ lệ bài đã nộp trong số bài em thấy của hợp phần, % bài nộp có gợi ý, mức trung bình cô đã chấm (trên 4). Trên hình chỉ ghi mã và %, tên hợp phần ở chú giải; bảng bên dưới ghi số liệu từng hợp phần.
- **Em đã học thế nào**: số nhiệm vụ tự làm / có gợi ý, mức gợi ý hiện tại và lý do (xem [gợi ý](../bai-hoc/goi-y.md#thời-điểm-mở)).
- **Lời nhắc** (khi có): chưa làm khảo sát; nhiệm vụ cô yêu cầu sửa; bỏ sót nhiệm vụ trước khi làm nhiệm vụ sau; dùng gợi ý ở ≥ 70% bài khi đã nộp ≥ 4; nộp nhanh dưới 1/5 thời lượng dự kiến; tự tin ≥ 4/5 ở NV01 nhưng tự kiểm NV02 đúng ≤ 1 câu.
- **Cần cải thiện**: tối đa 3 chỉ báo đang ở mức 1–2, kèm lí do cô ghi.
- **Điểm theo chặng**: chỉ các chặng cô đã chốt; điểm từng chặng (tối đa 2,5), cộng dồn, điểm chủ đề khi đủ 4 chặng. Không hiện tên nhánh hay số chặng còn lại. Cách tính: [Chốt chặng](../../giao-vien/chot-chang/README.md#khái-niệm-chính).
- **Lộ trình của em**: chỉ bản cô đã xác nhận; mỗi bài luyện có hướng dẫn, nơi làm, thời lượng, ô viết bài làm (tối đa 4000 ký tự) và các bài em đã gửi. Cách sinh lộ trình: [Chấm](../../giao-vien/cham/README.md#lộ-trình-cá-nhân).
- **Mức thầy cô đã chấm**: 12 chỉ báo theo hợp phần, trạng thái, mức, bối cảnh.

## Vị trí

- Máy chủ: `server/src/tong-quan.mjs` (radar, nhắc), `chot.mjs` (`diemCongBo`), `lo-trinh.mjs` (`loTrinhCuaEm`, `nopBaiLam`), `danh-gia.mjs` (`hoSoCuaHocSinh`).
- Giao diện: `src/screens/ManJ_TongQuan.tsx`, `src/components/nv/Radar.tsx`, `src/components/hoso/LoTrinhCaNhan.tsx`, `ChiBaoUi.tsx`.
- API: `/api/tong-quan/cua-toi`, `/api/ho-so/cua-toi`, `/api/lo-trinh/*` ([bảng route](../../../modules/api/api.md)).

## Giới hạn hiện tại

- Các ngưỡng lời nhắc (70%, 1/5 thời lượng, tự tin ≥ 4) là giả thuyết.
- Học sinh [lớp đối chứng](../../giao-vien/lop-hoc/README.md) không bao giờ thấy điểm chặng, vì lớp này không ghi được chốt.
- Cô chưa phản hồi được bài làm lộ trình trong hệ thống.

Lịch sử thay đổi: [changelog/](changelog/).
