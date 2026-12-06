# Lớp học ("Lớp của tôi" và "Cài đặt lớp")

Giáo viên quản lý lớp mình phụ trách: tạo lớp, đặt chế độ thực nghiệm hay đối chứng, thêm và quản lý tài khoản học sinh, xuất dữ liệu nghiên cứu. G19: tách thành hai màn: **Lớp của tôi** (nhóm Chung trên menu: danh sách lớp, chọn lớp làm việc, tạo lớp) và **Cài đặt lớp** (nhóm của lớp đang chọn: thông tin, chế độ, học sinh, xuất CSV).

## Mục đích

Một giáo viên có thể dạy nhiều lớp, và một nghiên cứu cần cả lớp thực nghiệm lẫn lớp đối chứng. Mọi dữ liệu học tập phía giáo viên giới hạn theo lớp đang chọn.

## Khái niệm chính

- **Lớp**: mã lớp (chữ không dấu, số, `-`, `_`, tối đa 20 ký tự; không nhập thì sinh từ tên, trùng thì thêm hậu tố), tên, năm học.
- **Chế độ lớp**:
  - `THUC_NGHIEM` (mặc định): đủ [gợi ý hệ thống](../../hoc-sinh/bai-hoc/goi-y.md), câu nhắc tự kiểm, đề xuất NV10, [chốt nhánh](../chot-chang/README.md).
  - `DOI_CHUNG`: chỉ thu bài; không gợi ý, không câu nhắc tự kiểm, không đề xuất NV10, không ghi được chốt nhánh (chặng chỉ mở bằng nút mở cho cả lớp). Dùng để so sánh trong thực nghiệm sư phạm.
- **Lớp đang chọn**: giáo viên dạy nhiều lớp chọn lớp làm việc ở thanh đầu hoặc bằng nút "Làm việc với lớp này" ở Lớp của tôi; máy chủ chỉ nhận lớp giáo viên được gán. Nhóm trên của menu (Hôm nay, Lộ trình bài, Học sinh, Cần xử lý, Cài đặt lớp) mang tên lớp đang chọn và mọi màn trong nhóm theo lớp đó.
- **Nhóm**: tên nhóm (1–20 ký tự) gắn cho học sinh để tổ chức trên lớp; mọi bài vẫn nộp cá nhân.

## Cách hoạt động

- **Lớp của tôi** (`/giaovien/lop-cua-toi`): mỗi lớp một thẻ (tên, năm học, mã, sĩ số, chế độ, nhãn "Đang chọn"), nút "Làm việc với lớp này" (chọn lớp và về Hôm nay) và "Cài đặt". Quản trị thấy mọi lớp.
- **Tạo lớp** (ở Lớp của tôi): giáo viên tạo thì tự được gán vào lớp đó; tạo xong chọn lớp mới và mở Cài đặt lớp để thêm học sinh.
- **Cài đặt lớp** (`/giaovien/cai-dat-lop`, đường dẫn cũ `/giaovien/lop-hoc` vẫn mở được): luôn là lớp đang chọn. Sửa tên, năm học, chế độ: giáo viên phụ trách hoặc quản trị.
- **Thêm học sinh hàng loạt** (tối đa 200 em mỗi lần): mã `HS<số>` tự sinh. Kiểm email hợp lệ và không trùng; có dòng lỗi hoặc email đã dùng thì **không thêm em nào**. Không nhập email thì dùng `<mã>@sdt.local`; không nhập mật khẩu thì sinh ngẫu nhiên. Kết quả trả mật khẩu ban đầu một lần để giáo viên phát cho học sinh.
- **Sửa học sinh**: đổi họ tên, chuyển lớp (phải phụ trách cả lớp đích), khoá/mở tài khoản (khoá là mất phiên ngay), đặt lại mật khẩu ngẫu nhiên hoặc đặt mật khẩu mới (tối thiểu 8 ký tự).
- Mọi thao tác trên ghi nhật ký kiểm toán.

### Xuất dữ liệu nghiên cứu

Nút xuất ở Cài đặt lớp tải CSV của lớp đang chọn; chỉ giáo viên phụ trách lớp hoặc quản trị.

- **Ẩn danh**: chỉ có mã học sinh; không họ tên, email, ảnh hay nhận xét của giáo viên (bảng duyệt chỉ ghi độ dài nhận xét). Bảng `bai-nop` có cột `du_lieu_json` là nguyên văn câu trả lời của học sinh, cần rà trước khi chia sẻ nếu em có thể tự ghi tên mình trong bài.
- **An toàn khi mở bằng Excel**: UTF-8 có BOM; ô bắt đầu bằng `=`, `+`, `-`, `@` được thêm dấu `'` để Excel không chạy thành công thức.

| Bảng | Nội dung |
|---|---|
| `tong-hop` | Mỗi em một dòng: chế độ lớp, số NV đã nộp, tự làm, có hỗ trợ, mức hỗ trợ ban đầu |
| `bai-nop` | Mỗi bài nộp: nhiệm vụ, bản thay thế, số lần xin gợi ý, thời gian làm, nội dung trả lời |
| `su-kien` | Sự kiện học: bắt đầu, xin gợi ý, xem gợi mở |
| `duyet` | Quyết định duyệt và độ dài nhận xét |
| `danh-gia` | Mức chỉ báo, bối cảnh, phiên bản rubric, lần chấm thay thế |
| `khao-sat` | Phiên bản, điểm thang con, mức hỗ trợ ban đầu |
| `diem-chang` | Số chỉ báo đã chấm và điểm từng chặng, luỹ kế, điểm chủ đề |
| `quyet-dinh-nhanh` | Gợi ý nhánh, quyết định giáo viên, có khác gợi ý, có lí do, bài bù, dữ liệu đầu vào, phiên bản luật |
| `nhan-gia-thuyet` | Nhãn giả thuyết NV01 giáo viên gắn |

Tên cột chính xác: `BANG_XUAT` và hai nhánh `tong-hop`, `diem-chang` trong `server/src/xuat.mjs`.

## Giao diện

Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung) với nền sáng, tiêu đề rõ, nút xanh lá và biểu mẫu nhất quán. Bảng rộng cuộn ngang trong vùng riêng trên điện thoại; các thao tác và phân quyền giữ nguyên.

## Vị trí

`server/src/lop.mjs` (lớp, học sinh, quyền theo lớp), `xuat.mjs` (CSV), `app.mjs` (đặt nhóm); giao diện `src/screens/ManK_LopCuaToi.tsx` (Lớp của tôi), `src/screens/ManF_QuanLyLop.tsx` (Cài đặt lớp), chọn lớp ở thanh đầu `src/components/layout/Shell.tsx`. Bảng `lop_hoc`, `hoc_sinh`, `nguoi_dung` ([dữ liệu](../../../modules/csdl/du-lieu.md)).

## Giới hạn hiện tại

- Chưa có xoá lớp hay xoá học sinh (chỉ khoá tài khoản).
- Giao diện chưa có chỗ đặt nhóm; API `POST /api/gv/nhom` đã có.
- Học sinh chưa tự đổi được mật khẩu.

Lịch sử thay đổi: [changelog/](changelog/).
