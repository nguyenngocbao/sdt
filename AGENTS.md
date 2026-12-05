# AGENTS.md

SDT là hệ thống học tập thích ứng cho dạy học STEM lớp 10 (React + Vite ở `src/`, API Node ở `server/src/`, PostgreSQL qua Flyway). Đọc [docs/README.md](docs/README.md) để có bức tranh chung và thuật ngữ.

## Lệnh

Nguồn của lệnh là `scripts` trong [package.json](package.json); cách dựng môi trường ở [docs/development.md](docs/development.md).

- Chạy toàn bộ bằng Docker: `TAO_TAI_KHOAN_MAU=true docker compose up -d --build`
- Giao diện dev: `npm run dev`
- Cài phụ thuộc cho test có CSDL (một lần): `npm run setup:test`
- Chạy trước khi báo xong: `npm run check` (typecheck, build, test luật thuần). Sửa `server/` thì chạy thêm `npm run test:db`.

## Đọc gì trước khi sửa

| Khi sửa | Đọc trước |
|---|---|
| `src/cong/`, `src/lib/store.tsx`, `src/lib/cong.ts`, `vite.config.ts`, `nginx.conf`, khung giao diện | [Cổng và đăng nhập](docs/features/cong-dang-nhap/README.md) |
| `server/src/khao-sat.mjs`, `src/components/nv/KhaoSat.tsx` | [Khảo sát đầu vào](docs/features/khao-sat/README.md) |
| `server/src/nv*.mjs`, `lop-nv.mjs`, `src/components/hs/`, `src/screens/ManI_BaiHoc.tsx`, `ManM_DuyetBai.tsx` | [Nhiệm vụ](docs/features/nhiem-vu/README.md), [Gợi ý](docs/features/nhiem-vu/goi-y.md) |
| `server/src/danh-gia.mjs`, `chi-bao.mjs`, `tong-quan.mjs`, `src/screens/ManE_Cham.tsx`, `ManJ_TongQuan.tsx` | [Đánh giá theo chỉ báo](docs/features/danh-gia/README.md) |
| `server/src/lo-trinh.mjs`, `nhiem-vu.mjs`, `src/components/hoso/LoTrinh*` | [Lộ trình cá nhân](docs/features/lo-trinh/README.md) |
| `server/src/luat-chot.mjs`, `chot.mjs`, `chang.mjs`, `src/screens/ManN_ChotChang.tsx` | [Chốt chặng](docs/features/chot-chang/README.md) |
| `server/src/lop.mjs`, `src/screens/ManF_QuanLyLop.tsx` | [Quản lý lớp](docs/features/quan-ly-lop/README.md) |
| `server/src/xuat.mjs` | [Xuất dữ liệu nghiên cứu](docs/features/xuat-nghien-cuu/README.md) |
| Route trong `server/src/app.mjs` | [API](docs/reference/api.md) |
| `server/db/migrations/` | [Dữ liệu](docs/reference/du-lieu.md), [ADR 0003](docs/decisions/0003-du-lieu-chi-them.md) |
| `docker-compose.yml`, `.env.example`, `Dockerfile` | [Vận hành](docs/operations.md) |

## Quy ước

- Tên biến, hàm, file, mã trạng thái viết tiếng Việt không dấu (`nopNv`, `chot-chang`, `DA_DUYET`). Chữ hiển thị cho người dùng viết tiếng Việt có dấu, xưng "em" với học sinh, "cô" khi nói về giáo viên.
- Luật, ngưỡng, hệ số chỉ đặt ở file luật của feature (xem từng feature). Đổi số thì tăng hằng số phiên bản của file đó.
- Máy chủ tự tính gợi ý, trạng thái, bối cảnh; không nhận các giá trị này từ trình duyệt.
- Giao diện học sinh viết cho điện thoại trước (class gốc cho màn hẹp, mở rộng bằng `sm:`/`md:`), vùng chạm tối thiểu 44px.
- Migration: chỉ thêm file `V<n+1>__<mo_ta>.sql`, không sửa file đã có.
- Nhánh `sdt2/g<n>-<mo-ta>`, PR vào `stg`.

## Không được làm

- Không commit `.env`, mật khẩu, khoá API; không ghi mật khẩu mẫu vào tài liệu.
- Không sửa hoặc xoá migration đã có; không bỏ các rule chặn UPDATE/DELETE trên bảng chỉ thêm.
- Không bật `TAO_TAI_KHOAN_MAU=true` trên máy chủ có dữ liệu thật.
- Không tự gọi mô hình AI cho học sinh: gợi ý hiện chỉ theo luật ([ADR 0002](docs/decisions/0002-goi-y-theo-luat-khong-goi-ai.md)).

## Cập nhật tài liệu

- Đổi hành vi của một feature: cập nhật `docs/features/<feature>/` trong cùng commit.
- Thêm hoặc đổi route: cập nhật [docs/reference/api.md](docs/reference/api.md). Thêm bảng: cập nhật [docs/reference/du-lieu.md](docs/reference/du-lieu.md).
- Thêm feature mới: tạo thư mục docs cho nó, thêm vào mục lục [docs/README.md](docs/README.md) và bảng "Đọc gì trước khi sửa" ở trên.
- Quyết định kiến trúc mới: thêm một file trong [docs/decisions/](docs/decisions/).
- Lịch sử từng đợt (G1, G2…) nằm ở commit và PR, không ghi vào docs.
