-- G11: học theo từng màn. Nháp tự lưu (sửa được), mốc giữ bản đầu (chỉ-thêm), góp ý bạn học (chỉ-thêm), phần giáo viên công bố cho lớp (chỉ-thêm, bản mới nhất được dùng).

CREATE TABLE IF NOT EXISTS nv_nhap (
  ma_hs     TEXT NOT NULL REFERENCES hoc_sinh(ma),
  ma_nv     TEXT NOT NULL,
  man       SMALLINT NOT NULL DEFAULT 0,
  du_lieu   JSONB NOT NULL DEFAULT '{}'::jsonb,
  anh       JSONB NOT NULL DEFAULT '{}'::jsonb,
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (ma_hs, ma_nv)
);

CREATE TABLE IF NOT EXISTS nv_moc (
  ma_hs     TEXT NOT NULL REFERENCES hoc_sinh(ma),
  ma_nv     TEXT NOT NULL,
  man       SMALLINT NOT NULL,
  du_lieu   JSONB NOT NULL,
  anh       JSONB NOT NULL DEFAULT '[]'::jsonb,
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (ma_hs, ma_nv, man)
);
CREATE RULE nv_moc_khong_sua AS ON UPDATE TO nv_moc DO INSTEAD NOTHING;
CREATE RULE nv_moc_khong_xoa AS ON DELETE TO nv_moc DO INSTEAD NOTHING;

CREATE TABLE IF NOT EXISTS nv_gop_y (
  id         BIGSERIAL PRIMARY KEY,
  ma_hs_gui  TEXT NOT NULL REFERENCES hoc_sinh(ma),
  ma_hs_nhan TEXT NOT NULL REFERENCES hoc_sinh(ma),
  ma_nv      TEXT NOT NULL,
  noi_dung   JSONB NOT NULL,
  thoi_diem  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ma_hs_gui, ma_nv),
  CHECK (ma_hs_gui <> ma_hs_nhan)
);
CREATE INDEX IF NOT EXISTS idx_nv_gop_y_nhan ON nv_gop_y (ma_hs_nhan, ma_nv);
CREATE RULE nv_gop_y_khong_sua AS ON UPDATE TO nv_gop_y DO INSTEAD NOTHING;
CREATE RULE nv_gop_y_khong_xoa AS ON DELETE TO nv_gop_y DO INSTEAD NOTHING;

CREATE TABLE IF NOT EXISTS nv_cong_bo (
  id        BIGSERIAL PRIMARY KEY,
  lop_id    TEXT NOT NULL REFERENCES lop_hoc(id),
  ma_nv     TEXT NOT NULL,
  noi_dung  JSONB NOT NULL,
  gv        TEXT NOT NULL REFERENCES nguoi_dung(id),
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nv_cong_bo ON nv_cong_bo (lop_id, ma_nv, id DESC);
