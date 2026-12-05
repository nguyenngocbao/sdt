# Tiến độ lớp

Màn mặc định của cổng giáo viên: cả lớp trong một bảng, mỗi hàng một em, mỗi cột một nhiệm vụ.

## Cách hoạt động

- **Bảng**: mỗi ô là trạng thái nhiệm vụ của một em: đã nộp ✓, cô đã duyệt ✓✓, chờ duyệt ⏳, cần sửa !, viền tím khi có dùng gợi ý; cột có dấu * là nhiệm vụ cần cô duyệt. Mỗi hàng có thêm % bài có gợi ý và mức gợi ý theo khảo sát (sớm / vừa / muộn / chưa khảo sát).
- **Chọn một em**: hiện điểm khảo sát ba thang con, radar 4 hợp phần, số bài tự làm / có gợi ý, các lời nhắc giống màn [Em ở đâu](../../hoc-sinh/em-o-dau/README.md), và từng bài nộp theo nhiệm vụ kèm nhận xét duyệt.
- Chấm theo chỉ báo làm ở màn [Chấm](../cham/README.md); màn này chỉ xem bài theo nhiệm vụ.

## Vị trí

`server/src/nv.mjs` (`tienDoLop`, `chiTietEmChoGv`), `tong-quan.mjs`; giao diện `src/screens/ManL_TienDoLop.tsx`. API `/api/gv/nv/tien-do`, `/api/gv/nv/hoc-sinh/:ma` ([bảng route](../../../modules/api/api.md)).

## Giới hạn hiện tại

- Bảng rộng tối thiểu 820px, cần cuộn ngang trên màn hẹp.
- Bảng không tự cập nhật; tải lại màn để thấy bài mới.

Lịch sử thay đổi: [changelog/](changelog/).
