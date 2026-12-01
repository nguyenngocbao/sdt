# SDT — Hệ thống học tập thích ứng theo hướng cá nhân hóa

**Đề tài:** Xây dựng hệ thống học tập thích ứng theo hướng cá nhân hóa trong dạy học STEM môn Công nghệ lớp 10.
**Chủ đề triển khai đầu tiên:** Thiết kế cầu giấy chịu lực (5 hoạt động STEM, 7 phiếu P0, E1–E5, P1).
**Triết lí:** cùng mục tiêu – khác hành trình – tiến bộ theo từng cá nhân; AI đồng hành, không thay thế tư duy người học.

Kế hoạch nâng cấp SDT 2.0: `requirements/KE-HOACH-SDT-2.md`. Quy trình: nhánh `sdt2/g<n>-…` → PR vào `stg` → Phương duyệt → merge `main`.

## Hệ thống hiện làm được gì

- Ba cổng đăng nhập (học sinh, giáo viên, quản trị), phân quyền theo lớp; giáo viên dạy nhiều lớp.
- Học sinh nộp đủ 7 phiếu; E4/E5 có bảng lần thử. Nộp lại tạo bản mới, bản cũ giữ nguyên (append-only, chặn ở CSDL).
- Luật rẽ nhánh N4.1–N4.5, N5.1, N5.3, N5.4 (hàm thuần, có test). N5.2 chờ AI.
- Giáo viên duyệt gợi ý (Gửi / Sửa / Tôi tự nói / Bỏ); học sinh và giáo viên trao đổi quanh gợi ý.
- Màn lớp, ghi quan sát nhanh (hàng đợi offline), quản lý lớp và học sinh hàng loạt.

**Chưa có:** AI, màn chấm M1–M4 (trang chờ), hồ sơ năng lực, lộ trình cá nhân, báo cáo tự làm/có hỗ trợ, giới thiệu lần đầu và trang Hướng dẫn. Bảng mô tả mức đang là bản tạm `BMM_v0.0-demo`.

| Màn | Vai trò |
|---|---|
| A — Việc của em · B — Bài đã nộp | Học sinh |
| C — Lớp tôi · D — Duyệt gợi ý · E — Chấm | Giáo viên |
| F — Quản lý lớp | Giáo viên, quản trị |

## Chạy bằng Docker (khuyến nghị)

```bash
docker compose up -d --build    # http://localhost:8080
```

Docker dựng đủ `web` (React/nginx), `api` (xác thực + phân quyền) và `postgres`. Schema do Flyway quản lý: service `migrate` chạy các file `server/db/migrations/V*__*.sql` mỗi lần `up` rồi mới cho `api` khởi động. Trước khi triển khai thật, đặt `TAO_TAI_KHOAN_MAU=false` (mặc định) và đặt biến `SESSION_SECRET` dài, ngẫu nhiên và `COOKIE_SECURE=true` sau khi đã có HTTPS; không dùng giá trị mặc định.

Để xoá toàn bộ dữ liệu phát triển và dựng lại:

```bash
docker compose down -v
docker compose up -d --build
```

## Đưa lên server

1. Cài Docker Engine và Docker Compose plugin trên VPS; chép thư mục dự án lên máy chủ.
2. Tạo `.env` từ `.env.example`, thay toàn bộ secret/mật khẩu mặc định bằng giá trị dài, ngẫu nhiên; đặt `COOKIE_SECURE=true` nếu site đã có HTTPS.
3. Chạy `docker compose up -d --build`. PostgreSQL chỉ ở mạng Docker nội bộ; không mở cổng DB ra Internet.
4. Đặt nginx/Caddy của server làm reverse proxy HTTPS tới `http://127.0.0.1:8080`, rồi trỏ domain vào VPS.

Nâng cấp schema: thêm file mới `server/db/migrations/V<n>__<mo_ta>.sql` (số tăng dần, không sửa file đã chạy trên server). `docker compose up -d --build` tự áp dụng phần còn thiếu, kể cả trên volume Postgres cũ tạo trước khi có Flyway (baseline phiên bản 0, V1/V2 idempotent). Xem trạng thái: `docker compose run --rm migrate info`.

Dữ liệu bền trong volume `postgres_data`: rebuild `web`/`api` không làm mất dữ liệu. Backup trước mỗi lần nâng cấp lớn:

```bash
docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > backup-sdt.sql
```

## Tài khoản mẫu (chỉ staging/dev)

Tài khoản mẫu **không** được tạo trừ khi đặt `TAO_TAI_KHOAN_MAU=true`. Bản thật phải để `false`.

| Vai trò | Đường dẫn | Tài khoản | Mật khẩu |
|---|---|---|---|
| Học sinh | `/dang-nhap/hoc-sinh` | `duc.tran@sdt.local`, `anh.nguyen@sdt.local`, `baotran.lam@sdt.local` (chưa làm phiếu nào) | `Demo@123` |
| Giáo viên | `/dang-nhap/giao-vien` | `giaovien@sdt.local` | `Demo@123` |
| Quản trị | `/dang-nhap/quan-tri` | `quantri@sdt.local` | `Demo@123` |

Tắt tài khoản mẫu đã lỡ tạo trên bản thật (đặt cờ không hoạt động, không xoá dữ liệu):

```sql
UPDATE nguoi_dung SET dang_hoat_dong = false WHERE email LIKE '%@sdt.local';
```

## Chạy phát triển

```bash
docker compose up -d postgres migrate api   # API + CSDL (đặt TAO_TAI_KHOAN_MAU=true trong .env)
npm install && npm run dev                  # http://localhost:3000
```

Vite chuyển tiếp `/api` sang `localhost:4000`. Kiểm tra: `npm run build`; test máy chủ xem `server/test/README.md`.

## Cấu trúc

```
src/screens/      ManA…ManF, DangNhap
src/components/   phieu/ (form phiếu), goiy/ (thẻ gợi ý, trao đổi), quansat/, layout/, ui/
src/data/         mauPhieu.ts, phieu.ts, rubric.ts (tạm), khbd.ts, catalog.ts
src/lib/          auth, store, dedai.ts (tên đề tài)
server/src/       app.mjs, re-nhanh.mjs, goi-y-luat.mjs, duyet-goi-y.mjs, trao-doi.mjs, quan-sat.mjs, lop.mjs
server/db/migrations/   V1…V4 (Flyway; chỉ thêm file mới, không sửa file đã chạy)
```

Tài liệu từng phần: `src/README.md` (giao diện), `server/src/README.md` (luật rẽ nhánh, API), `server/test/README.md`.
