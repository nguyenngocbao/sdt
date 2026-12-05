# SDT — tài liệu

SDT là hệ thống học tập thích ứng cho dạy học STEM môn Công nghệ lớp 10, chủ đề đầu tiên là thiết kế cầu giấy chịu lực. Học sinh làm 12 nhiệm vụ theo từng màn, nhận gợi ý soạn sẵn vào lúc phù hợp với mình; giáo viên duyệt bài, chấm 12 chỉ báo theo mức M1–M4, giao lộ trình và chốt từng chặng. Hệ thống còn phục vụ thực nghiệm sư phạm: có lớp đối chứng và xuất dữ liệu ẩn danh.

Tài liệu chia theo **features** (chức năng người dùng thấy). Web, API và CSDL là các phần chạy riêng của cùng một hệ thống, xem [kiến trúc](architecture.md).

## Thuật ngữ

- **Cổng**: giao diện riêng cho một nhóm người dùng. Cổng học sinh ở `/`, cổng giáo viên (và quản trị) ở `/giaovien`, `/quantri`.
- **Nhiệm vụ (NV)**: một bài học sinh làm, mã NV01–NV12; NV11 nộp thành hai phần NV11A, NV11B.
- **Màn**: một bước trong nhiệm vụ. Màn **khoá** giữ bản đầu (mốc) của em, sau đó không sửa được.
- **Nháp, mốc, bài nộp**: nháp tự lưu và được ghi đè; mốc và bài nộp chỉ thêm, nộp lại là bản mới.
- **Gợi ý hệ thống**: câu gợi mở soạn sẵn trong code, chỉ mở khi em đã tự thử và đã qua một phần thời lượng.
- **Mức hỗ trợ**: gợi ý mở sớm (`NHIEU`), vừa (`VUA`) hay muộn (`IT`); bắt đầu từ khảo sát đầu vào.
- **Hợp phần**: 4 nhóm năng lực A–D của bài thiết kế; mỗi hợp phần có các chỉ báo.
- **Chỉ báo**: 12 chỉ báo lõi (ví dụ `A2.3`, `D4.2`) được giáo viên chấm mức **M1–M4** trên bài nộp.
- **Bối cảnh**: lượt làm mang minh chứng là tự làm (`DOC_LAP`) hay có hỗ trợ (`CO_HO_TRO`), máy chủ tự ghi.
- **Lộ trình cá nhân**: tối đa 5 bài luyện thêm hệ thống đề xuất theo chỉ báo ở mức 1–2, giáo viên xác nhận.
- **Chặng**: 4 phần của bài, mỗi chặng 3 chỉ báo, tối đa 2,5 điểm. Chặng sau chỉ mở khi giáo viên chốt chặng trước.
- **Chốt**: thời điểm giáo viên xem lại một chặng (chốt nhanh, C1, C2, C3, chốt cuối).
- **Nhánh**: hướng đi hệ thống gợi ý ở mỗi chốt (Củng cố / Chuẩn / Mở rộng); giáo viên quyết định.
- **Lớp thực nghiệm / đối chứng**: lớp đối chứng chỉ thu bài, không có gợi ý, không có chốt nhánh.

## Đọc theo thứ tự

1. [Kiến trúc](architecture.md): các phần của hệ thống và cách chúng nối nhau.
2. [Nhiệm vụ](features/nhiem-vu/README.md): luồng chính của học sinh.
3. [Đánh giá theo chỉ báo](features/danh-gia/README.md) và [Chốt chặng](features/chot-chang/README.md): phía giáo viên.
4. Các feature khác khi cần sửa đến.

## Mục lục

- Features:
  - [Cổng và đăng nhập](features/cong-dang-nhap/README.md)
  - [Khảo sát đầu vào](features/khao-sat/README.md)
  - [Nhiệm vụ](features/nhiem-vu/README.md) · [Gợi ý hệ thống](features/nhiem-vu/goi-y.md)
  - [Đánh giá theo chỉ báo](features/danh-gia/README.md)
  - [Lộ trình cá nhân](features/lo-trinh/README.md)
  - [Chốt chặng](features/chot-chang/README.md)
  - [Quản lý lớp](features/quan-ly-lop/README.md)
  - [Xuất dữ liệu nghiên cứu](features/xuat-nghien-cuu/README.md)
- Tra cứu: [API](reference/api.md) · [Dữ liệu](reference/du-lieu.md)
- [Phát triển](development.md) · [Vận hành](operations.md) · [Quyết định](decisions/)

Kế hoạch cá nhân hóa lộ trình (bản gốc của chốt chặng) nằm ngoài repo, trong Project doc `claude/ke-hoach-ca-nhan-hoa-lo-trinh-2026-12-05.md`.
