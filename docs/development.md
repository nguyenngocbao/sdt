# Phát triển

Lệnh nằm trong `scripts` của [package.json](../package.json); trang này giải thích khi nào dùng lệnh nào.

## Yêu cầu

- Node.js 22 trở lên.
- Docker (cho API và CSDL khi chạy giao diện dev, hoặc chạy cả hệ thống).

## Chạy

**Cả hệ thống bằng Docker** (giống bản triển khai, cổng 8080):

```bash
TAO_TAI_KHOAN_MAU=true docker compose up -d --build
```

**Giao diện dev có hot reload** (cổng 3000): chạy API và CSDL bằng Docker, giao diện bằng Vite. Vite chuyển `/api` sang `localhost:4000`.

```bash
TAO_TAI_KHOAN_MAU=true docker compose up -d postgres migrate api
npm install
npm run dev
```

Cổng học sinh ở http://localhost:3000/, cổng giáo viên ở http://localhost:3000/giaovien. Tài khoản mẫu: [vận hành](operations.md#tài-khoản-mẫu).

Sửa code máy chủ thì dựng lại API: `docker compose up -d --build api`.

## Kiểm tra

| Lệnh | Làm gì | Khi nào |
|---|---|---|
| `npm run lint` | Typecheck TypeScript | Khi sửa `src/` |
| `npm run build` | Typecheck và build hai cổng vào `dist/` | Trước khi báo xong việc giao diện |
| `npm test` | Test luật thuần (chốt chặng, quy đổi điểm), không cần CSDL | Mọi lần |
| `npm run check` | `build` + `test` | **Chạy trước khi báo xong** |
| `npm run setup:test` | Cài phụ thuộc của máy chủ và bộ test (một lần) | Trước lần đầu chạy `test:db` |
| `npm run test:db` | Test API với PostgreSQL thật | Khi sửa `server/` |

`test:db` chạy 5 file trong `server/test/`: `nv.mjs` (nhiệm vụ, nháp, mốc, nộp, gợi ý, duyệt), `danh-gia.mjs` (chấm chỉ báo), `chot.mjs` (chốt chặng, mở chặng), `lop.mjs` (lớp, học sinh, phân quyền), `xuat.mjs` (CSV). Mỗi file tự dựng một cụm PostgreSQL tạm (gói `embedded-postgres`) ở thư mục tạm và cổng ngẫu nhiên, chạy toàn bộ migration và API thật chỉ nghe `127.0.0.1`, rồi xoá khi xong. Không đụng CSDL hay API đang chạy. Khung dùng chung ở `server/test/khung.mjs`.

Không chạy `test:db` bằng root (PostgreSQL từ chối). Nếu môi trường chặn tạo cụm PostgreSQL (`initdb`, `shmget` báo `Operation not permitted`), test in FAIL và trả mã 1: đó là thiếu bằng chứng, không phải lỗi của API.

## Cấu trúc mã nguồn

```
src/cong/          hai entry cổng (hocSinh, giaoVien) + UngDungCong dùng chung
src/screens/       mỗi màn một file: ManI (bài học), ManJ (em ở đâu), ManH (hướng dẫn),
                   ManL (tiến độ lớp), ManM (duyệt), ManE (chấm), ManN (chốt chặng), ManF (lớp), DangNhap
src/components/    hs/ (làm nhiệm vụ), nv/ (khảo sát, radar, bài nộp), hoso/ (chỉ báo, lộ trình), layout/, ui/
src/data/          kiểu và hàm gọi API theo feature, nội dung tĩnh (hướng dẫn, rubric, KHBD)
src/lib/           auth (phiên, lớp đang chọn), store (màn ↔ URL), cong.ts, dedai.ts
server/src/        app.mjs (điểm vào, định tuyến) và một file cho mỗi phần luật
server/db/         migration Flyway và Dockerfile của migrate
server/test/       test máy chủ
```

File nào thuộc feature nào: bảng "Đọc gì trước khi sửa" trong [AGENTS.md](../AGENTS.md).
