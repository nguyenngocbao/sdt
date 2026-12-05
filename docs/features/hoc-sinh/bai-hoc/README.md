# Bài học

Học sinh làm 12 nhiệm vụ của chủ đề cầu giấy theo 4 chặng, mỗi nhiệm vụ là chuỗi màn; hệ thống tự lưu nháp, giữ bản đầu ở các mốc.

## Mục đích

Chia bài thiết kế thành các bước nhỏ để em làm được trên điện thoại, cả ở nhà lẫn trên lớp, và ghi lại đúng em đã nghĩ gì trước và sau khi nhận hỗ trợ. Bản đầu (dự đoán, giả thuyết, tự kiểm lần đầu) là minh chứng cho nghiên cứu nên không sửa được.

## Khái niệm chính

| NV | Tên | Làm ở đâu | Dự kiến (phút) | Cô duyệt | Mở khi cô đã duyệt | Hợp phần |
|---|---|---|---|---|---|---|
| NV01 | Thử thách cây cầu 30 cm | Ở nhà | 15 | | | A |
| NV02 | Giải mã: vì sao cùng lượng giấy, chịu tải khác nhau? | Ở nhà | 20 | | | B |
| NV03 | Đi tìm bằng chứng cho dự đoán | Trên lớp | 45 | | | B |
| NV04 | Một phút giải thích, một bước chuẩn bị | Ở nhà | 20 | | | B |
| NV05 | Hai phương án, một lựa chọn có lí do | Ở nhà | 20 | | | B |
| NV06 | Hội đồng thiết kế: phương án nào đáng thử? | Trên lớp | 45 | Có | | C |
| NV07 | Xưởng cầu giấy: làm theo bản vẽ | Trên lớp | 45 | Có | NV06 | C |
| NV08 | Phòng thử tải: bằng chứng nói gì? | Trên lớp | 45 | | NV07 | D |
| NV09 | Hội chẩn kết cấu và đánh giá vòng 1 | Trên lớp | 25 | | | D |
| NV10 | Chọn thử thách thích ứng vòng 2 | Trên lớp | 20 | Có | | D |
| NV11A | Bản vẽ cải tiến (trước khi chế tạo) | Ở nhà | 20 | Có | NV10 | D |
| NV11B | Chế tạo và thử lại vòng 2 | Ở nhà | 60 | | NV11A | D |
| NV12 | Báo cáo: điều gì thực sự làm cầu khỏe hơn? | Ở nhà | 30 | | | D |

Thời lượng là ước tính theo nguyên mẫu, dùng để tính lúc mở gợi ý; cần chỉnh theo KHBD và đo thử. Chặng nào gồm nhiệm vụ nào: [Chốt chặng](../../giao-vien/chot-chang/README.md#khái-niệm-chính).

- **Màn và bước**: mỗi nhiệm vụ là chuỗi màn, gom thành vài bước hiện trên thanh bước. Một màn gồm các khối: ô nhập (chữ, số, chọn, bảng lần thử, ảnh, khung vẽ), chữ, nhắc, hình, xem lại bài trước, gợi mở, gợi ý, kết quả tự kiểm, bản của bạn để góp ý, phần cô chốt, so sánh hai lần thử.
- **Trạng thái nhiệm vụ**: `CHUA_NOP` (chưa làm / đang làm), `DA_NOP` (không cần duyệt), `CHO_DUYET`, `DA_DUYET`, `CAN_SUA`.
- **Tự kiểm** (NV02, NV04): câu trắc nghiệm máy chủ chấm; thứ tự lựa chọn được xáo cố định theo từng học sinh. Tự kiểm không tính điểm.
- **Góp ý bạn** (NV06, NV09, NV12): em xem sản phẩm ẩn tên của một bạn cùng lớp và góp ý; bạn đó thấy góp ý ở màn sau. Sản phẩm là bài nộp mới nhất, chưa nộp thì lấy mốc; riêng NV06 luôn dùng bản vẽ lần 1.
- **Phần cô chốt NV03**: màn cần phần chốt chờ đến khi cô [công bố](../../giao-vien/duyet-bai/README.md).
- **Đề xuất thử thách NV10**: máy chủ chọn thử thách vòng 2 theo số liệu thử tải NV08, NV09 của chính em; em có quyền chọn khác.

## Cách hoạt động

**Danh sách**
- Lần đầu vào, em làm [khảo sát](../khao-sat/README.md) trước khi thấy danh sách.
- Thẻ đầu trang chào em, ghi thử thách, "Việc tiếp theo" kèm nút rộng cả màn (Bắt đầu / Làm tiếp / Sửa theo nhận xét), thanh tiến độ 4 chặng và mức gợi ý của em.
- Mỗi chặng là một thẻ gập: chặng đang làm mở sẵn, chặng đã xong thu gọn, chặng chưa mở chỉ là một dòng "Mở khi cô xem xong chặng trước". Em xong sớm thấy "chờ cô xem bài để mở chặng N".
- Mỗi nhiệm vụ một dòng chạm được cả dòng: tên, mã, nơi làm, thời lượng, cần cô duyệt, chip tự làm / có gợi ý, trạng thái; nhiệm vụ còn khoá có biểu tượng khoá và lý do.

**Làm một nhiệm vụ**
1. Mở nhiệm vụ: máy chủ kiểm khảo sát đã làm, chặng đã mở, nhiệm vụ trước đã được duyệt (nếu cần). Chưa đủ thì hiện khoá kèm lý do.
2. Lần đầu mở ghi sự kiện bắt đầu (mốc tính thời gian cho [gợi ý](goi-y.md)).
3. Em gõ: sau 1,2 giây ngừng gõ, nháp lưu lên máy chủ và hiện "Đã tự lưu hh:mm". Mất mạng thì hiện "chưa lưu được"; mở lại vào đúng màn đang làm.
4. Qua màn khoá: câu trả lời của màn đó thành mốc, không sửa được nữa (trừ khi cô yêu cầu sửa cả bài).
5. Màn cuối nộp bài. Nộp lại tạo bản mới; bấm gửi hai lần không tạo bản trùng. Ảnh tự thu nhỏ cạnh dài còn 1000 px; mỗi ảnh tối đa 450 KB, mỗi bài 4 MB (JPEG/PNG/WebP).
6. Nhiệm vụ cần duyệt chuyển "Chờ cô duyệt"; khi đó và khi đã duyệt thì không nộp lại được. Cô yêu cầu sửa thì em sửa và nộp bản mới.
7. Thanh nút Quay lại / đi tiếp dính đáy màn hình, ngay trên thanh tab. Nút "Danh sách" (hoặc chạm lại tab Bài học) về danh sách.

## Vị trí

- Nội dung từng nhiệm vụ: `server/src/nv-man.mjs`. Luật làm bài, lưu, nộp: `server/src/nv.mjs`. Góp ý bạn: `server/src/lop-nv.mjs`.
- Giao diện: `src/screens/ManI_BaiHoc.tsx` (danh sách), `src/components/hs/Wizard.tsx` (làm từng màn), `O.tsx` (ô nhập), `SoDo.tsx` (khung vẽ).
- Bảng `nv_nhap`, `nv_moc`, `nv_nop`, `nv_su_kien`, `nv_gop_y`. Code: [module API](../../../modules/api/README.md), [module web](../../../modules/web/README.md), [module luật](../../../modules/luat/README.md).

## Quan hệ với chức năng khác

- Giáo viên theo dõi ở [Tiến độ lớp](../../giao-vien/tien-do-lop/README.md), duyệt ở [Duyệt bài](../../giao-vien/duyet-bai/README.md), chấm chỉ báo trên bài nộp ở [Chấm](../../giao-vien/cham/README.md).
- [Chốt chặng](../../giao-vien/chot-chang/README.md) mở hoặc khoá nhiệm vụ theo chặng, và dùng tự kiểm NV02 lần đầu, giả thuyết NV01 cho chốt nhanh.
- [Lớp đối chứng](../../giao-vien/lop-hoc/README.md) làm cùng nhiệm vụ nhưng không có gợi ý, câu nhắc tự kiểm và đề xuất NV10.

## Giới hạn hiện tại

- Chưa có chế độ ngoại tuyến; màn chờ cô công bố NV03 và màn chờ góp ý không tự cập nhật (có nút Tải lại).
- Em nộp đầu tiên có thể không có bạn nào để góp ý; hệ thống cho đi tiếp.
- Dùng chung máy phải bấm đăng xuất.
- Nhánh giáo viên chọn ở chốt chưa làm thay đổi nhiệm vụ của em.
- Cần cô Phương rà soát trước khi dạy: 5 câu tự kiểm NV04, rubric NV09/NV12 (bản nháp), các câu gợi ý, hình minh hoạ. Mọi nhiệm vụ đang là cá nhân, chưa có phần nộp chung của nhóm.

## Tài liệu trong thư mục này

- [Gợi ý hệ thống](goi-y.md): khi nào gợi ý mở, các dạng gợi ý, bối cảnh tự làm / có hỗ trợ.
- [changelog/](changelog/): lịch sử thay đổi.
