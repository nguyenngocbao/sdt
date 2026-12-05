-- G14: mở chặng cho cả lớp. Chặng 1 luôn mở; chặng 2–4 mở cho từng em khi giáo viên chốt em đó (quyet_dinh_nhanh)
-- hoặc cho cả lớp khi giáo viên bấm "Mở chặng N cho cả lớp". Chỉ-thêm: mở rồi không đóng lại.
CREATE TABLE IF NOT EXISTS mo_chang (
  id        BIGSERIAL PRIMARY KEY,
  lop_id    TEXT NOT NULL REFERENCES lop_hoc(id),
  chang     SMALLINT NOT NULL CHECK (chang BETWEEN 2 AND 4),
  gv        TEXT NOT NULL REFERENCES nguoi_dung(id),
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (lop_id, chang)
);
CREATE RULE mo_chang_khong_sua AS ON UPDATE TO mo_chang DO INSTEAD NOTHING;
CREATE RULE mo_chang_khong_xoa AS ON DELETE TO mo_chang DO INSTEAD NOTHING;
