# Vận hành

Hệ thống chạy bằng Docker Compose gồm `postgres`, `migrate`, `api`, `web`; xem [kiến trúc](architecture.md).

## Biến môi trường

Mẫu và giải thích từng biến: [.env.example](../.env.example). Chép thành `.env` (không commit) trước khi chạy ở bất kỳ đâu ngoài máy cá nhân. Ở máy chủ thật bắt buộc:

- `SESSION_SECRET`: chuỗi dài, ngẫu nhiên; đổi giá trị này làm mọi phiên đăng nhập hết hiệu lực.
- `POSTGRES_PASSWORD`: mật khẩu mạnh, riêng.
- `COOKIE_SECURE=true` sau khi đã có HTTPS.
- `TAO_TAI_KHOAN_MAU=false` (mặc định).

Các biến `AI_*` là phần còn lại của tính năng AI cũ; code hiện tại không đọc chúng, để trống.

## Đưa lên máy chủ

1. Cài Docker Engine và Docker Compose plugin; chép thư mục dự án lên máy chủ.
2. Tạo `.env` như trên.
3. `docker compose up -d --build`. PostgreSQL chỉ ở mạng Docker nội bộ; API chỉ mở `127.0.0.1:4000`. Không mở cổng CSDL ra Internet.
4. Đặt reverse proxy HTTPS (nginx, Caddy…) trỏ tới `http://127.0.0.1:8080` (đổi bằng `WEB_PORT`), rồi trỏ tên miền về máy chủ.

Rebuild `web`/`api` không mất dữ liệu: dữ liệu nằm trong volume `postgres_data`.

Muốn cổng giáo viên ở tên miền riêng: chép khối `location ~ ^/(giaovien|quantri)` trong `nginx.conf` sang server block của tên miền đó.

## Migration

- Thêm file mới `server/db/migrations/V<n>__<mo_ta>.sql` với số tăng dần. **Không sửa file đã chạy** trên bất kỳ máy chủ nào.
- `docker compose up -d --build` tự áp phần còn thiếu trước khi API khởi động; CSDL tạo trước khi có Flyway được coi là phiên bản 0 (V1, V2 viết idempotent).
- Xem trạng thái: `docker compose run --rm migrate info`.

## Sao lưu

Sao lưu trước mỗi lần nâng cấp lớn:

```bash
docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > backup-sdt.sql
```

Xoá toàn bộ dữ liệu (chỉ máy phát triển): `docker compose down -v`.

## Tài khoản mẫu

Chỉ tạo khi `TAO_TAI_KHOAN_MAU=true`; dùng cho máy phát triển và staging, không bật trên máy chủ có dữ liệu thật. Tất cả thuộc lớp `10A1`.

| Vai trò | Đăng nhập ở | Tài khoản |
|---|---|---|
| Học sinh | `/` | `duc.tran@sdt.local`, `anh.nguyen@sdt.local`, `baotran.lam@sdt.local` |
| Giáo viên | `/giaovien` | `giaovien@sdt.local` |
| Quản trị | `/quantri` | `quantri@sdt.local` |

Mật khẩu mẫu không ghi trong tài liệu; người quản trị môi trường thử cung cấp.

Lỡ tạo tài khoản mẫu trên bản thật thì tắt (không xoá dữ liệu):

```sql
UPDATE nguoi_dung SET dang_hoat_dong = false WHERE email LIKE '%@sdt.local';
```

Lưu ý: học sinh thêm hàng loạt mà không nhập email cũng nhận email `@sdt.local`; lệnh trên sẽ khoá cả các tài khoản đó, nên lọc thêm theo mã nếu cần.

## Xử lý sự cố

| Hiện tượng | Kiểm tra |
|---|---|
| `api` không lên | `docker compose logs migrate`: migration lỗi thì API không khởi động |
| Đăng nhập xong vẫn bị đẩy ra | `COOKIE_SECURE=true` trong khi đang truy cập bằng HTTP |
| Đường dẫn cũ chuyển hướng mất cổng `:8080` | `nginx.conf` cần `absolute_redirect off` (đã có) |
| Giáo viên không thấy học sinh | Giáo viên chưa được gán vào lớp, hoặc đang chọn lớp khác ở thanh đầu |
