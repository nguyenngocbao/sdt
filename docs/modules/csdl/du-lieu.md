# Bảng dữ liệu

Schema do Flyway quản lý trong `server/db/migrations/V<n>__<mo_ta>.sql`; cột, kiểu và ràng buộc chính xác xem ở file migration tương ứng. Cách áp migration: [vận hành](../../operations.md#migration); quy tắc viết migration: [module CSDL](README.md).

**Chỉ thêm** nghĩa là CSDL có rule `DO INSTEAD NOTHING` cho UPDATE và DELETE: lệnh sửa/xoá không báo lỗi nhưng không có tác dụng. Sửa là thêm dòng mới (thường có cột `thay_the_cho` trỏ về dòng cũ), bản mới nhất được dùng. Lý do: [ADR 0003](../../decisions/0003-du-lieu-chi-them.md).

## Bảng đang dùng

| Bảng | Migration | Chỉ thêm | Nội dung | Feature |
|---|---|---|---|---|
| `lop_hoc` | V1, V9, V10 | | Lớp, năm học, tên trường (V10, không vào CSV xuất), chế độ `THUC_NGHIEM`/`DOI_CHUNG` | [Lớp học](../../features/giao-vien/lop-hoc/README.md) |
| `nguoi_dung` | V1 | | Tài khoản, vai trò, mật khẩu băm, cờ hoạt động | [Đăng nhập](../../features/chung/dang-nhap/README.md), [Quản trị](../../features/quan-tri/README.md) |
| `nhat_ky_kiem_toan` | V1 | | Ai làm gì, lúc nào (đăng nhập, duyệt, chốt, sửa học sinh…) | [Module API](../api/README.md) |
| `hoc_sinh` | V2, V10 | | Mã học sinh, họ tên, lớp, nhóm | [Lớp học](../../features/giao-vien/lop-hoc/README.md) |
| `giao_vien_lop` | V4 | | Giáo viên ↔ lớp được gán | [Quản trị](../../features/quan-tri/README.md) |
| `khao_sat_dau_vao` | V10 | Có | Trả lời, điểm thang con, mức hỗ trợ ban đầu | [Khảo sát](../../features/hoc-sinh/khao-sat/README.md) |
| `nv_nhap` | V12 | | Nháp tự lưu, một dòng mỗi em × nhiệm vụ, ghi đè, xoá khi nộp | [Bài học](../../features/hoc-sinh/bai-hoc/README.md) |
| `nv_moc` | V12 | Có | Bản đầu ở màn khoá | Bài học |
| `nv_nop` | V10 | Có | Bài nộp, số lần xin gợi ý, thời gian làm, mã chống gửi trùng | Bài học |
| `nv_duyet` | V10 | Có | Quyết định duyệt, một lần cho mỗi bài nộp | [Duyệt bài](../../features/giao-vien/duyet-bai/README.md) |
| `nv_su_kien` | V10, V13 | Có | `BAT_DAU`, `XIN_GOI_Y`, `XEM_GOI_MO` | [Gợi ý](../../features/hoc-sinh/bai-hoc/goi-y.md) |
| `nv_gop_y` | V12 | Có | Góp ý bạn ẩn danh | Bài học |
| `nv_cong_bo` | V12 | | Phần giáo viên công bố NV03; công bố lại là dòng mới | [Duyệt bài](../../features/giao-vien/duyet-bai/README.md) |
| `danh_gia_nv` | V11 | Có | Mức chỉ báo, lí do, bối cảnh, phiên bản rubric | [Chấm](../../features/giao-vien/cham/README.md) |
| `lo_trinh`, `lo_trinh_muc` | V7 | Có | Bản nháp và bản xác nhận của lộ trình, các bài trong đó | [Chấm](../../features/giao-vien/cham/README.md) |
| `bai_lam_lo_trinh` | V7 | Có | Bài làm lộ trình của học sinh | [Kết quả của em](../../features/hoc-sinh/ket-qua-cua-em/README.md) |
| `nhan_gia_thuyet` | V14 | Có | Nhãn giả thuyết NV01 giáo viên gắn | [Chốt chặng](../../features/giao-vien/chot-chang/README.md) |
| `quyet_dinh_nhanh` | V14 | Có | Gợi ý nhánh, quyết định, lí do, bài bù, dữ liệu đầu vào, phiên bản luật | Chốt chặng |
| `mo_chang` | V15 | Có | Chặng đã mở cho cả lớp | Chốt chặng |
| `mo_bai` | V16 | Có | Giáo viên mở/đóng từng nhiệm vụ cho lớp; dòng mới nhất của mỗi nhiệm vụ quyết định | [Tiến độ lớp](../../features/giao-vien/hoc-sinh/README.md) |

## Bảng cũ không còn dùng

Các bảng của luồng "phiếu" trước khi chuyển sang 12 nhiệm vụ vẫn còn trong CSDL để không mất dữ liệu cũ, nhưng không còn code nào đọc hay ghi: `phieu`, `lan_thu`, `quan_sat`, `goi_y`, `phan_hoi_gv`, `danh_gia`, `su_kien`, `vi_du_mau` (V2), `trao_doi` (V3), `quyet_dinh_goi_y` (V5), `ai_lan_goi` (V8). Không xây tính năng mới trên các bảng này.
