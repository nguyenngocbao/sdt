# Xuất dữ liệu nghiên cứu

Giáo viên xuất dữ liệu học tập của một lớp ra CSV ẩn danh để phân tích thực nghiệm.

## Mục đích

Cung cấp dữ liệu cho phân tích định lượng (so lớp thực nghiệm với đối chứng, tự làm với có hỗ trợ, quyết định của giáo viên so với gợi ý của máy) mà không lộ danh tính học sinh.

## Khái niệm chính

- **Ẩn danh**: chỉ có mã học sinh; không họ tên, email, ảnh hay nhận xét của giáo viên (bảng duyệt chỉ ghi độ dài nhận xét). Bảng `bai-nop` có cột `du_lieu_json` là nguyên văn câu trả lời của học sinh, nên cần rà trước khi chia sẻ nếu em có thể tự ghi tên mình trong bài.
- **An toàn khi mở bằng Excel**: UTF-8 có BOM để đọc đúng tiếng Việt; ô bắt đầu bằng `=`, `+`, `-`, `@` được thêm dấu `'` để Excel không chạy thành công thức.
- **Bảng xuất** (tham số `bang`):

  | `bang` | Nội dung |
  |---|---|
  | `tong-hop` | Mỗi em một dòng: chế độ lớp, số NV đã nộp, tự làm, có hỗ trợ, mức hỗ trợ ban đầu |
  | `bai-nop` | Mỗi bài nộp: nhiệm vụ, bản thay thế, số lần xin gợi ý, thời gian làm, nội dung trả lời |
  | `su-kien` | Sự kiện học: bắt đầu, xin gợi ý, xem gợi mở |
  | `duyet` | Quyết định duyệt của giáo viên và độ dài nhận xét |
  | `danh-gia` | Mức chỉ báo, bối cảnh, phiên bản rubric, lần chấm thay thế |
  | `khao-sat` | Phiên bản, điểm thang con, mức hỗ trợ ban đầu |
  | `diem-chang` | Số chỉ báo đã chấm và điểm từng chặng, luỹ kế, điểm chủ đề |
  | `quyet-dinh-nhanh` | Gợi ý nhánh, quyết định giáo viên, có khác gợi ý, có lí do, bài bù, dữ liệu đầu vào, phiên bản luật |
  | `nhan-gia-thuyet` | Nhãn giả thuyết NV01 giáo viên gắn |

  Tên cột chính xác: xem `BANG_XUAT` và hai nhánh `tong-hop`, `diem-chang` trong `server/src/xuat.mjs`.

## Cách hoạt động

`GET /api/gv/xuat?bang=<bảng>&lop=<mã lớp>`; chỉ giáo viên phụ trách lớp hoặc quản trị. Trả file CSV tải về.

## Vị trí

`server/src/xuat.mjs`; nút xuất ở màn Lớp học `src/screens/ManF_QuanLyLop.tsx`.

## Quan hệ với đơn vị khác

Đọc dữ liệu của [nhiệm vụ](../nhiem-vu/README.md), [khảo sát](../khao-sat/README.md), [đánh giá](../danh-gia/README.md), [chốt chặng](../chot-chang/README.md), kèm chế độ lớp từ [quản lý lớp](../quan-ly-lop/README.md).
