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

`test:db` chạy 6 file trong `server/test/`: `nv.mjs` (nhiệm vụ, nháp, mốc, nộp, gợi ý, duyệt), `mo-bai.mjs` (mở bài cho lớp, học sinh chỉ thấy bài đã mở), `danh-gia.mjs` (chấm chỉ báo), `chot.mjs` (chốt chặng, mở chặng), `lop.mjs` (lớp, học sinh, phân quyền), `xuat.mjs` (CSV). Mỗi file tự dựng một cụm PostgreSQL tạm (gói `embedded-postgres`) ở thư mục tạm và cổng ngẫu nhiên, chạy toàn bộ migration và API thật chỉ nghe `127.0.0.1`, rồi xoá khi xong. Không đụng CSDL hay API đang chạy. Khung dùng chung ở `server/test/khung.mjs`; khung mở sẵn mọi bài cho lớp mẫu `10A1`, test cần kiểm luật mở bài truyền `{ moTatCa: false }`.

Không chạy `test:db` bằng root (PostgreSQL từ chối). Nếu môi trường chặn tạo cụm PostgreSQL (`initdb`, `shmget` báo `Operation not permitted`), test in FAIL và trả mã 1: đó là thiếu bằng chứng, không phải lỗi của API.

## Cấu trúc mã nguồn

- Giao diện `src/`: [module web](modules/web/README.md).
- Máy chủ `server/src/`: [module API](modules/api/README.md); file chứa luật: [module luật](modules/luat/README.md).
- Migration `server/db/`: [module CSDL](modules/csdl/README.md).
- Test `server/test/`: xem mục Kiểm tra ở trên.

File nào thuộc chức năng nào: bảng "Đọc gì trước khi sửa" trong [AGENTS.md](../AGENTS.md).
