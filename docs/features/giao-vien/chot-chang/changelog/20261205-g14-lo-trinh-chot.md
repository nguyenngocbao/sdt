# G14 — Chốt chặng và nhánh lộ trình

- Ngày: 2026-12-05 · Nhánh: `sdt2/g14-lo-trinh-chot` · Commit: `2bf9809`, `16fce9a`

## Thay đổi

- Thêm màn Chốt chặng: 5 tab chốt (nhanh, C1, C2, C3, cuối), điểm chặng, gợi ý nhánh Củng cố / Chuẩn / Mở rộng kèm bài bù, xác nhận chốt (khác gợi ý phải có lí do).
- Chốt nhanh từ tự kiểm NV02 lần đầu và nhãn giả thuyết NV01; cờ "chắc mà sai".
- Mở chặng: chốt em nào mở chặng sau cho em đó; nút mở chặng cho cả lớp. Máy chủ chặn nhiệm vụ của chặng chưa mở.
- Lớp đối chứng không ghi được chốt.
- Luật bản tạm `luat-chot-v0.1-tam`, chờ cô Phương duyệt.

## Vì sao

Theo kế hoạch cá nhân hoá lộ trình (Project doc `claude/ke-hoach-ca-nhan-hoa-lo-trinh-2026-12-05.md`): có nhịp dừng theo chặng để giáo viên quyết định hướng đi và học sinh thấy điểm từng phần.

## Ảnh hưởng dữ liệu

Bảng mới `nhan_gia_thuyet`, `quyet_dinh_nhanh` (V14), `mo_chang` (V15), đều chỉ thêm.

## Ghi chú

Điền ngược từ lịch sử git ngày 2026-12-06 khi chuẩn hoá tài liệu; không có biên bản kiểm tra riêng của đợt này.
