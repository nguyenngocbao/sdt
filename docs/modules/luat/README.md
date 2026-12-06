# Module luật

Các luật cá nhân hoá, ngưỡng và hệ số đều là hàm thuần hoặc hằng số trong `server/src/`, mỗi nhóm nằm ở **một file duy nhất** để dễ đổi và dễ thẩm định. Nội dung luật (con số, điều kiện) được mô tả ở chức năng dùng nó; trang này chỉ nói luật nằm ở đâu và quy tắc khi đổi.

## Nơi đặt luật

| Nhóm luật | File | Hằng số phiên bản | Mô tả luật |
|---|---|---|---|
| Câu hỏi khảo sát, cách tính, mức hỗ trợ ban đầu | `khao-sat.mjs` | `KHAO_SAT_PHIEN_BAN` | [Khảo sát](../../features/hoc-sinh/khao-sat/README.md) |
| Ngưỡng mở gợi ý, hệ số mức, tăng mức khi cần sửa | `nv.mjs` (`TI_LE_NGUONG`, `HE_SO_MUC`, `mucHoTro`) | chưa có | [Gợi ý](../../features/hoc-sinh/bai-hoc/goi-y.md) |
| Nội dung nhiệm vụ, câu gợi ý, câu tự kiểm, thử thách NV10 | `nv-man.mjs` | chưa có | [Bài học](../../features/hoc-sinh/bai-hoc/README.md) |
| Chỉ báo ↔ nhiệm vụ mang minh chứng | `chi-bao.mjs` | chưa có | [Chấm](../../features/giao-vien/cham/README.md) |
| Danh mục bài luyện, số bài tối đa của lộ trình | `nhiem-vu.mjs` | `LUAT_PHIEN_BAN` | [Chấm](../../features/giao-vien/cham/README.md#lộ-trình-cá-nhân) |
| Chia chặng, quy đổi điểm, gợi ý nhánh, chốt nhanh | `luat-chot.mjs` | `LUAT_CHOT_PHIEN_BAN` | [Chốt chặng](../../features/giao-vien/chot-chang/README.md) |
| Lời nhắc ở "Kết quả của em" | `tong-quan.mjs` | chưa có | [Kết quả của em](../../features/hoc-sinh/ket-qua-cua-em/README.md) |

## Quy tắc khi đổi luật

1. Đổi số hoặc điều kiện ở đúng file trên, không chép hằng số sang file khác (file khác import).
2. Nếu file có hằng số phiên bản thì tăng nó: dữ liệu ghi sau (khảo sát, lộ trình, quyết định nhánh) mang dấu phiên bản mới để phân tích tách được.
3. Cập nhật mô tả luật trong README của chức năng và thêm changelog cho chức năng đó.
4. Luật thuần có test không cần CSDL (`server/test/luat-chot.mjs`); luật đọc CSDL được kiểm trong `npm run test:db`.

## Giới hạn hiện tại

- Ngưỡng gợi ý và nội dung nhiệm vụ chưa có hằng số phiên bản; dữ liệu không phân biệt được bài làm theo bản nội dung nào.
- Mọi luật đang là bản tạm, chờ cô Phương thẩm định.
