# Kiến trúc

## Các phần chạy

```
Trình duyệt ──► web (nginx :80, cổng ngoài 8080)
                 ├─ /, /bai-hoc, …           → index.html     (cổng học sinh)
                 ├─ /giaovien/*, /quantri/*  → giaovien.html  (cổng giáo viên, quản trị)
                 └─ /api/*, /health          → api (Node :4000)
                                                  └─► postgres (16, chỉ mạng Docker nội bộ)
migrate (Flyway) chạy server/db/migrations rồi thoát; api chỉ khởi động sau khi migrate xong.
```

| Phần | Mã nguồn | Vai trò |
|---|---|---|
| web | `src/`, `index.html`, `giaovien.html`, `nginx.conf`, `Dockerfile` | React 19 + Vite + Tailwind v4, build thành file tĩnh do nginx phục vụ |
| api | `server/src/` (`app.mjs` là điểm vào) | Node thuần (`node:http`), một tiến trình: xác thực, phân quyền, toàn bộ luật nghiệp vụ |
| postgres | volume `postgres_data` | Dữ liệu bền; nhiều bảng chỉ thêm, xem [dữ liệu](reference/du-lieu.md) |
| migrate | `server/db/migrations/`, `server/db/Dockerfile.migrate` | Áp các file `V<n>__*.sql` còn thiếu mỗi lần `docker compose up` |

Khi phát triển, Vite (cổng 3000) thay nginx: plugin `sdt-cong-rieng` trong `vite.config.ts` làm cùng việc chọn trang HTML và chuyển hướng như `nginx.conf`, và chuyển `/api` sang `localhost:4000`. Hai nơi này phải giữ khớp nhau.

## Hai cổng trong một bản build

Vite build hai trang (multi-page): `index.html` → `src/cong/hocSinh.tsx` và `giaovien.html` → `src/cong/giaoVien.tsx`. Hai entry chỉ khai báo cấu hình và gọi `chayCong` trong `src/cong/UngDungCong.tsx` (kiểm tra phiên, form đăng nhập, khung giao diện). Mỗi màn được nạp lười nên mã màn giáo viên không nằm trong phần học sinh tải về. Chi tiết: [Cổng và đăng nhập](features/cong-dang-nhap/README.md), lý do: [ADR 0001](decisions/0001-hai-cong-doc-lap.md).

## Phiên và phân quyền

- Đăng nhập tạo cookie `sdt_session` (HttpOnly, `SameSite=Lax`, 12 giờ, `Secure` khi `COOKIE_SECURE=true`), ký bằng `SESSION_SECRET`. Cookie dùng chung cả tên miền, nên một trình duyệt chỉ có một phiên dù mở cổng nào.
- Mật khẩu băm `scrypt`. Mỗi yêu cầu đọc lại người dùng từ CSDL; tài khoản bị khoá (`dang_hoat_dong = false`) mất phiên ngay.
- Ba vai trò: `HOC_SINH`, `GIAO_VIEN`, `QUAN_TRI`. API học sinh chỉ nhận học sinh; API `/api/gv/*` nhận giáo viên và quản trị.
- Giáo viên dạy nhiều lớp: trình duyệt gửi header `x-lop-id` theo lớp đang chọn; máy chủ chỉ nhận lớp giáo viên được gán và mọi truy vấn lớp dùng lớp đó.
- Thao tác quan trọng của giáo viên và quản trị (duyệt, công bố, chốt, sửa học sinh, tạo tài khoản) ghi vào `nhat_ky_kiem_toan`.

## Luồng dữ liệu chính

1. Học sinh làm [khảo sát đầu vào](features/khao-sat/README.md) → mức hỗ trợ ban đầu.
2. Học sinh làm [nhiệm vụ](features/nhiem-vu/README.md) theo từng màn: nháp → mốc → bài nộp; xin [gợi ý](features/nhiem-vu/goi-y.md) khi đủ điều kiện. Mỗi lần xin gợi ý là một sự kiện, quyết định bối cảnh tự làm hay có hỗ trợ.
3. Giáo viên duyệt bài cần duyệt (mở nhiệm vụ sau) và [chấm chỉ báo](features/danh-gia/README.md) M1–M4 trên bài nộp.
4. Từ mức đã chấm: hệ thống đề xuất [lộ trình cá nhân](features/lo-trinh/README.md) và gợi ý nhánh ở mỗi [chốt chặng](features/chot-chang/README.md); giáo viên xác nhận. Chốt một chặng mở chặng sau cho em đó.
5. Học sinh xem "Em ở đâu": radar 4 hợp phần, điểm các chặng đã chốt, lộ trình được giao.
6. Giáo viên [xuất CSV ẩn danh](features/xuat-nghien-cuu/README.md) cho nghiên cứu.

[Chế độ lớp](features/quan-ly-lop/README.md) đối chứng tắt bước gợi ý (2) và chốt nhánh (4) để so sánh với lớp thực nghiệm.

## Nguyên tắc xuyên suốt

- Luật và ngưỡng là hàm thuần, mỗi nhóm nằm ở một file có hằng số phiên bản (`luat-chot.mjs`, `nhiem-vu.mjs`, `khao-sat.mjs`, `nv.mjs`). Đổi số thì tăng phiên bản để dữ liệu ghi sau mang dấu mới.
- Máy chủ tự tính lại gợi ý và trạng thái từ dữ liệu, không tin số trình duyệt gửi lên.
- Dữ liệu học tập chỉ thêm, chặn sửa/xoá ở CSDL: [ADR 0003](decisions/0003-du-lieu-chi-them.md).
- Hệ thống gợi ý, giáo viên quyết định: [ADR 0004](decisions/0004-he-thong-goi-y-giao-vien-quyet-dinh.md).
