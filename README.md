# SDT — Hệ thống học tập thích ứng theo hướng cá nhân hóa

**Đề tài:** Xây dựng hệ thống học tập thích ứng theo hướng cá nhân hóa trong dạy học STEM môn Công nghệ lớp 10.
**Chủ đề triển khai đầu tiên:** Thiết kế cầu giấy chịu lực (5 hoạt động STEM, 7 phiếu P0, E1–E5, P1).
**Triết lí:** cùng mục tiêu – khác hành trình – tiến bộ theo từng cá nhân; AI đồng hành, không thay thế tư duy người học.

Quy trình: nhánh `sdt2/g<n>-…` → merge vào `stg` để thử → Phương duyệt → merge `main`.

## Hệ thống hiện làm được gì

- Ba cổng đăng nhập (học sinh, giáo viên, quản trị), phân quyền theo lớp; giáo viên dạy nhiều lớp.
- Khảo sát đầu vào 18 câu, dùng để chọn thời điểm mở gợi ý.
- 12 nhiệm vụ (13 phần nộp vì NV11 tách 11A, 11B), đi từng màn, tự lưu nháp, giữ bản đầu ở các mốc. NV06, NV07, NV10, NV11A cần giáo viên duyệt. Bài nộp chỉ thêm, không sửa đè (chặn ở CSDL).
- Gợi ý hệ thống: câu soạn sẵn và chọn theo luật, chỉ mở sau khi học sinh đã tự thử và qua một phần thời lượng. **Không gọi mô hình AI nào.**
- Góp ý bạn ẩn danh; giáo viên công bố phần chốt NV03.
- Học sinh xem radar 4 hợp phần và lộ trình được giao; giáo viên xem tiến độ lớp, duyệt, chấm M1–M4 theo chỉ báo, giao lộ trình.
- Chế độ lớp đối chứng (chỉ thu bài, không gợi ý) và xuất CSV ẩn danh cho nghiên cứu.

Câu hỏi, rubric, câu gợi ý và ánh xạ chỉ báo là bản tạm, chưa được thẩm định sư phạm.

Học sinh và giáo viên dùng hai cổng độc lập: hai trang HTML, hai bản build JS riêng, đường dẫn riêng, không liên kết sang nhau. Học sinh là cổng mặc định ở gốc tên miền, không có trang chọn cổng. Cổng học sinh thiết kế cho điện thoại trước (thanh tab ở đáy, nút đi tiếp dính đáy); xem `src/README.md`.

| Cổng | Đường dẫn | Màn | Entry |
|---|---|---|---|
| Học sinh | `/` → `/bai-hoc` · `/tong-quan` · `/huong-dan` | Bài học · Em ở đâu · Hướng dẫn | `index.html` → `src/cong/hocSinh.tsx` |
| Giáo viên | `/giaovien` → `/giaovien/tien-do` · `duyet-bai` · `cham` · `chot-chang` · `lop-hoc` · `huong-dan` | Tiến độ lớp · Duyệt bài · Chấm · Chốt chặng · Lớp học · Hướng dẫn | `giaovien.html` → `src/cong/giaoVien.tsx` |
| Quản trị | `/quantri/…` | như giáo viên | dùng chung `giaovien.html` |

Đường dẫn cũ chuyển hướng 301: `/hoc-sinh…`, `/dang-nhap/hoc-sinh` → `/`; `/giao-vien…`, `/dang-nhap/giao-vien` → `/giaovien`; `/quan-tri…` → `/quantri`. Phiên đăng nhập là một cookie chung cho cả tên miền: mở cổng không đúng vai trò sẽ thấy thông báo kèm nút sang đúng cổng hoặc đăng xuất. Muốn đưa cổng giáo viên sang tên miền riêng, chép khối `location ~ ^/(giaovien|quantri)` trong `nginx.conf` sang server block mới.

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

| Vai trò | Đường dẫn | Tài khoản |
|---|---|---|
| Học sinh | `/` | `duc.tran@sdt.local`, `anh.nguyen@sdt.local`, `baotran.lam@sdt.local` |
| Giáo viên | `/giaovien` | `giaovien@sdt.local` |
| Quản trị | `/quantri` | `quantri@sdt.local` |

Mật khẩu mẫu không ghi ở đây; người quản trị môi trường thử cung cấp. Không bật tài khoản mẫu trên máy chủ công khai có dữ liệu thật.

Tắt tài khoản mẫu đã lỡ tạo trên bản thật (đặt cờ không hoạt động, không xoá dữ liệu):

```sql
UPDATE nguoi_dung SET dang_hoat_dong = false WHERE email LIKE '%@sdt.local';
```

## Chạy phát triển

```bash
docker compose up -d postgres migrate api   # API + CSDL (đặt TAO_TAI_KHOAN_MAU=true trong .env)
npm install && npm run dev                  # http://localhost:3000 (học sinh), /giaovien
```

Vite chuyển tiếp `/api` sang `localhost:4000`. Kiểm tra: `npm run build`; test máy chủ xem `server/test/README.md`.

## Cấu trúc

```
src/cong/         hai entry cổng (hocSinh, giaoVien) + UngDungCong dùng chung
src/screens/      ManI (bài học), ManJ (em ở đâu), ManH (hướng dẫn); ManL (tiến độ), ManM (duyệt), ManE (chấm), ManN (chốt chặng), ManF (lớp); DangNhap
src/components/   hs/ (màn làm nhiệm vụ), nv/ (khảo sát, radar, bài nộp), hoso/ (chỉ báo, lộ trình), layout/ (Shell giáo viên, ShellHocSinh), ui/
src/data/         nv.ts (kiểu + API), chot.ts, huongDan.ts, rubric.ts (tạm), khbd.ts, catalog.ts
src/lib/          auth, store (màn ↔ URL), cong.ts (đường dẫn từng cổng), dedai.ts
server/src/       app.mjs, nv-man.mjs (nội dung từng màn), nv.mjs (luật nhiệm vụ, gợi ý), lop-nv.mjs, khao-sat.mjs,
                  tong-quan.mjs, danh-gia.mjs, chi-bao.mjs, lo-trinh.mjs, lop.mjs, xuat.mjs, luat-chot.mjs, chot.mjs, chang.mjs
server/db/migrations/   Flyway; chỉ thêm file mới, không sửa file đã chạy
```

Tài liệu: `docs/g11-hoc-theo-man.md`, `docs/g14-chot-chang.md`, `server/test/README.md`. `src/README.md` mô tả hai cổng và cổng học sinh mobile first; `server/src/README.md` còn mô tả bản cũ.
