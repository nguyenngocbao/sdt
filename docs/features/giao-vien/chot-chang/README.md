# Chốt chặng

Bài chia 4 chặng; ở mỗi chốt, hệ thống tính điểm chặng và gợi ý nhánh (Củng cố / Chuẩn / Mở rộng) cho từng em, giáo viên quyết định và mở chặng tiếp theo.

## Mục đích

Cho giáo viên một nhịp dừng để nhìn cả lớp theo chỉ báo, quyết định hướng đi riêng cho từng em, và cho học sinh thấy điểm theo từng phần thay vì chờ đến cuối bài. Hệ thống chỉ gợi ý, giáo viên quyết định ([ADR 0004](../../../decisions/0004-he-thong-goi-y-giao-vien-quyet-dinh.md)).

## Khái niệm chính

| Chặng | Tên | Nhiệm vụ | Chỉ báo | Chốt |
|---|---|---|---|---|
| 1 | Hiểu vấn đề và kiến thức nền | NV01–NV04 | A2.3, B1.2, B1.3 | C1 (sau NV04) |
| 2 | Đề xuất và chọn phương án | NV05–NV06 | B2.1, B2.3, C1.3 | C2 (khi duyệt NV06) |
| 3 | Chế tạo và thử tải lần 1 | NV07–NV09 | C3.1, D1.2, D2.3 | C3 (đầu NV10) |
| 4 | Cải tiến và báo cáo | NV10–NV12 | D3.2, D3.4, D4.2 | Chốt cuối (sau NV12) |

Ngoài ra có **chốt nhanh** trước tiết 1, không cần chấm mức.

- **Điểm**: mỗi chỉ báo = mức × 10 / 48 (M4 ≈ 0,83). Điểm chặng = tổng 3 chỉ báo đã chấm, tối đa 2,5. Điểm chủ đề (thang 10) = trung bình mức 12 chỉ báo × 2,5, chỉ có khi đã chấm đủ 12. Điểm báo cáo NV12 theo rubric riêng không gộp vào đây. Xin gợi ý không bị trừ điểm; tự kiểm không tính điểm.
- **Gợi ý nhánh ở C1, C2, C3, chốt cuối** (từ 3 chỉ báo của chặng):
  - **Củng cố**: trung bình mức dưới 2,5, hoặc có chỉ báo ở M1.
  - **Mở rộng**: đã chấm đủ 3 chỉ báo, trung bình từ 3,5, không chỉ báo nào dưới M3, ít nhất 2 chỉ báo tự làm.
  - **Chuẩn**: còn lại. Chấm chưa đủ thì gợi ý chỉ là tạm; chưa chấm chỉ báo nào thì không gợi ý.
  - **Bài bù**: mỗi chỉ báo ở M1–M2 kèm một bài luyện từ danh mục của [lộ trình cá nhân](../cham/README.md#lộ-trình-cá-nhân).
- **Gợi ý ở chốt nhanh** (từ tự kiểm NV02 lần đầu và nhãn giả thuyết NV01 do giáo viên gắn: do lượng giấy / do hình dạng / chưa rõ):
  - **Củng cố**: tự kiểm đúng ≤ 1 câu, hoặc giả thuyết "do lượng giấy" hay "chưa rõ".
  - **Mở rộng**: tự kiểm đúng hết và giả thuyết "do hình dạng".
  - **Chuẩn**: còn lại.
  - Cờ **"chắc mà sai"**: tự tin ≥ 4/5 ở NV01 nhưng sai ≥ 2 câu tự kiểm, để cô hỏi riêng đầu tiết.

## Cách hoạt động

1. Giáo viên gọi chặng là **Phần**, chốt là **Kết quả Phần k** (chốt nhanh: "Kiểm tra nhanh trước bài 03"). G20: mỗi chốt là một dòng trong cột bài của màn [Bài học](../bai-hoc/README.md), ngay sau bài cuối của phần (tô vàng khi có em tới lúc); Trang chủ và Tổng quan lớp dẫn tới đó (`/giaovien/lop/bai-hoc?chot=C1`; đường dẫn cũ `/giaovien/chot-chang?chot=…` vẫn mở được). Mỗi kết quả phần liệt kê cả lớp: điểm phần, luỹ kế, gợi ý kèm lý do và bài bù, quyết định gần nhất; mục chưa chấm bấm được để sang chấm.
2. Giáo viên chọn nhánh cho từng em (có nút "Chọn theo gợi ý cho em chưa chọn") rồi "Xác nhận chốt". Máy chủ tính lại gợi ý lúc ghi, không nhận gợi ý từ trình duyệt. Chọn khác gợi ý mà không ghi lí do thì bị từ chối (cả ở API lẫn ràng buộc CSDL). Cả lượt ghi trong một giao dịch, tối đa 80 em; bấm lại với cùng quyết định không ghi thêm dòng.
3. **Mở chặng**: chặng 1 luôn mở. Chặng k (2–4) mở cho một em khi giáo viên đã chốt em đó ở chốt của chặng k−1, hoặc cho cả lớp khi giáo viên bấm "Mở chặng k cho cả lớp" (nút "Mở Phần k cho cả lớp" ở Kết quả Phần 1–3). Mở rồi không đóng lại. Nhiệm vụ của chặng chưa mở cho em thì em không thấy (API trả 404), kể cả khi cô đã mở bài đó cho lớp.
4. **Học sinh** không thấy chặng: chặng đã mở cho em chỉ quyết định em có thấy các bài cô [đã mở cho lớp](../bai-hoc/README.md#mở-bài-cho-lớp) hay không. Màn [Kết quả của em](../../hoc-sinh/ket-qua-cua-em/README.md) hiện điểm của các chặng **đã được chốt**, không có tên nhánh.

[Lớp đối chứng](../lop-hoc/README.md): không ghi được chốt (409), chặng chỉ mở bằng nút mở cho cả lớp; giáo viên vẫn xem điểm.

## Giao diện

Dùng [thiết kế giao diện chung](../../../modules/web/README.md#thiết-kế-giao-diện-dùng-chung) với nền sáng, tiêu đề rõ, nút xanh lá và biểu mẫu nhất quán. Bảng rộng cuộn ngang trong vùng riêng trên điện thoại; các thao tác và phân quyền giữ nguyên.

## Vị trí

- Luật, ngưỡng, cách chia chặng, quy đổi điểm: `server/src/luat-chot.mjs`, **nơi duy nhất** để đổi; đổi số thì tăng `LUAT_CHOT_PHIEN_BAN` (hiện `luat-chot-v0.1-tam`).
- Dữ liệu màn chốt, ghi quyết định, điểm công bố: `server/src/chot.mjs`. Chặng nào mở cho ai: `server/src/chang.mjs`.
- Giao diện: `src/components/gv/KetQuaPhan.tsx` (trong `src/screens/ManP_BaiHoc.tsx`), `src/data/chot.ts`; điểm từng phần ở màn Học sinh (`src/screens/ManL_HocSinh.tsx`, `HoSoHocSinh.tsx`) và `ManJ_TongQuan.tsx` của học sinh; thanh chặng trong `ManI_BaiHoc.tsx`.
- Bảng: `quyet_dinh_nhanh`, `nhan_gia_thuyet`, `mo_chang` (đều chỉ thêm); nơi đổi luật: [module luật](../../../modules/luat/README.md). Mỗi quyết định lưu gợi ý của máy, quyết định của giáo viên, lí do, bài bù, ảnh chụp dữ liệu đầu vào và phiên bản luật.

## Quan hệ với chức năng khác

- Điểm và gợi ý tính từ mức ở [Chấm](../cham/README.md); chốt nhanh dùng mốc NV01, NV02 của [Bài học](../../hoc-sinh/bai-hoc/README.md).
- Khoá/mở nhiệm vụ theo chặng nằm trong luật mở nhiệm vụ (`nv.mjs`).
- Dữ liệu chốt được [xuất CSV](../lop-hoc/README.md#xuất-dữ-liệu-nghiên-cứu).

## Giới hạn hiện tại

- Luật là bản tạm, chờ cô Phương duyệt.
- Nhánh đã chọn **chưa thay đổi việc học** của em: chưa áp hệ số mở gợi ý theo nhánh (đã khai báo 0,6 / 1 / 1,3), chưa có bài "Luyện thêm" theo nhánh để học sinh làm, chưa có biến thể nhiệm vụ, chưa khoá theo bài bù.
- Học sinh lớp đối chứng không bao giờ thấy điểm chặng, vì điểm chỉ công bố cho chặng đã có quyết định chốt.
- Màn chốt tính cho từng em bằng nhiều truy vấn; ổn với lớp khoảng 40 em.

Lịch sử thay đổi: [changelog/](changelog/).
