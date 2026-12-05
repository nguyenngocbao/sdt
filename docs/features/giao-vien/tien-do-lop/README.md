# Tiến độ lớp

Màn mặc định của cổng giáo viên: mở bài cho lớp, và cả lớp trong một bảng, mỗi hàng một em, mỗi cột một nhiệm vụ.

## Cách hoạt động

### Mở bài cho lớp

Học sinh chỉ thấy những bài cô đã mở ([luật hiển thị](../../hoc-sinh/bai-hoc/README.md#khái-niệm-chính)). Khối "Bài đang mở cho lớp" ở đầu màn:

- Nút **"Mở bài tiếp theo: NVxx"**: mở bài kế sau bài đã mở cuối cùng, theo thứ tự nhiệm vụ.
- Mỗi bài đang mở: ngày mở, **số em thấy được / số em trong lớp**, số em đã nộp, nút **Đóng**. Số em thấy được thấp hơn sĩ số khi bài thuộc chặng chưa mở cho một số em (chưa được [chốt](../chot-chang/README.md)) hoặc em chưa được duyệt bài trước.
- "Xem cả 13 bài" để mở trước một bài bất kỳ, ví dụ bài làm ở nhà.
- **Đóng** bài: em chưa bắt đầu không thấy nữa; em đã bắt đầu, lưu nháp hoặc nộp vẫn thấy và làm tiếp. Mở lại được.
- Chưa mở bài nào thì khối nhắc "học sinh vào sẽ không có bài để làm".
- Áp dụng cho cả lớp thực nghiệm và lớp đối chứng. Mỗi lần mở/đóng ghi nhật ký kiểm toán.

### Bảng tiến độ

- **Bảng**: cột của bài chưa mở cho lớp có số mờ. Mỗi ô là trạng thái nhiệm vụ của một em: đã nộp ✓, cô đã duyệt ✓✓, chờ duyệt ⏳, cần sửa !, viền tím khi có dùng gợi ý; cột có dấu * là nhiệm vụ cần cô duyệt. Mỗi hàng có thêm % bài có gợi ý và mức gợi ý theo khảo sát (sớm / vừa / muộn / chưa khảo sát).
- **Chọn một em**: hiện điểm khảo sát ba thang con, radar 4 hợp phần, số bài tự làm / có gợi ý, các lời nhắc giống màn [Em ở đâu](../../hoc-sinh/em-o-dau/README.md), và từng bài nộp theo nhiệm vụ kèm nhận xét duyệt.
- Chấm theo chỉ báo làm ở màn [Chấm](../cham/README.md); màn này chỉ xem bài theo nhiệm vụ.

## Giao diện

Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung) với nền sáng, tiêu đề rõ, nút xanh lá và biểu mẫu nhất quán. Bảng rộng cuộn ngang trong vùng riêng trên điện thoại; các thao tác và phân quyền giữ nguyên.

## Vị trí

`server/src/mo-bai.mjs` (mở/đóng bài), `chang.mjs` (`baiMoCuaLop`), `nv.mjs` (`tienDoLop`, `chiTietEmChoGv`, luật hiển thị trong `tienDoCuaEm`), `tong-quan.mjs`; giao diện `src/screens/ManL_TienDoLop.tsx`, `src/components/nv/MoBai.tsx`. API `/api/gv/mo-bai`, `/api/gv/nv/tien-do`, `/api/gv/nv/hoc-sinh/:ma` ([bảng route](../../../modules/api/api.md)). Bảng `mo_bai` (chỉ thêm).

## Giới hạn hiện tại

- Bảng rộng tối thiểu 820px, cần cuộn ngang trên màn hẹp.
- Bảng không tự cập nhật; tải lại màn để thấy bài mới.
- Mở bài cho cả lớp, chưa mở được cho từng em riêng; chưa hẹn giờ tự mở theo lịch tiết học.

Lịch sử thay đổi: [changelog/](changelog/).
