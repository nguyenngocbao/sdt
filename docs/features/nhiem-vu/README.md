# Nhiệm vụ

Học sinh làm 12 nhiệm vụ của chủ đề cầu giấy theo từng màn; hệ thống tự lưu nháp, giữ bản đầu ở các mốc, giáo viên duyệt các nhiệm vụ cần duyệt.

## Mục đích

Chia bài thiết kế thành các bước nhỏ để em làm được trên điện thoại, cả ở nhà lẫn trên lớp, và để hệ thống ghi lại đúng em đã nghĩ gì trước và sau khi nhận hỗ trợ. Bản đầu (dự đoán, giả thuyết, tự kiểm lần đầu) là minh chứng cho nghiên cứu nên không sửa được.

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

Thời lượng là ước tính theo nguyên mẫu, dùng để tính lúc mở gợi ý; cần chỉnh theo KHBD và đo thử. Nhiệm vụ còn bị khoá theo chặng: xem [Chốt chặng](../chot-chang/README.md).

- **Màn và bước**: mỗi nhiệm vụ là chuỗi màn; các màn gom thành vài bước hiện trên thanh bước. Một màn gồm các khối: ô nhập, chữ, nhắc, hình, xem lại bài trước, gợi mở, gợi ý, kết quả tự kiểm, bản của bạn để góp ý, phần cô chốt, so sánh hai lần thử…
- **Trạng thái nhiệm vụ**: `CHUA_NOP`, `DA_NOP` (không cần duyệt), `CHO_DUYET`, `DA_DUYET`, `CAN_SUA`.
- **Tự kiểm** (NV02, NV04): câu trắc nghiệm máy chủ chấm; thứ tự lựa chọn được xáo cố định theo từng học sinh. Tự kiểm không tính điểm.
- **Góp ý bạn** (NV06, NV09, NV12): em xem sản phẩm ẩn tên của một bạn cùng lớp và góp ý; bạn đó thấy góp ý ở màn sau. Sản phẩm là bài nộp mới nhất, chưa nộp thì lấy mốc; riêng NV06 luôn dùng bản vẽ lần 1.
- **Công bố NV03**: giáo viên chiếu hai dự đoán ẩn tên và công bố phần chốt; màn cần phần chốt chờ đến khi cô công bố.
- **Đề xuất thử thách NV10**: máy chủ chọn thử thách vòng 2 theo số liệu thử tải NV08, NV09 của chính em; em có quyền chọn khác.
- **Nhóm**: tên nhóm của học sinh (xem [Quản lý lớp](../quan-ly-lop/README.md)); mọi bài vẫn nộp cá nhân.

## Cách hoạt động

1. Em mở nhiệm vụ: máy chủ kiểm khảo sát đã làm, chặng đã mở, nhiệm vụ trước đã được duyệt (nếu cần). Chưa đủ thì trả lỗi kèm lý do để màn hình hiện khoá.
2. Lần đầu mở ghi sự kiện `BAT_DAU` (mốc tính thời gian cho gợi ý).
3. Em gõ: sau 1,2 giây ngừng gõ, nháp lưu lên máy chủ (`nv_nhap`, ghi đè). Mất mạng thì hiện "chưa lưu được"; mở lại vào đúng màn đang làm.
4. Qua màn khoá: phần trả lời của màn đó ghi thành mốc (`nv_moc`) và không đổi được nữa.
5. Màn cuối nộp bài (`nv_nop`, chỉ thêm). Nộp lại tạo bản mới; mỗi lần bấm gửi kèm mã chống gửi trùng. Ảnh tự thu nhỏ cạnh dài còn 1000 px ở trình duyệt; máy chủ nhận JPEG/PNG/WebP tối đa 450 KB mỗi ảnh, 4 MB mỗi bài.
6. Nhiệm vụ cần duyệt chuyển `CHO_DUYET`. Giáo viên ở màn Duyệt bài chọn `DA_DUYET` hoặc `CAN_SUA` (bắt buộc ghi cần sửa gì). Mỗi bài nộp chỉ duyệt một lần; em sửa thì nộp bản mới.
7. Trong lúc làm, em có thể xin [gợi ý hệ thống](goi-y.md).

Giáo viên theo dõi cả lớp ở màn Tiến độ lớp (trạng thái từng em × từng nhiệm vụ, mức hỗ trợ, radar của từng em) và hàng chờ ở màn Duyệt bài.

## Vị trí

- Nội dung từng nhiệm vụ (màn, khối, câu tự kiểm, câu gợi ý, thử thách NV10, rubric NV09): `server/src/nv-man.mjs`.
- Luật làm bài, lưu, nộp, duyệt, tiến độ: `server/src/nv.mjs`. Góp ý bạn và công bố NV03: `server/src/lop-nv.mjs`.
- Giao diện học sinh: `src/screens/ManI_BaiHoc.tsx` (danh sách theo chặng), `src/components/hs/Wizard.tsx` (làm từng màn), `O.tsx` (ô nhập), `SoDo.tsx` (khung vẽ), `HinhCau.tsx`.
- Giao diện giáo viên: `src/screens/ManL_TienDoLop.tsx`, `ManM_DuyetBai.tsx`, `src/components/nv/CongBoNv03.tsx`, `BaiNopXem.tsx`.
- Bảng: `nv_nhap`, `nv_moc`, `nv_nop`, `nv_duyet`, `nv_su_kien`, `nv_gop_y`, `nv_cong_bo`; xem [Dữ liệu](../../reference/du-lieu.md).

## Quan hệ với đơn vị khác

- Cần [khảo sát](../khao-sat/README.md) trước khi bắt đầu.
- Bài nộp là nơi giáo viên [chấm chỉ báo](../danh-gia/README.md); số lần xin gợi ý ở lượt làm quyết định bối cảnh tự làm/có hỗ trợ.
- [Chốt chặng](../chot-chang/README.md) mở hoặc khoá nhiệm vụ theo chặng, và dùng tự kiểm NV02 lần đầu, giả thuyết NV01 cho chốt nhanh.

## Giới hạn hiện tại

- Chưa có chế độ ngoại tuyến; màn chờ cô công bố NV03 và màn chờ góp ý không tự cập nhật (có nút Tải lại).
- Em nộp đầu tiên có thể không có bạn nào để góp ý; hệ thống cho đi tiếp.
- Dùng chung máy phải bấm đăng xuất.
- Cần cô Phương rà soát trước khi dạy: 5 câu tự kiểm NV04, rubric NV09/NV12 (bản nháp), các câu gợi ý trong `nv-man.mjs`, hình minh hoạ. Mọi nhiệm vụ đang là cá nhân, chưa có phần nộp chung của nhóm.
