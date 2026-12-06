# G21 — Bài học và màn làm bài theo bản thiết kế

- Ngày: 2026-12-06 · Nhánh: `sdt2/g19-sap-xep-man-giao-vien` (ticket `g21-giao-dien-hoc-sinh`) · PR: https://github.com/nguyenngocbao/sdt/pull/8

## Thay đổi

- Bài học: lời chào một dòng; khung Việc tiếp theo thấy trọn trong màn đầu (ảnh 120px, nút 52px); Cần để ý và Bài luyện thêm cô giao chuyển từ "Em ở đâu" sang; Bài khác không lặp bài đã nêu; chỉ gắn nhãn khi trạng thái khác thường; khối gợi mở rút còn một dòng; "Đã làm (n)" ghi n/m bài.
- Làm bài: ẩn thanh logo và tab; đầu bài "Bài 3 · tên", "Bước n/N · tên bước", "đã tự lưu", thanh tiến độ; bỏ thanh các bước, "Màn", "phút 0–7"; thanh đáy hai nút ("Sang bước n →", "Nộp bài"); mã NV trong nội dung bài hiển thị thành "bài 1"; gợi ý có dòng báo trước, khung tím, "Xin thêm một gợi ý"; nộp xong và xem lại bài đã làm có "Cô chấm bài này".

## Vì sao

Giao diện học sinh nói bằng ngôn ngữ của người làm hệ thống và giáo án (mã NV, chỉ báo, chặng, "Màn", "phút 0–7"), trang "Em ở đâu" dồn nhiều số liệu lặp lại, hộp giới thiệu dùng chữ nghiên cứu. G21 làm lại theo bản thiết kế FE đã duyệt: lời của em, mỗi trang một việc, nội dung chính thấy ngay không cần cuộn.

## Ảnh hưởng dữ liệu

Không có bảng hay migration mới; không đổi luật, ngưỡng hay quyền; máy chủ không đổi. Chỉ giao diện và nội dung hướng dẫn.

## Đã kiểm tra

- `npm run check`; `npm run test:db` (máy chủ không đổi).
- Xem trên trình duyệt với API và CSDL tạm của nhánh ở 390px (và 1280px cho màn chính): giới thiệu 3 bước, khảo sát (thanh tiến độ, nút "Còn 18 câu" rồi "Xong, vào bài học", ẩn tab đáy), Bài học (Việc tiếp theo, dòng gợi ý, bài khác, đã làm), làm bài (đầu bài "Bước n/N", ẩn thanh logo và tab, thanh nút dính đáy, ô nhập cao 112px, khối "Dự đoán của em ở bài 1", nút và khung gợi ý), xem lại bài đã nộp có "Cô chấm bài này", Kết quả của em (có nhận xét thật sau khi giáo viên chấm), Hướng dẫn. Đo bằng mã thanh trên 56/64px, vòng số 40px, nút 52/44px, ô mức khảo sát 44px, ô nhập 112px, cột 760px trên máy tính; không tràn ngang ở 390px.
- Chưa thử: nộp một bài đến cùng qua giao diện mới, "Sửa và nộp bản mới", góp ý bạn, bài luyện thêm cô giao; chưa thử trên thiết bị thật. Màn Hướng dẫn của học sinh không có trong bản thiết kế, chỉ làm tối thiểu.
