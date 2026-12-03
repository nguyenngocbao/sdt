-- G10: lớp 12 nhiệm vụ (NV01–NV12) của KHBD "Cầu giấy chịu lực", đặt trên hệ thống phiếu cũ.
-- Danh mục NV nằm trong mã (server/src/nv.mjs). Ở đây chỉ lưu bài nộp, sự kiện học (bắt đầu, xin gợi ý), duyệt của giáo viên, khảo sát đầu vào.
-- Chỉ-thêm như các bảng khác: nộp lại = hàng mới trỏ về hàng cũ; GV duyệt = hàng mới.

ALTER TABLE hoc_sinh ADD COLUMN IF NOT EXISTS nhom TEXT CHECK (nhom IS NULL OR length(btrim(nhom)) BETWEEN 1 AND 20);

CREATE TABLE IF NOT EXISTS nv_nop (
  id           BIGSERIAL PRIMARY KEY,
  ma_hs        TEXT NOT NULL REFERENCES hoc_sinh(ma),
  ma_nv        TEXT NOT NULL,
  du_lieu      JSONB NOT NULL,
  anh          JSONB NOT NULL DEFAULT '[]'::jsonb,
  thay_the_cho BIGINT REFERENCES nv_nop(id),
  so_goi_y     SMALLINT NOT NULL DEFAULT 0,      -- số lần xin gợi ý trong lượt làm này
  thoi_gian_giay INTEGER,                         -- từ lúc mở nhiệm vụ đến lúc nộp (máy chủ tính)
  nhap_ho      BOOLEAN NOT NULL DEFAULT false,    -- giáo viên nhập hộ từ bản giấy
  ma_gui       TEXT,
  thoi_diem    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nv_nop_hs ON nv_nop (ma_hs, ma_nv, id DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_nv_nop_ma_gui ON nv_nop (ma_hs, ma_gui) WHERE ma_gui IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_nv_nop_thay_the ON nv_nop (thay_the_cho) WHERE thay_the_cho IS NOT NULL;

CREATE TABLE IF NOT EXISTS nv_su_kien (
  id        BIGSERIAL PRIMARY KEY,
  ma_hs     TEXT NOT NULL REFERENCES hoc_sinh(ma),
  ma_nv     TEXT NOT NULL,
  loai      TEXT NOT NULL CHECK (loai IN ('BAT_DAU','XIN_GOI_Y')),
  chi_tiet  JSONB NOT NULL DEFAULT '{}'::jsonb,
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nv_su_kien ON nv_su_kien (ma_hs, ma_nv, id);

CREATE TABLE IF NOT EXISTS nv_duyet (
  id        BIGSERIAL PRIMARY KEY,
  nv_nop_id BIGINT NOT NULL REFERENCES nv_nop(id),
  gv        TEXT NOT NULL REFERENCES nguoi_dung(id),
  quyet_dinh TEXT NOT NULL CHECK (quyet_dinh IN ('DA_DUYET','CAN_SUA')),
  nhan_xet  TEXT CHECK (nhan_xet IS NULL OR length(nhan_xet) <= 2000),
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (quyet_dinh = 'DA_DUYET' OR length(btrim(coalesce(nhan_xet, ''))) > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_nv_duyet_mot_lan ON nv_duyet (nv_nop_id);

-- Khảo sát đầu vào: mỗi học sinh một bản; làm lại = bản mới (bản mới nhất được dùng).
CREATE TABLE IF NOT EXISTS khao_sat_dau_vao (
  id          BIGSERIAL PRIMARY KEY,
  ma_hs       TEXT NOT NULL REFERENCES hoc_sinh(ma),
  phien_ban   TEXT NOT NULL,
  tra_loi     JSONB NOT NULL,
  diem        JSONB NOT NULL,                  -- trung bình từng thang con, máy chủ tính
  muc_ho_tro_ban_dau TEXT NOT NULL CHECK (muc_ho_tro_ban_dau IN ('NHIEU','VUA','IT')),
  thoi_diem   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ks_hs ON khao_sat_dau_vao (ma_hs, id DESC);

CREATE RULE nv_nop_khong_sua AS ON UPDATE TO nv_nop DO INSTEAD NOTHING;
CREATE RULE nv_nop_khong_xoa AS ON DELETE TO nv_nop DO INSTEAD NOTHING;
CREATE RULE nv_su_kien_khong_sua AS ON UPDATE TO nv_su_kien DO INSTEAD NOTHING;
CREATE RULE nv_su_kien_khong_xoa AS ON DELETE TO nv_su_kien DO INSTEAD NOTHING;
CREATE RULE nv_duyet_khong_sua AS ON UPDATE TO nv_duyet DO INSTEAD NOTHING;
CREATE RULE nv_duyet_khong_xoa AS ON DELETE TO nv_duyet DO INSTEAD NOTHING;
CREATE RULE khao_sat_khong_sua AS ON UPDATE TO khao_sat_dau_vao DO INSTEAD NOTHING;
CREATE RULE khao_sat_khong_xoa AS ON DELETE TO khao_sat_dau_vao DO INSTEAD NOTHING;
