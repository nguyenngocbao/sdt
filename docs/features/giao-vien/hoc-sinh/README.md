# Học sinh (trong một lớp)

Bảng cả lớp và hồ sơ từng em: em học thế nào, cô cần làm gì với em.

## Cách hoạt động

### Bảng cả lớp

- Mỗi em một dòng: số bài đã làm / 13, điểm Phần 1–4 (tối đa 2,5 mỗi phần; "–" khi chưa chấm mục nào), điểm cả bài (thang 10, chỉ có khi đã chấm đủ 12 mục), cột **Cô cần** (số bài chờ duyệt, số mục chờ chấm).
- Tìm theo tên. Bấm em mở hồ sơ bên cạnh (dưới trên màn hẹp); URL giữ em và tab (`?em=…&tab=…`).

### Hồ sơ em

| Tab | Nội dung |
|---|---|
| Tổng quan | Điểm 4 phần, điểm cả bài (hoặc tạm tính), **Cô cần làm với em** (mỗi bài chờ duyệt / chờ chấm là một liên kết sang đúng bài ở [Bài học](../bai-hoc/README.md)), lời nhắc giống [Kết quả của em](../../hoc-sinh/ket-qua-cua-em/README.md), radar 4 hợp phần, điểm khảo sát đầu bài |
| Bài đã làm | Bài nộp mới nhất theo bài, có gợi ý hay tự làm, nhận xét duyệt, bản đầu em đã khoá, góp ý giữa các em |
| Bài luyện thêm | Đề xuất, bỏ bớt, xác nhận [lộ trình cá nhân](../cham/README.md#lộ-trình-cá-nhân) |

Nút Em trước / Em sau để xem lần lượt. Không chấm ở đây (mỗi thao tác một nơi): việc chấm, duyệt dẫn sang Bài học.

## Vị trí

`server/src/lop-gv.mjs` (`bangHocSinh`), `nv.mjs` (`tienDoLop`, `chiTietEmChoGv`), `tong-quan.mjs`, `luat-chot.mjs` (`tinhDiem`); API `GET /api/gv/hoc-sinh-lop`, `GET /api/gv/nv/hoc-sinh/:ma`, `/api/gv/lo-trinh/:ma` ([bảng route](../../../modules/api/api.md)). Giao diện `src/screens/ManL_HocSinh.tsx`, `src/components/hoso/HoSoHocSinh.tsx`, `LoTrinhGv.tsx`.

## Giới hạn hiện tại

- Bảng tính lại điểm từng em mỗi lần mở; đủ nhanh với lớp vài chục em.
- Bảng em × 13 bài (từng ô trạng thái) không còn ở giao diện; trạng thái theo bài xem ở Bài học.

Lịch sử thay đổi: [changelog/](changelog/).
