# Hướng dẫn và giới thiệu nhanh

Hộp giới thiệu khi lần đầu vào cổng và màn Hướng dẫn, nội dung theo vai trò học sinh hay giáo viên.

## Cách hoạt động

- **Giới thiệu nhanh**: lần đầu mỗi tài khoản mở cổng thấy hộp giới thiệu. Học sinh (G21): tấm trượt từ đáy, 3 bước, "Bỏ qua"; mở lại bằng nút "Xem lại phần giới thiệu" ở màn Hướng dẫn (nút "Bỏ qua" đổi thành "Đóng") (thanh trên không còn nút bóng đèn). Giáo viên: hộp nhiều bước, mở lại bằng nút Hướng dẫn. Trình duyệt nhớ đã xem.
- **Màn Hướng dẫn** (`/huong-dan`, `/giaovien/huong-dan`): hệ thống làm gì, các bước theo vai trò, gợi ý hoạt động thế nào, các trạng thái của chỉ báo.
- Bước của học sinh (3 bước, G21): thử thách cầu giấy → tự làm trước, bí thì xin gợi ý → 18 câu ngắn trước bài đầu. Màn Hướng dẫn của học sinh (Màn 8 bản thiết kế): thẻ "Em làm gì ở đây" (3 dòng có vòng số), khung tím "Về gợi ý" (3 gạch đầu dòng) và nút "Xem lại phần giới thiệu".
- Bước của giáo viên (theo luồng G20): Trang chủ (các lớp, việc cần làm) → trong lớp: Tổng quan → Bài học (mở bài, duyệt, chấm) → Kết quả từng phần → Học sinh và Cài đặt lớp.

## Giao diện

Màn Hướng dẫn chia thành các thẻ, bước dùng có số thứ tự và mô tả. Trên desktop các thẻ xếp hai cột khi đủ chỗ; trên điện thoại xếp một cột. Hộp giới thiệu dùng cùng nền sáng và nút xanh lá, giữ nguyên số bước và cơ chế nhớ đã xem.

## Vị trí

Nội dung: `src/data/huongDan.ts`. Giao diện: `src/components/layout/GioiThieu.tsx`, `src/screens/ManH_HuongDan.tsx` ([module web](../../../modules/web/README.md)).

## Giới hạn hiện tại

- Bước của học sinh cố ý không nói về chặng hay số bài, vì học sinh không thấy trước lộ trình.
- Đổi máy hoặc xoá dữ liệu trình duyệt thì hộp giới thiệu hiện lại.

Lịch sử thay đổi: [changelog/](changelog/).
