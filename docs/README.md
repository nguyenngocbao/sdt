# SDT — tài liệu

SDT là hệ thống học tập thích ứng cho dạy học STEM môn Công nghệ lớp 10, chủ đề đầu tiên là thiết kế cầu giấy chịu lực. Học sinh làm 12 nhiệm vụ theo từng màn, nhận gợi ý soạn sẵn vào lúc phù hợp với mình; giáo viên duyệt bài, chấm 12 chỉ báo theo mức M1–M4, giao lộ trình và chốt từng chặng. Hệ thống còn phục vụ thực nghiệm sư phạm: có lớp đối chứng và xuất dữ liệu ẩn danh.

## Tài liệu chia làm hai phần

- **`features/`: chức năng**, chia theo người dùng (học sinh, giáo viên, quản trị, phần chung), mỗi chức năng con một thư mục. README của chức năng luôn mô tả **trạng thái mới nhất**: người dùng thấy gì, luật gì, giới hạn gì. Thư mục `changelog/` cạnh README ghi lịch sử thay đổi của chức năng đó.
- **`modules/`: code**: mã nằm ở đâu, tổ chức ra sao, viết thêm thế nào (web, API, luật, CSDL). Không có changelog; lịch sử code xem ở git.

Ngoài ra: [kiến trúc](architecture.md) (các phần chạy và cách nối nhau), [phát triển](development.md), [vận hành](operations.md), [quyết định](decisions/).

## Thuật ngữ

- **Cổng**: giao diện riêng cho một nhóm người dùng. Cổng học sinh ở `/`, cổng giáo viên (và quản trị) ở `/giaovien`, `/quantri`.
- **Nhiệm vụ (NV)**: một bài học sinh làm, mã NV01–NV12; NV11 nộp thành hai phần NV11A, NV11B.
- **Màn**: một bước trong nhiệm vụ. Màn **khoá** giữ bản đầu (mốc) của em, sau đó không sửa được.
- **Nháp, mốc, bài nộp**: nháp tự lưu và được ghi đè; mốc và bài nộp chỉ thêm, nộp lại là bản mới.
- **Gợi ý hệ thống**: câu gợi mở soạn sẵn, chỉ mở khi em đã tự thử và đã qua một phần thời lượng.
- **Mức hỗ trợ**: gợi ý mở sớm (`NHIEU`), vừa (`VUA`) hay muộn (`IT`); bắt đầu từ khảo sát đầu vào.
- **Hợp phần**: 4 nhóm năng lực A–D của bài thiết kế; mỗi hợp phần có các chỉ báo.
- **Chỉ báo**: 12 chỉ báo lõi (ví dụ `A2.3`, `D4.2`) được giáo viên chấm mức **M1–M4** trên bài nộp.
- **Bối cảnh**: lượt làm mang minh chứng là tự làm (`DOC_LAP`) hay có hỗ trợ (`CO_HO_TRO`), máy chủ tự ghi.
- **Lộ trình cá nhân**: tối đa 5 bài luyện thêm hệ thống đề xuất theo chỉ báo ở mức 1–2, giáo viên xác nhận.
- **Chặng**: 4 phần của bài, mỗi chặng 3 chỉ báo, tối đa 2,5 điểm. Chặng sau chỉ mở khi giáo viên chốt chặng trước.
- **Chốt**: thời điểm giáo viên xem lại một chặng (chốt nhanh, C1, C2, C3, chốt cuối).
- **Nhánh**: hướng đi hệ thống gợi ý ở mỗi chốt (Củng cố / Chuẩn / Mở rộng); giáo viên quyết định.
- **Lớp thực nghiệm / đối chứng**: lớp đối chứng chỉ thu bài, không có gợi ý, không có chốt nhánh.
- **Ticket**: một đợt thay đổi, đặt tên theo nhánh (`sdt2/g14-lo-trinh-chot` → `g14-lo-trinh-chot`).

## Đọc theo thứ tự

1. [Kiến trúc](architecture.md).
2. [Học sinh](features/hoc-sinh/README.md) → [Bài học](features/hoc-sinh/bai-hoc/README.md): luồng chính.
3. [Giáo viên](features/giao-vien/README.md) → [Chấm](features/giao-vien/cham/README.md), [Chốt chặng](features/giao-vien/chot-chang/README.md).
4. Module tương ứng khi bắt tay sửa code.

## Mục lục

- **Chức năng**
  - [Học sinh](features/hoc-sinh/README.md): [Khảo sát](features/hoc-sinh/khao-sat/README.md) · [Bài học](features/hoc-sinh/bai-hoc/README.md) ([Gợi ý](features/hoc-sinh/bai-hoc/goi-y.md)) · [Kết quả của em](features/hoc-sinh/ket-qua-cua-em/README.md)
  - [Giáo viên](features/giao-vien/README.md): [Trang chủ](features/giao-vien/trang-chu/README.md) · [Tổng quan lớp](features/giao-vien/tong-quan-lop/README.md) · [Bài học](features/giao-vien/bai-hoc/README.md) · [Học sinh](features/giao-vien/hoc-sinh/README.md) · [Duyệt bài](features/giao-vien/duyet-bai/README.md) · [Chấm](features/giao-vien/cham/README.md) · [Chốt chặng](features/giao-vien/chot-chang/README.md) · [Lớp học](features/giao-vien/lop-hoc/README.md)
  - [Quản trị](features/quan-tri/README.md)
  - Chung: [Đăng nhập và hai cổng](features/chung/dang-nhap/README.md) · [Hướng dẫn](features/chung/huong-dan/README.md)
- **Module**: [Web](modules/web/README.md) · [API](modules/api/README.md) ([bảng route](modules/api/api.md)) · [Luật](modules/luat/README.md) · [CSDL](modules/csdl/README.md) ([bảng dữ liệu](modules/csdl/du-lieu.md))
- [Phát triển](development.md) · [Vận hành](operations.md) · [Quyết định](decisions/)

## Cập nhật tài liệu cùng code

Nguyên tắc: **đổi code thì đổi docs trong cùng commit.**

| Khi thay đổi | Phải cập nhật |
|---|---|
| Hành vi một chức năng (người dùng thấy khác, luật khác, dữ liệu khác) | README của chức năng (trạng thái mới) **và** thêm file trong `changelog/` của chức năng đó |
| Cấu trúc code, quy ước, cách thêm màn/route/migration | README của module |
| Route API | [bảng route](modules/api/api.md) |
| Bảng hoặc migration | [bảng dữ liệu](modules/csdl/du-lieu.md) |
| Thêm chức năng | Thư mục mới trong `features/<vai-tro>/`, thêm vào README của vai trò và mục lục ở trên |
| Quyết định kiến trúc | File mới trong [decisions/](decisions/) |

Chỉ sửa tài liệu, đổi tên biến, refactor không đổi hành vi thì không cần changelog.

### Changelog

- Tên file: `yyyymmdd-<ticket>.md`, ví dụ `20261205-g14-lo-trinh-chot.md`; ngày là ngày merge (hoặc ngày commit khi chưa merge).
- Một ticket đụng nhiều chức năng: mỗi chức năng một file cùng tên, mỗi file chỉ ghi phần thay đổi của chức năng đó.
- File changelog đã ghi thì không sửa nội dung, trừ lỗi chính tả hoặc bổ sung link PR; thay đổi sau ghi ở file mới.
- Mẫu:

```markdown
# G14 — Chốt chặng

- Ngày: 2026-12-05 · Nhánh: `sdt2/g14-lo-trinh-chot` · PR: <link>

## Thay đổi
- <người dùng thấy gì khác, luật gì khác>

## Vì sao
<một đoạn ngắn; bỏ mục nếu hiển nhiên>

## Ảnh hưởng dữ liệu
<migration, bảng mới; bỏ mục nếu không có>

## Đã kiểm tra
<lệnh test, thử tay trên màn nào>
```

Kế hoạch cá nhân hoá lộ trình (nguồn của chốt chặng) nằm ngoài repo, trong Project doc `claude/ke-hoach-ca-nhan-hoa-lo-trinh-2026-12-05.md`.
