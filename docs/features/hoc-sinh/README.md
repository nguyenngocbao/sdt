# Học sinh

Cổng học sinh (`/`) dành cho học sinh làm bài theo chủ đề cầu giấy, chủ yếu trên điện thoại. Học sinh chỉ thấy bài của mình và chỉ những bài cô đã mở; không thấy trước lộ trình, tên nhánh hay nhận xét về bạn khác.

| Chức năng | Màn | Làm gì |
|---|---|---|
| [Khảo sát đầu vào](khao-sat/README.md) | trong Bài học, trước NV01 | 5 câu trò chuyện về động cơ, chọn mức gợi ý ban đầu |
| [Bài học](bai-hoc/README.md) | `/bai-hoc` | Các bài cô đã mở, làm từng màn, góp ý bạn, xin [gợi ý](bai-hoc/goi-y.md) |
| [Kết quả của em](ket-qua-cua-em/README.md) | `/ket-qua` | Điểm từng phần, nhận xét của cô, em đã đi tới đâu |
| [Hướng dẫn](../chung/huong-dan/README.md) | `/huong-dan` | Các bước dùng hệ thống |

## Giao diện (G21)

Theo **bản thiết kế FE đã duyệt** (7 màn, điện thoại 390px là chính, thêm máy tính 1280px, kèm bảng thông số); thông số nằm ở `src/styles/hoc-sinh.css` (lớp `hs-*`). Đổi giao diện học sinh thì sửa và duyệt bản thiết kế trước.

- **Khung**: thanh trên 56px (logo, tài khoản; máy tính 64px, 3 tab ở giữa), thanh tab đáy 64px: **Bài học · Kết quả · Hướng dẫn**. Ẩn thanh tab khi khảo sát, ẩn cả thanh trên khi làm bài. Nội dung một cột, tối đa 760px.
- **Lời thường**: "Bài 3" thay "NV03", "phần" thay "chặng", tên mục bằng lời thường thay mã chỉ báo; không có "Màn", "phút 0–7", "Gợi ý hệ thống", "hợp phần".
- **Cỡ chữ**: nội dung 16px, chữ phụ 14px; nút chính cao 52px, vùng chạm tối thiểu 44px.
- Giới thiệu lần đầu là tấm trượt 3 bước; xem lại ở màn Hướng dẫn (không còn nút bóng đèn).

Đăng nhập và giao diện chung của cổng: [Đăng nhập và hai cổng](../chung/dang-nhap/README.md).
