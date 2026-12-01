-- G6: nhật ký mỗi lần gọi AI. Không lưu bài làm của em, chỉ lưu kết quả kỹ thuật để kiểm toán chi phí, lỗi và bộ lọc.
CREATE TABLE IF NOT EXISTS ai_lan_goi (
  id               BIGSERIAL PRIMARY KEY,
  phieu_id         BIGINT NOT NULL REFERENCES phieu(id),
  ma_hs            TEXT NOT NULL REFERENCES hoc_sinh(ma),
  nhanh            TEXT NOT NULL,
  nha_cung_cap     TEXT NOT NULL,
  model            TEXT NOT NULL,
  prompt_phien_ban TEXT NOT NULL,
  ket_qua          TEXT NOT NULL CHECK (ket_qua IN ('GOI_Y','KHONG_CAN','BI_LOC','LOI')),
  chi_tiet         TEXT,
  thoi_gian_ms     INTEGER,
  goi_y_id         BIGINT REFERENCES goi_y(id),
  thoi_diem        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ai_lan_goi_phieu ON ai_lan_goi (phieu_id, id);
CREATE RULE ai_lan_goi_khong_sua AS ON UPDATE TO ai_lan_goi DO INSTEAD NOTHING;
CREATE RULE ai_lan_goi_khong_xoa AS ON DELETE TO ai_lan_goi DO INSTEAD NOTHING;
