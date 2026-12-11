# Bài học

Học sinh làm các nhiệm vụ cô đã mở cho lớp, mỗi nhiệm vụ là chuỗi màn; hệ thống tự lưu nháp, giữ bản đầu ở các mốc. Em không thấy trước lộ trình: bài chưa mở không hiện ở đâu cả.

## Giao diện học sinh

- Đầu trang chào theo tên học sinh, thẻ “Việc tiếp theo của em” dùng ảnh cầu giấy minh họa. Nút chính ưu tiên bài cần sửa, sau đó bài chưa nộp đủ điều kiện; tiếp tục bản nháp nếu đang làm.
- Chỉ hiện các bài máy chủ trả về, tách “Bài đang mở” và “Đã làm”; không hiện thanh chặng, bài chưa mở hay tổng số bài toàn chủ đề. Khối gợi mở giới thiệu cách dùng hỗ trợ, chỉ hiện ở lớp có gợi ý; không tự xin gợi ý thay học sinh.
- Màn làm bài có tiêu đề lớn, thanh bước, vùng nhập thoáng và khối gợi ý tím. Ảnh đầu trang chỉ minh họa chủ đề, không thay các hình so sánh trong nhiệm vụ.
- Trên điện thoại ảnh và nội dung xếp một cột; nút đi tiếp nằm trên thanh tab đáy. Trên desktop thẻ nhiệm vụ có ảnh bên phải, nội dung bên trái.
- Màn làm bài trên máy tính luôn chia hai cột: trái để đọc, phải là phần em làm và nút. Màn chỉ đọc vẫn có khung phải với một câu hướng dẫn, nên nút không đổi chỗ giữa các màn. Nút ghi "Tiếp tục" hoặc "Nộp bài".
- Khối trống (chưa có bài để xem lại, chưa có bài bạn, chưa có góp ý) nói rõ sau này hiện gì và có nút "Tải lại" khi cần chờ. Màn nộp xem lại câu trả lời theo từng bước, mỗi bước có nút "Sửa" quay về đúng màn. Thang mức (Chưa đạt đến Đạt tốt) trên điện thoại xếp 2x2.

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

Thời lượng là ước tính theo nguyên mẫu, dùng để tính lúc mở gợi ý; cần chỉnh theo KHBD và đo thử. Chặng nào gồm nhiệm vụ nào: [Chốt chặng](../../giao-vien/chot-chang/README.md#khái-niệm-chính). Bảng này là lộ trình của giáo viên; học sinh không thấy nó.

- **Em thấy một nhiệm vụ khi**:
  - em đã từng bắt đầu, lưu nháp hoặc nộp nhiệm vụ đó; **hoặc**
  - cả ba điều kiện cùng đúng: cô đã [mở bài](../../giao-vien/bai-hoc/README.md#mở-bài-cho-lớp) cho lớp, chặng của bài đã mở cho em ([chốt chặng](../../giao-vien/chot-chang/README.md)), và bài trước cần duyệt đã được cô duyệt.

  Máy chủ lọc: danh mục, tiến độ và tổng quan của em chỉ chứa nhiệm vụ em thấy, không có danh sách chặng; mọi đường vào một nhiệm vụ em chưa thấy trả 404 như thể không tồn tại.

- **Màn và bước**: mỗi nhiệm vụ là chuỗi màn, gom thành vài bước hiện trên thanh bước. Một màn gồm các khối: ô nhập (chữ, số, chọn, bảng lần thử, ảnh, khung vẽ), chữ, nhắc, hình, video, xem lại bài trước, gợi mở, gợi ý, kết quả tự kiểm, bản của bạn để góp ý, phần cô chốt, so sánh hai lần thử.
- **Video**: khối `video` phát tệp do cô cung cấp (NV01 mở đầu bằng video, tệp tạm ở `public/video/`). Chưa có tệp thì hiện khung chờ, không chặn em đi tiếp.
- **Trạng thái nhiệm vụ**: `CHUA_NOP` (chưa làm / đang làm), `DA_NOP` (không cần duyệt), `CHO_DUYET`, `DA_DUYET`, `CAN_SUA`.
- **Tự kiểm** (NV02, NV04): câu trắc nghiệm máy chủ chấm; thứ tự lựa chọn được xáo cố định theo từng học sinh. Tự kiểm không tính điểm.
- **Góp ý bạn** (NV06, NV09, NV12): em xem sản phẩm ẩn tên của một bạn cùng lớp và góp ý; bạn đó thấy góp ý ở màn sau. Sản phẩm là bài nộp mới nhất, chưa nộp thì lấy mốc; riêng NV06 luôn dùng bản vẽ lần 1.
- **Phần cô chốt NV03**: màn cần phần chốt chờ đến khi cô [công bố](../../giao-vien/duyet-bai/README.md).
- **Đề xuất thử thách NV10**: máy chủ chọn thử thách vòng 2 theo số liệu thử tải NV08, NV09 của chính em; em có quyền chọn khác.

## Cách hoạt động

**Danh sách**
- Lần đầu vào, em làm [khảo sát](../khao-sat/README.md) trước khi thấy danh sách.
- Lời chào một dòng (tên gọi, chủ đề, lớp). Khung **Việc tiếp theo của em**: ảnh thu nhỏ, tên bài, "Bài 3 · Trên lớp · khoảng 45 phút", nút rộng cả màn (Bắt đầu / Làm tiếp / Sửa theo nhận xét) và mức gợi ý của em. Không có việc nào thì thẻ ghi: chưa có bài nào (cô sẽ mở ở tiết học), bài nào đang chờ cô duyệt, hoặc em đã làm xong các bài đang mở.
- **Cần để ý** (khung vàng, khi có; chuyển từ "Em ở đâu") và một dòng tím báo "Khi bí, em có thể xin gợi ý trong bài" với liên kết sang Hướng dẫn (không có ở lớp đối chứng).
- **Bài khác cô đã mở**: các bài em thấy mà chưa xong, **không lặp** bài ở khung Việc tiếp theo.
- **Đã làm (n)**: các bài đã nộp hoặc đã được duyệt, gập lại, ghi "n/m bài · xem lại"; mở bài đã làm thấy "Em đã nộp bài", nhận xét của cô và **Cô chấm bài này** (mức, lời cô ghi), bài em đã nộp gập lại.
- **Bài luyện thêm cô giao** (khi cô đã xác nhận lộ trình; chuyển từ "Em ở đâu"): bấm một dòng mở ô viết bài làm ngay dưới.
- Mỗi bài một dòng cao tối thiểu 68px, cả dòng chạm được: tên, "Ở nhà · 20 phút". Chỉ có nhãn khi trạng thái khác thường: Đang làm dở, Chờ cô duyệt, Cô nhắc sửa.
- Không có thanh chặng, tên chặng, bài sắp tới hay tổng số bài; không hiện mã NV.

**Làm một nhiệm vụ**
1. Mở nhiệm vụ: máy chủ kiểm em thấy được nhiệm vụ (xem trên) và đã làm khảo sát.
2. Lần đầu mở ghi sự kiện bắt đầu (mốc tính thời gian cho [gợi ý](goi-y.md)).
3. Em gõ: sau 1,2 giây ngừng gõ, nháp lưu lên máy chủ và hiện "đã tự lưu hh:mm" ở đầu bài. Mất mạng thì hiện "chưa lưu được"; mở lại vào đúng màn đang làm.
4. Qua màn khoá: câu trả lời của màn đó thành mốc, không sửa được nữa (trừ khi cô yêu cầu sửa cả bài).
5. Màn cuối nộp bài. Nộp lại tạo bản mới; bấm gửi hai lần không tạo bản trùng. Ảnh tự thu nhỏ cạnh dài còn 1000 px; mỗi ảnh tối đa 450 KB, mỗi bài 4 MB (JPEG/PNG/WebP).
6. Nhiệm vụ cần duyệt chuyển "Chờ cô duyệt"; khi đó và khi đã duyệt thì không nộp lại được. Cô yêu cầu sửa thì em sửa và nộp bản mới.
7. Khi làm bài, ẩn thanh logo và thanh tab. Đầu bài dính trên: nút ←, "Bài 3 · tên bài", "Bước n/N · tên bước", "đã tự lưu", thanh tiến độ. Thanh đáy chỉ còn hai nút: "Quay lại" và nút chính ("Sang bước n →", bước cuối "Nộp bài"). Nhãn có mã NV trong nội dung bài (ví dụ "Dự đoán của em ở NV1") được đổi thành "bài 1" khi hiển thị.
8. **Gợi ý**: bước có gợi ý hiện một dòng "Bí ý? Khoảng n phút nữa em có thể xin một câu gợi ý"; tới lúc thì thành nút "Xin một câu gợi ý". Gợi ý hiện trong khung tím kèm "Gợi ý là câu hỏi, không phải đáp án. Không bị trừ điểm" và nút "Xin thêm một gợi ý".

## Vị trí

- Nội dung từng nhiệm vụ: `server/src/nv-man.mjs`. Luật làm bài, lưu, nộp: `server/src/nv.mjs`. Góp ý bạn: `server/src/lop-nv.mjs`.
- Giao diện: `src/screens/ManI_BaiHoc.tsx` (danh sách), `src/components/hs/Wizard.tsx` (làm từng màn, xem lại bài đã nộp), `O.tsx` (ô nhập), `SoDo.tsx` (khung vẽ).
- Bảng `nv_nhap`, `nv_moc`, `nv_nop`, `nv_su_kien`, `nv_gop_y`. Code: [module API](../../../modules/api/README.md), [module web](../../../modules/web/README.md), [module luật](../../../modules/luat/README.md).

## Quan hệ với chức năng khác

- Giáo viên theo dõi ở [Tiến độ lớp](../../giao-vien/hoc-sinh/README.md), duyệt ở [Duyệt bài](../../giao-vien/duyet-bai/README.md), chấm chỉ báo trên bài nộp ở [Chấm](../../giao-vien/cham/README.md).
- Giáo viên [mở bài cho lớp](../../giao-vien/bai-hoc/README.md#mở-bài-cho-lớp); [Chốt chặng](../../giao-vien/chot-chang/README.md) quyết định chặng nào mở cho từng em, và dùng tự kiểm NV02 lần đầu, giả thuyết NV01 cho chốt nhanh.
- [Lớp đối chứng](../../giao-vien/lop-hoc/README.md) làm cùng nhiệm vụ nhưng không có gợi ý, câu nhắc tự kiểm và đề xuất NV10.

## Giới hạn hiện tại

- Chưa có chế độ ngoại tuyến; màn chờ cô công bố NV03 và màn chờ góp ý không tự cập nhật (có nút Tải lại).
- Em nộp đầu tiên có thể không có bạn nào để góp ý; hệ thống cho đi tiếp.
- Dùng chung máy phải bấm đăng xuất.
- Nhánh giáo viên chọn ở chốt chưa làm thay đổi nhiệm vụ của em.
- Danh sách không tự cập nhật khi cô vừa mở bài; em chạm lại tab Bài học hoặc tải lại trang.
- Mục "Thầy cô nhận xét" ở [Kết quả của em](../ket-qua-cua-em/README.md) ghi bài mang minh chứng của mục đã chấm, nên em có thể đoán một bài sau (không có tên bài).
- Cần cô Phương rà soát trước khi dạy: 5 câu tự kiểm NV04, rubric NV09/NV12 (bản nháp), các câu gợi ý, hình minh hoạ. Mọi nhiệm vụ đang là cá nhân, chưa có phần nộp chung của nhóm.

## Tài liệu trong thư mục này

- [Gợi ý hệ thống](goi-y.md): khi nào gợi ý mở, các dạng gợi ý, bối cảnh tự làm / có hỗ trợ.
- [changelog/](changelog/): lịch sử thay đổi.
