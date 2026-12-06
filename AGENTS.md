# AGENTS.md

SDT là hệ thống học tập thích ứng cho dạy học STEM lớp 10 (React + Vite ở `src/`, API Node ở `server/src/`, PostgreSQL qua Flyway). Đọc [docs/README.md](docs/README.md) để có bức tranh chung và thuật ngữ.

## Lệnh

Nguồn của lệnh là `scripts` trong [package.json](package.json); cách dựng môi trường ở [docs/development.md](docs/development.md).

- Chạy toàn bộ bằng Docker: `TAO_TAI_KHOAN_MAU=true docker compose up -d --build`
- Giao diện dev: `npm run dev`
- Cài phụ thuộc cho test có CSDL (một lần): `npm run setup:test`
- Chạy trước khi báo xong: `npm run check` (typecheck, build, test luật thuần). Sửa `server/` thì chạy thêm `npm run test:db`.

## Đọc gì trước khi sửa

| Khi sửa | Đọc trước (chức năng) | Module |
|---|---|---|
| `src/cong/`, `src/lib/store.tsx`, `src/lib/cong.ts`, `vite.config.ts`, `nginx.conf`, khung giao diện | [Đăng nhập và hai cổng](docs/features/chung/dang-nhap/README.md) | [web](docs/modules/web/README.md) |
| `server/src/khao-sat.mjs`, `src/components/nv/KhaoSat.tsx` | [Khảo sát](docs/features/hoc-sinh/khao-sat/README.md) | [luật](docs/modules/luat/README.md) |
| `server/src/nv*.mjs`, `lop-nv.mjs`, `src/components/hs/`, `src/screens/ManI_BaiHoc.tsx`, `ShellHocSinh.tsx`, `src/styles/hoc-sinh.css` (theo bản thiết kế FE đã duyệt) | [Bài học](docs/features/hoc-sinh/bai-hoc/README.md), [Gợi ý](docs/features/hoc-sinh/bai-hoc/goi-y.md) | [luật](docs/modules/luat/README.md) |
| `server/src/tong-quan.mjs`, `src/screens/ManJ_TongQuan.tsx`, `src/components/hoso/LoTrinhCaNhan.tsx`, `Radar.tsx` | [Kết quả của em](docs/features/hoc-sinh/ket-qua-cua-em/README.md) | |
| `server/src/lop-gv.mjs`, `src/screens/ManT_TrangChu.tsx` | [Trang chủ](docs/features/giao-vien/trang-chu/README.md), [Giáo viên](docs/features/giao-vien/README.md) | [API](docs/modules/api/README.md) |
| `server/src/viec-can-lam.mjs`, `src/screens/ManO_TongQuanLop.tsx`, menu hai tầng và số việc trong `src/components/layout/Shell.tsx`, giao diện giáo viên `src/styles/giao-vien.css` (theo bản thiết kế FE đã duyệt) | [Tổng quan lớp](docs/features/giao-vien/tong-quan-lop/README.md) | [web](docs/modules/web/README.md), [API](docs/modules/api/README.md) |
| `server/src/mo-bai.mjs`, `src/screens/ManP_BaiHoc.tsx`, `src/components/gv/`, `CongBoNv03.tsx` | [Bài học (giáo viên)](docs/features/giao-vien/bai-hoc/README.md), [Duyệt bài](docs/features/giao-vien/duyet-bai/README.md), [Bài học (học sinh)](docs/features/hoc-sinh/bai-hoc/README.md#khái-niệm-chính) | [API](docs/modules/api/README.md) |
| `src/screens/ManL_HocSinh.tsx`, `src/components/hoso/HoSoHocSinh.tsx` | [Học sinh](docs/features/giao-vien/hoc-sinh/README.md) | |
| `server/src/danh-gia.mjs`, `chi-bao.mjs`, `lo-trinh.mjs`, `nhiem-vu.mjs`, `src/components/gv/KhungXuLy.tsx`, `LoTrinhGv.tsx` | [Chấm](docs/features/giao-vien/cham/README.md) | [luật](docs/modules/luat/README.md) |
| `server/src/luat-chot.mjs`, `chot.mjs`, `chang.mjs`, `src/components/gv/KetQuaPhan.tsx` | [Chốt chặng](docs/features/giao-vien/chot-chang/README.md) | [luật](docs/modules/luat/README.md) |
| `server/src/lop.mjs`, `xuat.mjs`, `src/screens/ManF_QuanLyLop.tsx` (Cài đặt lớp) | [Lớp học](docs/features/giao-vien/lop-hoc/README.md), [Quản trị](docs/features/quan-tri/README.md) | |
| `src/data/huongDan.ts`, `GioiThieu.tsx`, `ManH_HuongDan.tsx` | [Hướng dẫn](docs/features/chung/huong-dan/README.md) | |
| Route trong `server/src/app.mjs` | | [API](docs/modules/api/README.md), [bảng route](docs/modules/api/api.md) |
| `server/db/migrations/` | | [CSDL](docs/modules/csdl/README.md), [bảng dữ liệu](docs/modules/csdl/du-lieu.md) |
| `docker-compose.yml`, `.env.example`, `Dockerfile` | [Vận hành](docs/operations.md) | |

## Quy ước

- Tên biến, hàm, file, mã trạng thái viết tiếng Việt không dấu (`nopNv`, `chot-chang`, `DA_DUYET`). Chữ hiển thị cho người dùng viết tiếng Việt có dấu, xưng "em" với học sinh, "cô" khi nói về giáo viên.
- Luật, ngưỡng, hệ số chỉ đặt ở file luật của feature (xem từng feature). Đổi số thì tăng hằng số phiên bản của file đó.
- Máy chủ tự tính gợi ý, trạng thái, bối cảnh; không nhận các giá trị này từ trình duyệt.
- Giao diện học sinh viết cho điện thoại trước (class gốc cho màn hẹp, mở rộng bằng `sm:`/`md:`), vùng chạm tối thiểu 44px.
- Migration: chỉ thêm file `V<n+1>__<mo_ta>.sql`, không sửa file đã có.
- Nhánh `sdt2/g<n>-<mo-ta>`, PR vào `stg`.

## Quy trình làm việc với AI

Áp dụng cho mọi phiên làm việc (đã thống nhất với người phụ trách, Bảo).

1. **Đề xuất trước, code sau.** Khi được nhờ xem hoặc đề xuất, trình bày phương án để duyệt; chỉ sửa khi được giao triển khai ("Duyệt, code đi").
2. **Giao diện: thiết kế duyệt rồi mới code.** Mọi việc FE (kể cả "thêm một video", một popup nhỏ) cần bản thiết kế chi tiết (bố cục, kích thước, cỡ chữ, màu, khoảng cách, trạng thái; dùng đúng token và font của dự án) gửi duyệt trước. Code khớp đúng bản duyệt; sau đó đo thông số thật và chụp màn thật đối chiếu; khác bản duyệt thì hỏi, không tự quyết. Việc nhỏ: bản mô tả ngắn kèm mẫu ASCII là đủ để duyệt.
3. **UX tối giản** cho người chưa từng dùng hệ thống: mỗi màn một việc, lời thường, không mã nội bộ.
4. **Hành động ra ngoài chỉ khi được nói rõ**: commit, push, mở hoặc sửa PR, xóa dữ liệu. Được duyệt cho việc nào thì làm việc đó, không suy rộng. Mật khẩu, token không in vào chat hay tài liệu.
5. **Báo xong gồm**: đã sửa gì, kiểm tra thế nào (`npm run check`, `npm run test:db`, đo giao diện), phần nào chưa xác minh. Đổi code thì đổi docs và changelog cùng commit.
6. **Xem thử**: dùng `npm run xem-thu` ([phát triển](docs/development.md#môi-trường-xem-thử-giữ-dữ-liệu-không-cần-docker)) để dữ liệu thử không mất khi sửa code.
7. **Tiết kiệm ngữ cảnh** (đo ở G24: phiên dài kèm nhiều ảnh là khoản tốn nhất):
   - Mỗi tính năng (G\<n\>) một phiên; cuối phiên commit nhánh và để tóm tắt trong changelog. Commit trước khi tách phiên, vì thay đổi chưa commit chỉ nằm trong thư mục của phiên đó.
   - Đo thông số giao diện bằng JS (`getComputedStyle`, `getBoundingClientRect`) trước; chỉ chụp ảnh ở tỷ lệ ~0,5 và vùng cần xem, một lần ở cuối. Tránh đọc cả cây trợ năng; dùng `find` hoặc JS trả về dữ liệu gọn.
   - Thiết kế mới dùng lại khung của bản trước và sửa bằng Edit, không viết lại cả trang.
   - Lọc kết quả lệnh dài (`npm run check`, `test:db`) bằng `grep`/`tail`; chạy kiểm tra đầy đủ một lần cuối.
   - Tài liệu hướng dẫn kèm ảnh viết một lần ở cuối đợt, dùng lại ảnh cũ.
8. **Nghiên cứu**: bộ câu khảo sát và ngưỡng là giả thuyết chưa thẩm định; luôn nói rõ khi báo cáo và không gọi là thang chuẩn.

## Không được làm

- Không commit `.env`, mật khẩu, khoá API; không ghi mật khẩu mẫu vào tài liệu.
- Không sửa hoặc xoá migration đã có; không bỏ các rule chặn UPDATE/DELETE trên bảng chỉ thêm.
- Không bật `TAO_TAI_KHOAN_MAU=true` trên máy chủ có dữ liệu thật.
- Không tự gọi mô hình AI cho học sinh: gợi ý hiện chỉ theo luật ([ADR 0002](docs/decisions/0002-goi-y-theo-luat-khong-goi-ai.md)).

## Cập nhật tài liệu

**Đổi code thì đổi docs trong cùng commit.** Quy tắc đầy đủ và mẫu changelog: [docs/README.md](docs/README.md#cập-nhật-tài-liệu-cùng-code). Tóm tắt:

- Đổi hành vi của một chức năng: sửa README của chức năng đó cho đúng trạng thái mới **và** thêm `docs/features/<vai-tro>/<chuc-nang>/changelog/yyyymmdd-<ticket>.md` (`<ticket>` theo tên nhánh, ví dụ `g14-lo-trinh-chot`).
- Đổi cấu trúc code hay quy ước: sửa README của module trong `docs/modules/`.
- Thêm hoặc đổi route: sửa [bảng route](docs/modules/api/api.md). Thêm bảng: sửa [bảng dữ liệu](docs/modules/csdl/du-lieu.md).
- Thêm chức năng: tạo thư mục trong `docs/features/<vai-tro>/`, thêm vào README của vai trò, mục lục `docs/README.md` và bảng "Đọc gì trước khi sửa" ở trên.
- Quyết định kiến trúc mới: thêm một file trong [docs/decisions/](docs/decisions/).
- Trước khi báo xong, kiểm lại: mỗi chức năng bị đổi hành vi đã có changelog của ticket hiện tại chưa.
