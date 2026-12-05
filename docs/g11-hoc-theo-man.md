# Học theo từng màn (G11): làm ở đâu, tự làm hay có gợi ý, lưu gì

Thời lượng là **ước tính** theo nguyên mẫu "HS – Nguyên mẫu NV"; cần chỉnh theo KHBD và đo thử với học sinh trước thực nghiệm.
"Gợi ý hệ thống" trong bản này là câu hỏi gợi mở soạn sẵn, chọn theo luật (chưa gọi mô hình AI). Lớp đối chứng không có gợi ý.
Gợi ý chỉ mở khi em đã tự ghi ít nhất một ý và đã đủ thời gian (phút dự kiến × 0,45 × hệ số mức 0,6 / 1 / 1,3), hoặc khi cô yêu cầu sửa.

| NV | Làm ở đâu | Dự kiến (phút) | Cô duyệt | Gợi ý hệ thống | Gợi ý mở sau (phút): sớm / vừa / muộn |
|---|---|---|---|---|---|
| NV01 Thử thách cây cầu 30 cm | Ở nhà | 15 | — | Gợi mở sau khi em đã viết giả thuyết | 4,1 / 6,8 / 8,8 |
| NV02 Giải mã: vì sao cùng lượng giấy, chịu tải khác nhau? | Ở nhà | 20 | — | Gợi mở theo câu tự kiểm còn nhầm | 5,4 / 9 / 11,7 |
| NV03 Đi tìm bằng chứng cho dự đoán | Trên lớp | 45 | — | Chỉ hỏi khi em dừng lâu hoặc em bấm; hỏi khi dừng 90 giây | 12,2 / 20,3 / 26,3 |
| NV04 Một phút giải thích, một bước chuẩn bị | Ở nhà | 20 | — | Chỉ hỗ trợ sau khi em gửi bài lần đầu | 5,4 / 9 / 11,7 |
| NV05 Hai phương án, một lựa chọn có lí do | Ở nhà | 20 | — | Từ phương án B, khi em bấm; hỏi khi dừng 90 giây | 5,4 / 9 / 11,7 |
| NV06 Hội đồng thiết kế: phương án nào đáng thử? | Trên lớp | 45 | Có | Gợi ý cách đặt câu hỏi và theo góp ý nhận được; hỏi khi dừng 90 giây | 12,2 / 20,3 / 26,3 |
| NV07 Xưởng cầu giấy: làm theo bản vẽ | Trên lớp | 45 | Có | Chỉ khi em bấm (không nhắc vì ít thao tác) | 12,2 / 20,3 / 26,3 |
| NV08 Phòng thử tải: bằng chứng nói gì? | Trên lớp | 45 | — | Chỉ ở bước phân tích, khi em bấm | 12,2 / 20,3 / 26,3 |
| NV09 Hội chẩn kết cấu và đánh giá vòng 1 | Trên lớp | 25 | — | Chỉ khi em bấm, ở bước phản hồi và đề xuất | 6,8 / 11,3 / 14,6 |
| NV10 Chọn thử thách thích ứng vòng 2 | Trên lớp | 20 | Có | Gợi ý nhiệm vụ theo hồ sơ riêng; làm rõ mục tiêu khi em bấm | 5,4 / 9 / 11,7 |
| NV11A Bản vẽ cải tiến (trước khi chế tạo) | Ở nhà | 20 | Có | Khi em bấm; hỏi khi dừng 90 giây | 5,4 / 9 / 11,7 |
| NV11B Chế tạo và thử lại vòng 2 | Ở nhà | 60 | — | Ở bước đối chiếu kết quả | 16,2 / 27 / 35,1 |
| NV12 Báo cáo: điều gì thực sự làm cầu khỏe hơn? | Ở nhà | 30 | — | Kiểm tra căn cứ khi em bấm; hỏi khi dừng 90 giây | 8,1 / 13,5 / 17,6 |

## Cá nhân hoá và thích ứng
Cùng nhiệm vụ và mục tiêu; khác ở: lúc mở gợi ý (khảo sát MSLQ và cách làm trước đó), câu gợi mở NV01 theo đúng chữ em viết,
phản hồi theo câu tự kiểm còn nhầm (NV02, NV04), đề xuất thử thách NV10 theo số liệu thử tải của em, lộ trình thầy cô giao.

## Lưu thế nào
| Dữ liệu | Bảng | Sửa được? |
|---|---|---|
| Bản nháp tự lưu (1,2 giây sau khi ngừng gõ) | `nv_nhap` | Có; xoá khi nộp |
| Bản đầu ở màn khoá (dự đoán, giả thuyết, tự kiểm…) | `nv_moc` | Không |
| Bài nộp (nộp lại là bản mới) | `nv_nop` | Không |
| Xin gợi ý, giờ bắt đầu | `nv_su_kien` | Không |
| Góp ý bạn (ẩn tên với học sinh) | `nv_gop_y` | Không |
| Phần cô công bố NV03 | `nv_cong_bo` | Thêm bản mới |

"% có gợi ý" = số nhiệm vụ đã nộp có xin ít nhất một gợi ý / số nhiệm vụ đã nộp, theo từng hợp phần. Câu gợi mở tự hiện ở NV01 là một bước của bài, không tính; từ G12 được ghi riêng trong sự kiện `XEM_GOI_MO` (một lần mỗi em, lúc máy chủ gửi gợi mở xuống màn hình).

## G12 (05/12/2026)

- Lựa chọn của 8 câu tự kiểm NV02/NV04 được xáo, cố định theo từng học sinh; cách chấm không đổi.
- Góp ý bạn lấy bài nộp mới nhất (NV06 vẫn dùng bản vẽ lần 1).
- "Đã tự thử" do máy chủ xét: có mốc, đã từng nộp, hoặc nháp có ít nhất một ô có nội dung.
- Migration `V13__su_kien_goi_mo.sql` thêm loại sự kiện `XEM_GOI_MO`.

## Học sinh có thể gặp gì
| Tình huống | Hệ thống xử lý |
|---|---|
| Mất mạng, đóng nhầm trang | Nháp đã lưu trên máy chủ; mở lại đúng màn. Mất mạng lâu thì dòng "chưa lưu được" hiện ra, **chưa có chế độ ngoại tuyến**. |
| Không có công cụ vẽ | Chụp ảnh bản vẽ tay (NV3 có thêm khung vẽ). |
| Phải chờ cô (NV6, 7, 10, 11a) | Nhiệm vụ sau hiện khoá và ghi rõ chờ duyệt gì; vẫn làm được nhiệm vụ không phụ thuộc. Cô cần duyệt ngay trong tiết. |
| Cô chưa công bố phần chốt NV3 | Màn chờ có nút "Tải lại"; **không tự cập nhật**. |
| Chưa bạn nào nộp để góp ý | Cho đi tiếp. Em nộp đầu tiên có thể không nhận được góp ý. |
| Ảnh quá lớn | Tự thu nhỏ cạnh dài còn 1000 px. |
| Dùng chung máy | Phải bấm đăng xuất. |

## Cần cô Phương rà soát trước khi dạy
5 câu tự kiểm NV04, rubric NV09/NV12 (bản nháp), các câu gợi ý trong `server/src/nv-man.mjs`, hình minh hoạ.
Mọi nhiệm vụ đang là cá nhân (theo màn mẫu), không còn nộp phần chung của nhóm.
