# Module CSDL

PostgreSQL 16; schema do Flyway quản lý trong `server/db/migrations/`, image migrate ở `server/db/Dockerfile.migrate`. Bảng nào dùng cho chức năng nào: [du-lieu.md](du-lieu.md).

## Viết migration

- Thêm file mới `V<n+1>__<mo_ta_khong_dau>.sql`. Không sửa, đổi tên hay xoá file đã có: máy chủ nào đã chạy file đó sẽ báo lệch checksum.
- Viết idempotent khi có thể (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`).
- Dòng đầu file là comment một câu nói migration làm gì.
- Bảng chứa minh chứng học tập phải chỉ thêm ([ADR 0003](../../decisions/0003-du-lieu-chi-them.md)): thêm hai rule ngay khi tạo bảng.

  ```sql
  CREATE RULE <bang>_khong_sua AS ON UPDATE TO <bang> DO INSTEAD NOTHING;
  CREATE RULE <bang>_khong_xoa AS ON DELETE TO <bang> DO INSTEAD NOTHING;
  ```

- Ràng buộc nghiệp vụ quan trọng đặt cả bằng `CHECK` ở CSDL, không chỉ ở API (ví dụ `quyet_dinh_nhanh`: khác gợi ý thì phải có lí do).
- Chống gửi trùng: cột `ma_gui` + unique index một phần (`WHERE ma_gui IS NOT NULL`).

## Áp và kiểm tra

- Docker: `migrate` chạy trước `api` mỗi lần `docker compose up`; xem [vận hành](../../operations.md#migration).
- Test: `npm run test:db` dựng CSDL tạm và chạy toàn bộ migration từ đầu, nên migration lỗi sẽ làm test lỗi.

## Lưu ý khi viết code

Lệnh UPDATE/DELETE trên bảng chỉ thêm **không báo lỗi** nhưng không có tác dụng. Muốn "sửa" thì INSERT dòng mới (thường kèm `thay_the_cho`) và đọc bản mới nhất (`ORDER BY id DESC LIMIT 1` hoặc `DISTINCT ON`).
