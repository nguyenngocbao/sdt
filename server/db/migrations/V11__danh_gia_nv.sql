-- G10b: chấm chỉ báo trên bài nộp theo nhiệm vụ (NV01–NV12). Thay cho chấm trên phiếu (bảng danh_gia cũ giữ nguyên để không mất lịch sử).
-- Chỉ-thêm: chấm lại = hàng mới trỏ về hàng cũ. boi_canh do máy chủ tính từ số lần xin gợi ý của lượt làm đó, giáo viên không nhập.
CREATE TABLE IF NOT EXISTS danh_gia_nv (
  id           BIGSERIAL PRIMARY KEY,
  nv_nop_id    BIGINT NOT NULL REFERENCES nv_nop(id),
  chi_bao      TEXT NOT NULL,
  muc          SMALLINT NOT NULL CHECK (muc BETWEEN 1 AND 4),
  rubric_ban   TEXT NOT NULL CHECK (length(rubric_ban) BETWEEN 1 AND 60),
  li_do        TEXT NOT NULL CHECK (length(btrim(li_do)) > 0 AND length(li_do) <= 1000),
  gv           TEXT NOT NULL REFERENCES nguoi_dung(id),
  boi_canh     TEXT NOT NULL CHECK (boi_canh IN ('DOC_LAP','CO_HO_TRO')),
  thay_the_cho BIGINT REFERENCES danh_gia_nv(id),
  thoi_diem    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_dg_nv ON danh_gia_nv (nv_nop_id, chi_bao, id DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_dg_nv_thay_the ON danh_gia_nv (thay_the_cho) WHERE thay_the_cho IS NOT NULL;
CREATE RULE danh_gia_nv_khong_sua AS ON UPDATE TO danh_gia_nv DO INSTEAD NOTHING;
CREATE RULE danh_gia_nv_khong_xoa AS ON DELETE TO danh_gia_nv DO INSTEAD NOTHING;
