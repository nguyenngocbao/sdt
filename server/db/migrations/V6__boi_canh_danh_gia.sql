-- G3: ghi bối cảnh hỗ trợ khi giáo viên chấm. Server tự điền, giáo viên và học sinh không chọn.
-- Dòng chấm cũ (trước V6) để NULL = chưa xác định bối cảnh.
ALTER TABLE danh_gia ADD COLUMN IF NOT EXISTS boi_canh TEXT
  CHECK (boi_canh IN ('DOC_LAP','CO_HO_TRO_LUAT','CO_HO_TRO_AI','CO_HO_TRO_GV','CO_HO_TRO_NHIEU'));
CREATE INDEX IF NOT EXISTS idx_dg_hs ON danh_gia (phieu_id, chi_bao, id);
