-- G17: giáo viên mở từng nhiệm vụ cho cả lớp; học sinh chỉ thấy nhiệm vụ đã mở. Chỉ-thêm: mỗi lần mở/đóng là một dòng, dòng mới nhất quyết định.
CREATE TABLE IF NOT EXISTS mo_bai (
  id        BIGSERIAL PRIMARY KEY,
  lop_id    TEXT NOT NULL REFERENCES lop_hoc(id),
  ma_nv     TEXT NOT NULL,
  mo        BOOLEAN NOT NULL,
  gv        TEXT REFERENCES nguoi_dung(id),          -- NULL: dòng do migration tạo cho dữ liệu cũ
  thoi_diem TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_mo_bai ON mo_bai (lop_id, ma_nv, id DESC);
CREATE RULE mo_bai_khong_sua AS ON UPDATE TO mo_bai DO INSTEAD NOTHING;
CREATE RULE mo_bai_khong_xoa AS ON DELETE TO mo_bai DO INSTEAD NOTHING;

-- Lớp đang chạy: mở sẵn các nhiệm vụ đã có ít nhất một em trong lớp bắt đầu, lưu nháp hoặc nộp, để không ai mất bài đang làm.
INSERT INTO mo_bai (lop_id, ma_nv, mo)
SELECT DISTINCT h.lop_id, x.ma_nv, true
FROM (
  SELECT ma_hs, ma_nv FROM nv_su_kien
  UNION SELECT ma_hs, ma_nv FROM nv_nhap
  UNION SELECT ma_hs, ma_nv FROM nv_nop
) x JOIN hoc_sinh h ON h.ma = x.ma_hs
WHERE h.lop_id IS NOT NULL;
