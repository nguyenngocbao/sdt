# Chấm

Giáo viên chấm 12 chỉ báo lõi theo mức M1–M4 trên bài nộp nhiệm vụ, xem điểm theo chặng của em, và giao lộ trình cá nhân từ các chỉ báo còn yếu.

## Mục đích

Đánh giá năng lực thiết kế theo chỉ báo, gắn với bằng chứng cụ thể trong bài, và giữ phân biệt mức đạt được khi tự làm hay khi có hỗ trợ. Mức đã chấm là đầu vào cho lộ trình cá nhân và cho [Chốt chặng](../chot-chang/README.md).

## Khái niệm chính

- **Hợp phần**: A Xác định vấn đề và yêu cầu thiết kế; B Nghiên cứu kiến thức và phát triển giải pháp; C Đánh giá, lựa chọn, hiện thực hóa giải pháp; D Kiểm thử, đánh giá và cải tiến thiết kế.
- **12 chỉ báo lõi và nhiệm vụ mang minh chứng**:

  | Chỉ báo | NV | Chỉ báo | NV | Chỉ báo | NV |
  |---|---|---|---|---|---|
  | A2.3 | NV01 | B2.3 | NV05 | D2.3 | NV09 |
  | B1.2 | NV02 | C1.3 | NV06 | D3.2 | NV11A |
  | B1.3 | NV03 | C3.1 | NV07 | D3.4 | NV12 |
  | B2.1 | NV05 | D1.2 | NV08 | D4.2 | NV12 |

  Tên và mô tả mức của từng chỉ báo: `src/data/khbd.ts`, `src/data/rubric.ts`.
- **Mức** M1–M4 chỉ giáo viên đặt, bắt buộc ghi lí do (căn cứ trong bài) và phiên bản bảng mô tả mức.
- **Bối cảnh**: máy chủ tự ghi tự làm (`DOC_LAP`) hoặc có hỗ trợ (`CO_HO_TRO`) theo số lần xin gợi ý của bài được chấm ([gợi ý](../../hoc-sinh/bai-hoc/goi-y.md#bối-cảnh-tự-làm--có-hỗ-trợ)).
- **Trạng thái một ô** (em × chỉ báo), luôn tính lại, không lưu:
  - `CHUA_CO_CO_HOI`: em chưa tới nhiệm vụ mang chỉ báo.
  - `THIEU_MINH_CHUNG`: em đã làm nhiệm vụ sau nhưng chưa nộp nhiệm vụ này.
  - `CHO_GV`: có bài mới chưa được chấm (nộp lại sau lần chấm cũ cũng về trạng thái này).
  - `DOC_LAP` / `CO_HO_TRO`: đã chấm trên bài mới nhất.

## Cách hoạt động

1. Chấm ở màn [Bài học](../bai-hoc/README.md) của lớp (G20): chọn bài, bấm "Chấm" ở dòng em; khung chấm hiện bài của em và các mục (chỉ báo) của bài đó, gọi bằng tên thường (mã chỉ báo chỉ hiện ở chế độ nghiên cứu). "Lưu và sang em tiếp" để chấm lần lượt. Đường dẫn cũ `/giaovien/cham` mở Bài học.
   - Trang chủ, Tổng quan lớp, Học sinh và Kết quả phần chỉ dẫn tới đúng bài (lọc "Cần cô" hoặc mở sẵn em). Điểm theo phần xem ở màn [Học sinh](../hoc-sinh/README.md) và Kết quả phần; lộ trình ở tab Bài luyện thêm của hồ sơ em.
2. Mở một chỉ báo: đọc bài nộp của nhiệm vụ mang chỉ báo (có cả bản cũ và nhận xét duyệt), chọn mức, ghi lí do, lưu.
3. Chỉ chấm được trên **bản mới nhất**; chấm trên bản cũ bị từ chối. Chấm lại là dòng mới trỏ về lần chấm trước; lịch sử giữ đủ.

### Lộ trình cá nhân

- **Danh mục**: 18 bài luyện, mỗi bài gắn một chỉ báo và mức phù hợp (1 hoặc 2), nơi làm, thời lượng. Phiên bản `luat-lo-trinh-v0.1`.
- **Sinh đề xuất** (nút "Đề xuất lộ trình"): xét chỉ báo đã chấm ở mức 1–2; mỗi chỉ báo lấy bài luyện đúng chỉ báo và đúng mức, không có thì lấy bài đầu của chỉ báo; xếp mức thấp trước, cùng mức thì chỉ báo có hỗ trợ trước; tối đa 5 bài. Chưa có chỉ báo nào ở mức 1–2 thì không sinh được.
- **Xác nhận**: giáo viên bỏ bớt bài (giữ ít nhất một) rồi xác nhận; mỗi bản đề xuất chỉ xác nhận một lần. Học sinh chỉ thấy bản xác nhận mới nhất, làm ở màn [Kết quả của em](../../hoc-sinh/ket-qua-cua-em/README.md).

## Giao diện

Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung) với nền sáng, tiêu đề rõ, nút xanh lá và biểu mẫu nhất quán. Bảng rộng cuộn ngang trong vùng riêng trên điện thoại; các thao tác và phân quyền giữ nguyên.

## Vị trí

- `server/src/chi-bao.mjs`, `danh-gia.mjs` (chấm, trạng thái), `nhiem-vu.mjs` (danh mục bài luyện), `lo-trinh.mjs`, `luat-chot.mjs` (điểm chặng).
- Giao diện `src/components/gv/KhungXuLy.tsx` (chấm và duyệt một em ở Bài học), `src/screens/ManP_BaiHoc.tsx`, `src/components/hoso/` (`HoSoHocSinh.tsx`, `ChiBaoUi.tsx`, `LoTrinhGv.tsx`, `hoSo.ts`); danh sách em theo bài và việc chờ ở `server/src/lop-gv.mjs`, `viec-can-lam.mjs`.
- Bảng `danh_gia_nv`, `lo_trinh`, `lo_trinh_muc` (chỉ thêm). Nơi đổi luật: [module luật](../../../modules/luat/README.md).

## Giới hạn hiện tại

- Ánh xạ chỉ báo → nhiệm vụ, bảng mô tả mức và danh mục 18 bài luyện là bản nháp, cần giáo viên và cô Phương xác nhận.
- Chưa phản hồi được bài làm lộ trình của học sinh.

Lịch sử thay đổi: [changelog/](changelog/).
