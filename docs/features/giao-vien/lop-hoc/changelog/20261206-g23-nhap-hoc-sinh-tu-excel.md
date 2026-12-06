# G23 — Nhập học sinh từ file Excel

## Thay đổi

- Cài đặt lớp: nút "Dán danh sách từ Excel" đổi thành **Nhập từ Excel**, mở popup: tải file mẫu, chọn hoặc kéo thả `.xlsx`/`.csv`, bảng xem trước từng dòng, bấm Thêm khi hết dòng lỗi. Ô dán danh sách bỏ. "Thêm một em" giữ nguyên.
- Kiểm từng dòng trên trình duyệt: họ tên bắt buộc, email đúng định dạng, không trùng trong file; bỏ qua dòng trống; nhận hàng tiêu đề "Họ tên"/"Email". Tối đa 200 em. Máy chủ vẫn kiểm trùng với tài khoản đã có; lỗi máy chủ hiện ngay trong popup.
- Thêm thư viện `read-excel-file` (đọc `.xlsx`) và `write-excel-file` (tạo file mẫu), nạp khi mở popup. Mã: `src/lib/nhapHocSinh.ts`, `src/components/gv/PopupNhapExcel.tsx`.

## Vì sao

Giáo viên đã có danh sách lớp trong Excel; dán từng dòng dễ sai và không thấy lỗi từng dòng trước khi thêm.

## Ảnh hưởng dữ liệu

Không đổi CSDL hay máy chủ; vẫn gọi `POST /api/lop/:id/hoc-sinh`. `npm audit` báo thêm cảnh báo mức vừa từ các gói phụ của `write-excel-file` (chỉ dùng ở phía Node, không vào bản chạy trên trình duyệt).

## Đã kiểm tra

- `npm run check`.
- Trên trình duyệt (CSDL tạm), với file `.xlsx` thật tạo bằng openpyxl: đọc đúng tiếng Việt; dòng thiếu họ tên, email sai, email trùng được báo đúng; file hợp lệ thêm được 3 em và hiện bảng tài khoản; email đã có tài khoản bị máy chủ từ chối và hiện trong popup; `.csv` có BOM, dấu `;` và ô trong ngoặc kép đọc đúng; `.docx` bị từ chối; tải file mẫu ra `.xlsx` 2,8 KB; điện thoại 390px là tấm trượt, nút cao 52px, không tràn ngang.
- Chưa thử: file `.xls` cũ thật, file nhiều nghìn dòng, thiết bị thật.
