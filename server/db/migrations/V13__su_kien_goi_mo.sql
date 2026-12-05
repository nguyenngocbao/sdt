-- Thêm loại sự kiện XEM_GOI_MO: gợi mở theo bài (NV01) đã hiện cho học sinh. Không tính là xin gợi ý.
ALTER TABLE nv_su_kien DROP CONSTRAINT IF EXISTS nv_su_kien_loai_check;
ALTER TABLE nv_su_kien ADD CONSTRAINT nv_su_kien_loai_check CHECK (loai IN ('BAT_DAU','XIN_GOI_Y','XEM_GOI_MO'));
