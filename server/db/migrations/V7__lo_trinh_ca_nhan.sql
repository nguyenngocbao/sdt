-- G5: lộ trình cá nhân cuối bài. Danh mục nhiệm vụ nằm trong mã (server/src/nhiem-vu.mjs) để chỉnh dễ; ở đây chỉ lưu kết quả sinh và bài làm.
-- Chỉ-thêm: mỗi lần sinh là một bản mới; giáo viên xác nhận = thêm một bản DA_XAC_NHAN trỏ về bản nháp. Học sinh chỉ thấy bản đã xác nhận mới nhất.
CREATE TABLE IF NOT EXISTS lo_trinh (
  id            BIGSERIAL PRIMARY KEY,
  ma_hs         TEXT NOT NULL REFERENCES hoc_sinh(ma),
  trang_thai    TEXT NOT NULL CHECK (trang_thai IN ('NHAP','DA_XAC_NHAN')),
  thay_the_cho  BIGINT REFERENCES lo_trinh(id),
  gv            TEXT NOT NULL REFERENCES nguoi_dung(id),
  luat_phien_ban TEXT NOT NULL,
  thoi_diem     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_lo_trinh_hs ON lo_trinh (ma_hs, id DESC);

CREATE TABLE IF NOT EXISTS lo_trinh_muc (
  id          BIGSERIAL PRIMARY KEY,
  lo_trinh_id BIGINT NOT NULL REFERENCES lo_trinh(id),
  nhiem_vu_id TEXT NOT NULL,
  chi_bao     TEXT NOT NULL,
  muc_hien_tai SMALLINT NOT NULL CHECK (muc_hien_tai BETWEEN 1 AND 4),
  thu_tu      SMALLINT NOT NULL,
  UNIQUE (lo_trinh_id, nhiem_vu_id)
);

CREATE TABLE IF NOT EXISTS bai_lam_lo_trinh (
  id          BIGSERIAL PRIMARY KEY,
  ma_hs       TEXT NOT NULL REFERENCES hoc_sinh(ma),
  lo_trinh_id BIGINT NOT NULL REFERENCES lo_trinh(id),
  nhiem_vu_id TEXT NOT NULL,
  noi_dung    TEXT NOT NULL CHECK (length(btrim(noi_dung)) > 0 AND length(noi_dung) <= 4000),
  ma_gui      TEXT,
  thoi_diem   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_bai_lam_ma_gui ON bai_lam_lo_trinh (ma_hs, ma_gui) WHERE ma_gui IS NOT NULL;

CREATE RULE lo_trinh_khong_sua AS ON UPDATE TO lo_trinh DO INSTEAD NOTHING;
CREATE RULE lo_trinh_khong_xoa AS ON DELETE TO lo_trinh DO INSTEAD NOTHING;
CREATE RULE lo_trinh_muc_khong_sua AS ON UPDATE TO lo_trinh_muc DO INSTEAD NOTHING;
CREATE RULE lo_trinh_muc_khong_xoa AS ON DELETE TO lo_trinh_muc DO INSTEAD NOTHING;
CREATE RULE bai_lam_lo_trinh_khong_sua AS ON UPDATE TO bai_lam_lo_trinh DO INSTEAD NOTHING;
CREATE RULE bai_lam_lo_trinh_khong_xoa AS ON DELETE TO bai_lam_lo_trinh DO INSTEAD NOTHING;
