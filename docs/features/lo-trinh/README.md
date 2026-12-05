# Lộ trình cá nhân

Từ các chỉ báo em đang ở mức 1–2, hệ thống đề xuất tối đa 5 bài luyện thêm; giáo viên bỏ bớt rồi xác nhận, học sinh làm và nộp bài.

## Mục đích

Cho mỗi em việc cụ thể để cải thiện đúng chỗ còn yếu, dựa trên mức giáo viên đã chấm, thay vì cả lớp làm chung một bài bù.

## Khái niệm chính

- **Danh mục bài luyện**: 18 bài, mỗi bài gắn một chỉ báo và mức phù hợp (`cho_muc` 1 hoặc 2), nơi làm (trên lớp / ở nhà) và thời lượng. Phiên bản danh mục: `luat-lo-trinh-v0.1`.
- **Bản nháp** (`NHAP`): đề xuất hệ thống vừa sinh, chỉ giáo viên thấy.
- **Bản đã xác nhận** (`DA_XAC_NHAN`): bản giáo viên chốt; học sinh chỉ thấy bản xác nhận mới nhất.

## Cách hoạt động

1. Ở màn Chấm, giáo viên bấm sinh đề xuất cho một em. Luật:
   - chỉ xét chỉ báo đã chấm (tự làm hoặc có hỗ trợ) ở mức 1 hoặc 2;
   - với mỗi chỉ báo, lấy bài luyện đúng chỉ báo và đúng mức hiện tại, không có thì lấy bài đầu của chỉ báo đó;
   - xếp mức thấp trước, cùng mức thì chỉ báo có hỗ trợ trước; lấy tối đa 5 bài.
   Chưa có chỉ báo nào ở mức 1–2 thì trả 422.
2. Giáo viên bỏ bớt bài (phải giữ ít nhất một) rồi xác nhận. Xác nhận tạo bản mới trỏ về bản nháp; mỗi bản nháp chỉ xác nhận một lần.
3. Học sinh thấy lộ trình ở màn "Em ở đâu", viết bài làm (tối đa 4000 ký tự) cho từng bài luyện. Gửi lại cùng mã gửi không tạo bản trùng.

## Vị trí

- Danh mục bài luyện: `server/src/nhiem-vu.mjs` (đổi ở đây thì tăng `LUAT_PHIEN_BAN`).
- Luật sinh, xác nhận, nộp bài: `server/src/lo-trinh.mjs`.
- Giao diện: `src/components/hoso/LoTrinhGv.tsx` (trong màn Chấm), `LoTrinhCaNhan.tsx` (trong "Em ở đâu").
- Bảng: `lo_trinh`, `lo_trinh_muc`, `bai_lam_lo_trinh` (đều chỉ thêm).

## Quan hệ với đơn vị khác

- Đầu vào là mức và bối cảnh từ [đánh giá theo chỉ báo](../danh-gia/README.md).
- Cùng danh mục bài luyện được [chốt chặng](../chot-chang/README.md) dùng làm "bài bù" khi gợi ý nhánh.

## Giới hạn hiện tại

- Danh mục 18 bài là bản nháp của người phát triển, cần giáo viên và cô Phương rà soát.
- Giáo viên chưa chấm hay phản hồi được bài làm lộ trình trong hệ thống.
