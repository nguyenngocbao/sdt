# Trang chủ giáo viên

Màn đầu tiên sau khi đăng nhập: các lớp cô quản lý và việc cần làm của mọi lớp.

## Mục đích

Trả lời hai câu hỏi đầu tiên của giáo viên: mình đang dạy những lớp nào, lớp nào đang có việc. Từ đây vào một lớp, hoặc bấm thẳng một việc để tới đúng lớp, đúng chỗ.

## Cách hoạt động

- Lời chào "Xin chào, {họ tên}" trên dải xanh đậm cùng nút "Tạo lớp mới", không dùng đại từ vì giáo viên có thể là thầy hoặc cô.
- **Các lớp đang dạy** (quản trị: "Các lớp trong hệ thống", mọi lớp): mỗi lớp một thẻ gồm tên, sĩ số, chế độ, đang học tới phần nào và bài nào (bài mở sau cùng), thanh số bài đã mở trên 13, số việc đang chờ. Nút "Vào lớp" mở [Tổng quan lớp](../tong-quan-lop/README.md); lớp chưa có em thì nút là "Thêm học sinh" và mở Cài đặt lớp.
- **Việc cần làm** của mọi lớp, mỗi dòng ghi lớp và lí do, xếp theo mức gấp:

  | Thứ tự | Việc | Khi nào | Bấm vào |
  |---|---|---|---|
  | 1 | Duyệt bài X của em Y | Bài cần duyệt đang chờ ([Duyệt bài](../duyet-bai/README.md)); em đang bị chặn | Bài học, bài X, mở sẵn bài của em |
  | 2 | Xem kết quả phần và chọn hướng đi | Có em đã nộp nhiệm vụ mốc mà chưa được xác nhận ([Chốt chặng](../chot-chang/README.md)) | Bài học, Kết quả phần đó |
  | 3 | Chấm n mục bài đã nộp | Có chỉ báo ở trạng thái chờ chấm ([Chấm](../cham/README.md)); gom một dòng mỗi lớp | Bài học, bài đầu tiên có việc, lọc "Cần cô" |
  | 4 | Mở bài tiếp theo | Lớp chưa mở bài nào, hoặc cả lớp đã nộp bài mở sau cùng | Bài học, bài đó |
  | 5 | Thêm học sinh | Lớp chưa có em | Cài đặt lớp |

- **Số việc trên thẻ lớp** = số dòng việc của lớp đó (cùng cách đếm với dòng tóm tắt đầu trang).
- **Tạo lớp mới** (G22): bấm thì mở popup (máy tính giữa màn 480px, điện thoại tấm trượt từ đáy) gồm Tên trường, Năm học (mặc định năm học hiện tại), Lớp, mục gập Nâng cao (chế độ lớp, mặc định Thực nghiệm). Tạo xong mở Cài đặt lớp của lớp mới để thêm học sinh.
- Vào lớp = chọn lớp đó làm lớp đang làm việc (gửi `x-lop-id` cho mọi API của lớp).

## Vị trí

`server/src/lop-gv.mjs` (`trangChu`, dùng `viecCanLam` của từng lớp), API `GET /api/gv/trang-chu` ([bảng route](../../../modules/api/api.md)); giao diện `src/screens/ManT_TrangChu.tsx`. Không có bảng mới.

## Giới hạn hiện tại

- Tính lại việc của từng lớp mỗi lần mở trang; giáo viên có rất nhiều lớp đông có thể thấy chậm.
- Không tự cập nhật khi học sinh vừa nộp; tải lại để thấy việc mới.

Lịch sử thay đổi: [changelog/](changelog/).
