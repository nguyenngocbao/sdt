# Hôm nay

Màn mặc định của cổng giáo viên: gom việc cần làm ở lớp đang chọn, mỗi mục dẫn thẳng tới chỗ xử lý. Số trên menu lấy từ cùng dữ liệu.

## Mục đích

Trước G19, muốn biết còn việc gì cô phải mở từng màn: Duyệt bài, Chấm (từng em), Chốt chặng (từng tab). Màn này trả lời "hôm nay cần làm gì" trong một lần nhìn, xếp việc chặn học sinh đi tiếp lên trước.

## Cách hoạt động

Bốn ô, mỗi ô có số đếm và nút đi tới chỗ xử lý:

| Ô | Đếm gì | Đi tới |
|---|---|---|
| Bài chờ duyệt | Bài nộp mới nhất của NV cần duyệt mà cô chưa quyết định (giống [hàng chờ duyệt](../duyet-bai/README.md)) | [Cần xử lý](../duyet-bai/README.md), tab Duyệt bài |
| Chỉ báo chờ chấm | Ô em × chỉ báo ở trạng thái `CHO_GV` ([Chấm](../cham/README.md#khái-niệm-chính)), gom theo em | Hồ sơ em, tab Chấm chỉ báo; hoặc tab Chờ chấm |
| Chốt tới lúc | Mỗi chốt: số em đã nộp nhiệm vụ mốc mà chưa được chốt | [Bảng chốt](../chot-chang/README.md) của chốt đó |
| Bài đang mở cho lớp | Số bài đang mở / 13, bài nên mở tiếp (nút mở ngay) | [Lộ trình bài](../lo-trinh-bai/README.md) |

- **Nhiệm vụ mốc của chốt**: chốt nhanh sau NV02 (tự kiểm lần đầu); C1, C2, C3, chốt cuối sau nhiệm vụ cuối của chặng (NV04, NV06, NV09, NV12), lấy từ `CHANG` trong `luat-chot.mjs`. Đây chỉ là gợi ý "tới lúc", không đổi luật chốt hay mở chặng.
- Lớp đối chứng không có ô chốt (không chốt nhánh).
- Không có việc nào thì hiện "Không có việc tồn đọng".
- **Số trên menu**: "Cần xử lý" = bài chờ duyệt + chỉ báo chờ chấm; "Lộ trình bài" = số chốt đang có em tới lúc. Tải lại khi đổi màn, đổi lớp, hoặc khi một màn vừa duyệt, chấm, chốt, mở bài (sự kiện `sdt:viec-doi`).

## Giao diện

Lưới hai cột trên màn rộng, một cột trên màn hẹp; số đếm màu vàng khi là việc chặn học sinh. Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung).

## Vị trí

`server/src/viec-can-lam.mjs` (`viecCanLam`, `tomTatChot`, `NV_TOI_LUC_CHOT`), API `GET /api/gv/viec-can-lam` ([bảng route](../../../modules/api/api.md)); giao diện `src/screens/ManT_HomNay.tsx`, số trên menu ở `src/components/layout/Shell.tsx` (`useViecCanLam`). Không có bảng mới; mọi số đếm tính lại mỗi lần gọi.

## Giới hạn hiện tại

- Đếm chỉ báo chờ chấm tính lại cho từng em mỗi lần gọi; với lớp vài chục em thì đủ nhanh, lớp rất đông có thể cần gộp truy vấn.
- Không tự cập nhật khi học sinh vừa nộp; đổi màn hoặc tải lại để thấy số mới.

Lịch sử thay đổi: [changelog/](changelog/).
