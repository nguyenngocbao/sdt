# G14 — Chốt chặng, điểm theo chặng, nhánh lộ trình (giai đoạn 0–2)

Kế hoạch gốc: Project doc `claude/ke-hoach-ca-nhan-hoa-lo-trinh-2026-12-05.md`. Bản này ghi phần đã làm trên nhánh `sdt2/g14-lo-trinh-chot`.

## Ý chính
- Bài chia 4 chặng, mỗi chặng 3 chỉ báo lõi, tối đa 2,5 điểm. Điểm chủ đề = trung bình mức 12 chỉ báo × 2,5.
- Ở mỗi chốt, hệ thống gợi ý nhánh (Củng cố / Chuẩn / Mở rộng) và bài bù; giáo viên quyết định. Chọn khác gợi ý phải ghi lí do.
- Học sinh không thấy tên nhánh; thấy điểm của chặng đã được chốt.
- Lớp đối chứng: không ghi được chốt (409); giáo viên vẫn xem điểm.
- Xin gợi ý không bị trừ điểm; tự kiểm không tính điểm.

## Nơi đổi luật
`server/src/luat-chot.mjs` là nơi duy nhất chứa ngưỡng, hệ số, cách chia chặng. Đổi số thì tăng `LUAT_CHOT_PHIEN_BAN` (hiện `luat-chot-v0.1-tam`, chờ cô Phương duyệt).

## Dữ liệu (V14)
- `nhan_gia_thuyet`: giáo viên gắn nhãn giả thuyết NV01 (LUONG_GIAY / HINH_DANG / CHUA_RO). Chỉ-thêm, bản mới nhất được dùng.
- `quyet_dinh_nhanh`: mỗi lần chốt một hàng (gợi ý của máy chủ, quyết định của giáo viên, lí do, bài bù, ảnh chụp đầu vào, phiên bản luật). Chỉ-thêm; DB chặn hàng khác gợi ý mà không có lí do.

## API
| Phương thức | Đường dẫn | Ai | Việc |
|---|---|---|---|
| GET | `/api/gv/chot?chot=NHANH\|C1\|C2\|C3\|CUOI` | GV, QT | Cả lớp ở một chốt: điểm chặng, gợi ý, quyết định gần nhất |
| POST | `/api/gv/chot` | GV, QT | `{ chot, quyet_dinh: [{ ma_hs, nhanh, li_do? }] }`, ghi trong một giao dịch; bấm lại không ghi trùng |
| POST | `/api/gv/chot/nhan-gia-thuyet` | GV, QT | `{ ma_hs, loai }` |
| GET | `/api/gv/cham/:ma` | GV, QT | thêm trường `diem` |
| GET | `/api/tong-quan/cua-toi` | HS | thêm trường `diem` (chỉ chặng đã chốt, không có tên nhánh) |
| GET | `/api/gv/xuat?bang=diem-chang\|quyet-dinh-nhanh\|nhan-gia-thuyet` | GV, QT | CSV cho nghiên cứu |

## Giao diện
- Giáo viên: màn mới **Chốt chặng** (thanh bên), 5 tab chốt; nút "Chọn theo gợi ý cho em chưa chọn" và "Xác nhận chốt". Màn **Chấm** có thẻ "Điểm theo chặng".
- Học sinh: "Em đang ở đâu" có thẻ "Điểm theo chặng".

## Kiểm thử
`node server/test/luat-chot.mjs` (thuần) và `node server/test/chot.mjs` (DB thật; chạy bằng người dùng không phải root).

## Chưa làm (giai đoạn 3–6)
Áp nhánh cho học sinh (ngưỡng gợi ý theo nhánh, biến thể nhiệm vụ, khoá theo bài bù, NV10 theo chặng 3), lộ trình sau bài mức M3–M4, sửa KHBD.
