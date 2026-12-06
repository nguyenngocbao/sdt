# G27 · Ảnh cầu giấy thật thay hình vẽ

- Ngày: 2026-12-06
- Thiết kế: artifact "Hình thật cho bài làm" (D1–D4 theo đề xuất).

## Thay đổi

Chỉ đổi hình ảnh trong màn làm bài, không đổi nội dung, luồng hay dữ liệu.

- `HinhCau.tsx` bỏ toàn bộ hình SVG vẽ bằng mã, dùng 7 ảnh WebP 1200×800 (tỉ lệ 3:2, 21–32 KB) ở `src/assets/hinh/`: mẫu A phẳng, mẫu B gấp nếp, hai mẫu khi đặt tải (có quả cân trong ảnh), cuộn ống, hộp, cầu giàn. Hình nhỏ `*_mau` dùng lại ảnh của hình lớn cùng mẫu.
- Khung ảnh: bo 18px (máy tính 22px), viền và bóng như thẻ; chú thích dưới ảnh (13px, máy tính 16px); `loading="lazy"`, có `width`/`height` để không nhảy bố cục. Lưới 2 hình gap 10px (máy tính 18px); lưới 4 hình 2 cột, từ 640px 4 cột; hình đơn (cầu giàn) rộng tối đa 480px, từ 1024px 640px.
- Nguồn ảnh: do ChatGPT tạo từ yêu cầu "tách riêng từng hình từ mockup" (cùng khối gỗ, nền và ánh sáng). Đây là ảnh minh họa do AI tạo, không phải ảnh chụp mô hình giấy thật; cần ghi rõ khi trình bày luận văn. Khi có ảnh chụp thật, thay file cùng tên.

## Đã kiểm tra

- `npm run check` đạt.
- Đo trên màn thật ở bước "Dự đoán" của Bài 1 (1440px và 375px): hai ảnh đúng tỉ lệ 1,50, nạp đúng file, không vỡ bố cục.
- Chưa kiểm: các bước có hình nhỏ bốn mẫu, hình đơn cầu giàn, hình "khi đặt tải" và mọi bước khác của các bài (cần đi qua từng bước, mà bấm "Sang bước" sẽ lưu dữ liệu).
