-- G8: chế độ lớp. THUC_NGHIEM nhận gợi ý thích ứng; DOI_CHUNG chỉ thu phiếu, không gợi ý luật, không AI.
ALTER TABLE lop_hoc ADD COLUMN IF NOT EXISTS che_do TEXT NOT NULL DEFAULT 'THUC_NGHIEM' CHECK (che_do IN ('THUC_NGHIEM','DOI_CHUNG'));
