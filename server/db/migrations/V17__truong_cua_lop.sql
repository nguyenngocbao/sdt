-- G22: tên trường của lớp (điền ở popup Tạo lớp). Không bắt buộc ở mức CSDL để lớp cũ vẫn hợp lệ.
-- Không đưa vào các bảng xuất CSV ẩn danh (xem server/src/xuat.mjs).
ALTER TABLE lop_hoc ADD COLUMN IF NOT EXISTS truong TEXT;
