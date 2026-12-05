# 0003. Dữ liệu học tập chỉ thêm, chặn sửa và xoá ở CSDL

- Trạng thái: chấp nhận
- Ngày: 2026-11-24

## Bối cảnh

Dữ liệu của hệ thống là minh chứng cho nghiên cứu thực nghiệm: bản đầu em viết trước khi nhận hỗ trợ, số lần xin gợi ý, mức giáo viên chấm, quyết định của giáo viên so với gợi ý của máy. Nếu một lần lưu ghi đè lên dữ liệu cũ (do lỗi code, do bấm gửi lại, hay do sửa tay), minh chứng mất mà không ai biết.

## Quyết định

- Bảng chứa minh chứng học tập chỉ cho thêm dòng: mỗi bảng có rule `ON UPDATE … DO INSTEAD NOTHING` và `ON DELETE … DO INSTEAD NOTHING` ngay trong migration.
- Sửa là thêm dòng mới, thường có `thay_the_cho` trỏ về dòng cũ; code đọc bản mới nhất.
- Thao tác cần ghi đè thật (nháp tự lưu `nv_nhap`) dùng bảng riêng không phải minh chứng.
- Ràng buộc quan trọng đặt cả ở CSDL (ví dụ chọn nhánh khác gợi ý phải có lí do), không chỉ ở API.

Danh sách bảng chỉ thêm: [bảng dữ liệu](../modules/csdl/du-lieu.md).

## Hệ quả

- Lịch sử đầy đủ cho phân tích; lỗi code không xoá được minh chứng.
- Không sửa được dữ liệu sai bằng UPDATE; phải thêm bản đúng. Lệnh UPDATE/DELETE trên các bảng này im lặng không có tác dụng, dễ gây nhầm khi viết code mới.
- Dung lượng tăng dần theo thời gian; chấp nhận được ở quy mô vài lớp.
