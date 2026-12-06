# Học sinh (tiến độ lớp và hồ sơ em)

Màn "Học sinh" của cổng giáo viên: cả lớp trong một bảng, mỗi hàng một em, mỗi cột một nhiệm vụ; bấm một em mở hồ sơ em. G19: mở bài cho lớp chuyển sang [Lộ trình bài](../lo-trinh-bai/README.md); hồ sơ em gộp phần chấm của màn Chấm cũ.

## Cách hoạt động

### Bảng tiến độ

- Dải đầu màn: số bài đang mở cho lớp, bài tiếp theo, nút sang [Lộ trình bài](../lo-trinh-bai/README.md) để mở bài.
- Chú giải nằm ngay trên bảng. Mỗi ô là trạng thái nhiệm vụ của một em: đã nộp ✓, cô đã duyệt ✓✓, chờ duyệt ⏳, cần sửa !, viền tím khi có dùng gợi ý; cột có dấu * là nhiệm vụ cần cô duyệt; cột của bài chưa mở cho lớp có số mờ. Cột tên cố định khi cuộn ngang.
- Cột **Cần xử lý**: số bài chờ duyệt và số chỉ báo chờ chấm của em (từ [Hôm nay](../hom-nay/README.md)).
- Hai cột nghiên cứu (% bài có gợi ý, mức gợi ý theo khảo sát: sớm / vừa / muộn / chưa khảo sát) chỉ hiện khi bật **Chế độ nghiên cứu** ở menu tài khoản.

### Hồ sơ em

Bấm một em (bấm hàng có chỉ báo chờ chấm thì mở thẳng tab chấm). URL giữ em và tab (`?em=…&tab=…`), nên nút Back của trình duyệt quay về bảng; "Em trước / Em sau" để đi lần lượt cả lớp mà giữ tab.

| Tab | Nội dung |
|---|---|
| Tổng quan | Điểm khảo sát ba thang con, radar 4 hợp phần, số bài tự làm / có gợi ý, lời nhắc giống [Em ở đâu](../../hoc-sinh/em-o-dau/README.md), số chỉ báo chờ chấm, bảng [điểm theo chặng](../chot-chang/README.md) |
| Bài nộp | Bài nộp mới nhất theo nhiệm vụ kèm nhận xét duyệt, bản đầu em đã khoá, góp ý giữa các em |
| Chấm chỉ báo | Chấm 12 chỉ báo theo hợp phần ([Chấm](../cham/README.md)); đi từ hàng chờ chấm thì chỉ báo đó mở sẵn (`?cb=…`) |
| Lộ trình cá nhân | Đề xuất, bỏ bớt, xác nhận ([lộ trình cá nhân](../cham/README.md#lộ-trình-cá-nhân)) |

## Giao diện

Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung) với nền sáng, tiêu đề rõ, nút xanh lá và biểu mẫu nhất quán. Bảng rộng cuộn ngang trong vùng riêng trên điện thoại; các thao tác và phân quyền giữ nguyên.

## Vị trí

`server/src/nv.mjs` (`tienDoLop`, `chiTietEmChoGv`, luật hiển thị trong `tienDoCuaEm`), `tong-quan.mjs`; giao diện `src/screens/ManL_TienDoLop.tsx`, hồ sơ em `src/components/hoso/HoSoHocSinh.tsx` (chấm: `ChamChiBao.tsx`). API `/api/gv/nv/tien-do`, `/api/gv/nv/hoc-sinh/:ma`, `/api/gv/cham/:ma`, `/api/gv/viec-can-lam` ([bảng route](../../../modules/api/api.md)).

## Giới hạn hiện tại

- Bảng rộng tối thiểu 820px, cần cuộn ngang trên màn hẹp.
- Bảng không tự cập nhật; tải lại màn để thấy bài mới.

Lịch sử thay đổi: [changelog/](changelog/).
