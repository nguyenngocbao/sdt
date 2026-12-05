-- G14: chốt chặng và nhánh lộ trình. Hệ thống gợi ý nhánh, giáo viên quyết định; mọi bảng chỉ-thêm (sửa = hàng mới).

-- Giáo viên gắn nhãn loại giả thuyết NV01 (dùng cho chốt nhanh trước tiết 1). Bản mới nhất được dùng.
CREATE TABLE IF NOT EXISTS nhan_gia_thuyet (
  id        BIGSERIAL PRIMARY KEY,
  ma_hs     TEXT NOT NULL REFERENCES hoc_sinh(ma),
  loai      TEXT NOT NULL CHECK (loai IN ('LUONG_GIAY','HINH_DANG','CHUA_RO')),
  gv        TEXT NOT NULL REFERENCES nguoi_dung(id),
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nhan_gt ON nhan_gia_thuyet (ma_hs, id DESC);
CREATE RULE nhan_gia_thuyet_khong_sua AS ON UPDATE TO nhan_gia_thuyet DO INSTEAD NOTHING;
CREATE RULE nhan_gia_thuyet_khong_xoa AS ON DELETE TO nhan_gia_thuyet DO INSTEAD NOTHING;

-- Quyết định nhánh ở mỗi chốt. nhanh_goi_y do máy chủ tính lại lúc ghi (không nhận từ trình duyệt); du_lieu giữ ảnh chụp đầu vào.
-- Giáo viên chọn khác gợi ý thì bắt buộc ghi lí do. Ghi lại cùng chốt = hàng mới, bản mới nhất được dùng.
CREATE TABLE IF NOT EXISTS quyet_dinh_nhanh (
  id             BIGSERIAL PRIMARY KEY,
  ma_hs          TEXT NOT NULL REFERENCES hoc_sinh(ma),
  chot           TEXT NOT NULL CHECK (chot IN ('NHANH','C1','C2','C3','CUOI')),
  nhanh_goi_y    TEXT CHECK (nhanh_goi_y IN ('CUNG_CO','CHUAN','MO_RONG')),
  nhanh_gv       TEXT NOT NULL CHECK (nhanh_gv IN ('CUNG_CO','CHUAN','MO_RONG')),
  li_do          TEXT CHECK (li_do IS NULL OR length(li_do) <= 500),
  bai_bu         JSONB NOT NULL DEFAULT '[]'::jsonb,
  du_lieu        JSONB NOT NULL DEFAULT '{}'::jsonb,
  luat_phien_ban TEXT NOT NULL,
  gv             TEXT NOT NULL REFERENCES nguoi_dung(id),
  thoi_diem      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (nhanh_goi_y IS NULL OR nhanh_gv = nhanh_goi_y OR length(btrim(coalesce(li_do, ''))) > 0)
);
CREATE INDEX IF NOT EXISTS idx_qdn ON quyet_dinh_nhanh (ma_hs, chot, id DESC);
CREATE RULE quyet_dinh_nhanh_khong_sua AS ON UPDATE TO quyet_dinh_nhanh DO INSTEAD NOTHING;
CREATE RULE quyet_dinh_nhanh_khong_xoa AS ON DELETE TO quyet_dinh_nhanh DO INSTEAD NOTHING;
