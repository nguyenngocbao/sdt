-- G2: học sinh quyết định với TỪNG gợi ý (dùng / điều chỉnh / không dùng / chưa quyết định) kèm lí do.
-- Append-only: đổi ý là thêm dòng mới, dòng mới nhất là quyết định hiện hành; dòng cũ giữ nguyên làm vết.
CREATE TABLE IF NOT EXISTS quyet_dinh_goi_y (
  id          BIGSERIAL PRIMARY KEY,
  goi_y_id    BIGINT NOT NULL REFERENCES goi_y(id),
  ma_hs       TEXT NOT NULL REFERENCES hoc_sinh(ma),
  lua_chon    TEXT NOT NULL CHECK (lua_chon IN ('DUNG','DIEU_CHINH','KHONG_DUNG','CHUA')),
  ly_do_nhanh TEXT,                               -- mã lí do chọn nhanh
  ly_do       TEXT,                               -- chữ em viết
  ma_gui      TEXT,                               -- khóa chống gửi trùng do máy khách sinh
  thoi_diem   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (lua_chon NOT IN ('DIEU_CHINH','KHONG_DUNG') OR length(btrim(coalesce(ly_do, ''))) > 0)
);
CREATE INDEX IF NOT EXISTS idx_qd_goi_y ON quyet_dinh_goi_y (goi_y_id, id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_qd_ma_gui ON quyet_dinh_goi_y (ma_hs, ma_gui) WHERE ma_gui IS NOT NULL;
CREATE OR REPLACE RULE qd_ro_u AS ON UPDATE TO quyet_dinh_goi_y DO INSTEAD NOTHING;
CREATE OR REPLACE RULE qd_ro_d AS ON DELETE TO quyet_dinh_goi_y DO INSTEAD NOTHING;
