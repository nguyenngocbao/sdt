# Duyệt bài (màn "Cần xử lý")

Giáo viên duyệt bốn nhiệm vụ là điểm chặn của bài (NV06, NV07, NV10, NV11A) và công bố phần chốt của NV03. G19: hàng chờ duyệt là tab đầu của màn **Cần xử lý** (tab thứ hai là hàng chờ chấm); công bố NV03 chuyển sang dòng NV03 ở [Lộ trình bài](../lo-trinh-bai/README.md).

## Mục đích

Một số bước chỉ nên đi tiếp khi cô đã xem: bản vẽ có làm được không (NV06), cầu đủ điều kiện thử tải chưa (NV07), kế hoạch vòng 2 (NV10), bản vẽ cải tiến (NV11A). Nhiệm vụ sau mở khi cô duyệt nhiệm vụ trước: NV07 sau NV06, NV08 sau NV07, NV11A sau NV10, NV11B sau NV11A.

## Cách hoạt động

- **Màn Cần xử lý** (`/giaovien/can-xu-ly`): tab "Duyệt bài (n)" và tab "Chờ chấm (n)". Số trên menu là tổng hai hàng.
- **Hàng chờ duyệt**: các bài đang chờ duyệt của lớp, ghi nộp lần đầu hay nộp lại; mỗi bài hiện đủ nội dung và ảnh.
- **Hàng chờ chấm**: các em có chỉ báo ở trạng thái chờ chấm, mỗi chỉ báo một nút (kèm nhiệm vụ, nhãn "chấm lại" nếu em nộp lại sau lần chấm cũ). Bấm vào mở hồ sơ em ở tab Chấm chỉ báo với chỉ báo đó mở sẵn ([Chấm](../cham/README.md)).
- **Quyết định**: "Duyệt" (với NV07 là "Đủ điều kiện thử tải") hoặc "Yêu cầu sửa". Yêu cầu sửa bắt buộc ghi nhận xét cần sửa gì. Mỗi bài nộp chỉ quyết định một lần; em sửa thì nộp bản mới và bản mới vào hàng chờ.
- Học sinh có bài bị yêu cầu sửa: thấy nhận xét, được sửa mọi ô (bản đầu vẫn giữ trong mốc), gợi ý mở ngay không chờ ngưỡng thời gian, và mức gợi ý tăng một bậc về phía mở sớm ([gợi ý](../../hoc-sinh/bai-hoc/goi-y.md)).

### Công bố NV03

- Ở dòng NV03 của [Lộ trình bài](../lo-trinh-bai/README.md), nút "Công bố": giáo viên xem dự đoán NV01 mới nhất của từng em, chọn tối đa hai dự đoán để chiếu (ẩn tên) và viết phần chốt (tối đa 2000 ký tự); có thể công bố từng phần. Học sinh ở màn cần phần chốt thấy nội dung sau khi công bố. Công bố lại là bản mới, bản mới nhất được dùng.

## Giao diện

Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung) với nền sáng, tiêu đề rõ, nút xanh lá và biểu mẫu nhất quán. Bảng rộng cuộn ngang trong vùng riêng trên điện thoại; các thao tác và phân quyền giữ nguyên.

## Vị trí

`server/src/nv.mjs` (`hangChoDuyet`, `duyetNv`), `lop-nv.mjs` (`duDoanCuaLop`, `congBo`); giao diện `src/screens/ManM_DuyetBai.tsx` (Cần xử lý: hai tab), `src/components/nv/CongBoNv03.tsx` (đặt trong `ManP_LoTrinhBai.tsx`); số đếm từ `server/src/viec-can-lam.mjs`. Bảng `nv_duyet` (chỉ thêm, một lần mỗi bài), `nv_cong_bo`.

## Giới hạn hiện tại

- Duyệt phải làm ngay trong tiết để em không bị chặn; chưa có thông báo đẩy khi có bài mới.
- Học sinh đang chờ phần chốt NV03 phải bấm "Tải lại".

Lịch sử thay đổi: [changelog/](changelog/).
