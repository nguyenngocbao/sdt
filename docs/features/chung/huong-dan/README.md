# Hướng dẫn và giới thiệu nhanh

Hộp giới thiệu khi lần đầu vào cổng và màn Hướng dẫn, nội dung theo vai trò học sinh hay giáo viên.

## Cách hoạt động

- **Giới thiệu nhanh**: lần đầu mỗi tài khoản mở cổng thấy hộp giới thiệu nhiều bước (hệ thống làm gì, các bước dùng). Trình duyệt nhớ đã xem; mở lại bằng nút bóng đèn (học sinh) hoặc nút Hướng dẫn (giáo viên).
- **Màn Hướng dẫn** (`/huong-dan`, `/giaovien/huong-dan`): hệ thống làm gì, các bước theo vai trò, gợi ý hoạt động thế nào, các trạng thái của chỉ báo.
- Bước của học sinh: làm khảo sát 18 câu → làm bài cô đã mở → tự thử trước rồi mới nhận gợi ý → nộp bài, cô duyệt ở bốn nhiệm vụ → xem "Em đang ở đâu".
- Bước của giáo viên (theo menu G19): bắt đầu từ "Hôm nay" → mở bài, chốt và mở chặng, công bố NV03 ở "Lộ trình bài" → duyệt và chấm ở "Cần xử lý" → xem hồ sơ từng em và giao lộ trình ở "Học sinh" → lớp và tài khoản ở "Lớp của tôi", "Cài đặt lớp".

## Giao diện

Màn Hướng dẫn chia thành các thẻ, bước dùng có số thứ tự và mô tả. Trên desktop các thẻ xếp hai cột khi đủ chỗ; trên điện thoại xếp một cột. Hộp giới thiệu dùng cùng nền sáng và nút xanh lá, giữ nguyên số bước và cơ chế nhớ đã xem.

## Vị trí

Nội dung: `src/data/huongDan.ts`. Giao diện: `src/components/layout/GioiThieu.tsx`, `src/screens/ManH_HuongDan.tsx` ([module web](../../../modules/web/README.md)).

## Giới hạn hiện tại

- Bước của học sinh cố ý không nói về chặng hay số bài, vì học sinh không thấy trước lộ trình.
- Đổi máy hoặc xoá dữ liệu trình duyệt thì hộp giới thiệu hiện lại.

Lịch sử thay đổi: [changelog/](changelog/).
