# Duyệt bài

Giáo viên duyệt bốn nhiệm vụ là điểm chặn của bài (NV06, NV07, NV10, NV11A) và công bố phần chốt của NV03. G20: duyệt ở màn [Bài học](../bai-hoc/README.md) của lớp (bấm "Duyệt" ở dòng em); công bố NV03 ở bài 03 của màn đó.

## Mục đích

Một số bước chỉ nên đi tiếp khi cô đã xem: bản vẽ có làm được không (NV06), cầu đủ điều kiện thử tải chưa (NV07), kế hoạch vòng 2 (NV10), bản vẽ cải tiến (NV11A). Nhiệm vụ sau mở khi cô duyệt nhiệm vụ trước: NV07 sau NV06, NV08 sau NV07, NV11A sau NV10, NV11B sau NV11A.

## Cách hoạt động

- **Nơi duyệt**: Bài học → chọn bài → dòng em có nút "Duyệt" (em chờ duyệt luôn lên đầu, lọc "Cần cô"). Trang chủ và Tổng quan lớp xếp việc duyệt lên đầu vì em đang bị chặn; bấm vào là mở sẵn bài của em.
- **Bài chờ duyệt**: bản mới nhất chưa có quyết định, ghi nộp lần đầu hay nộp lại; khung xử lý hiện đủ nội dung và ảnh.
- **Quyết định**: "Duyệt" (với NV07 là "Đủ điều kiện thử tải") hoặc "Yêu cầu sửa". Yêu cầu sửa bắt buộc ghi nhận xét cần sửa gì. Mỗi bài nộp chỉ quyết định một lần; em sửa thì nộp bản mới và bản mới vào hàng chờ.
- Học sinh có bài bị yêu cầu sửa: thấy nhận xét, được sửa mọi ô (bản đầu vẫn giữ trong mốc), gợi ý mở ngay không chờ ngưỡng thời gian, và mức gợi ý tăng một bậc về phía mở sớm ([gợi ý](../../hoc-sinh/bai-hoc/goi-y.md)).

### Công bố NV03

- Ở bài 03 trong [Bài học](../bai-hoc/README.md), nút "Chiếu dự đoán và công bố cho lớp": giáo viên xem dự đoán NV01 mới nhất của từng em, chọn tối đa hai dự đoán để chiếu (ẩn tên) và viết phần chốt (tối đa 2000 ký tự); có thể công bố từng phần. Học sinh ở màn cần phần chốt thấy nội dung sau khi công bố. Công bố lại là bản mới, bản mới nhất được dùng.

## Giao diện

Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung) với nền sáng, tiêu đề rõ, nút xanh lá và biểu mẫu nhất quán. Bảng rộng cuộn ngang trong vùng riêng trên điện thoại; các thao tác và phân quyền giữ nguyên.

## Vị trí

`server/src/nv.mjs` (`hangChoDuyet`, `duyetNv`), `lop-nv.mjs` (`duDoanCuaLop`, `congBo`), `lop-gv.mjs` (`danhSachTheoBai`: mã bài nộp chờ duyệt của từng em); giao diện `src/components/gv/KhungXuLy.tsx` (trong `src/screens/ManP_BaiHoc.tsx`), `src/components/nv/CongBoNv03.tsx`. Bảng `nv_duyet` (chỉ thêm, một lần mỗi bài), `nv_cong_bo`.

## Giới hạn hiện tại

- Duyệt phải làm ngay trong tiết để em không bị chặn; chưa có thông báo đẩy khi có bài mới.
- Học sinh đang chờ phần chốt NV03 phải bấm "Tải lại".

Lịch sử thay đổi: [changelog/](changelog/).
