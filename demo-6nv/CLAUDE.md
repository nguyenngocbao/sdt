# Demo SDT: 6 nhiệm vụ (khóa luận Trần Kim Phương)

Bản demo HTML một file, tách riêng khỏi hệ thống thật trong repo này. Dữ liệu giả, không có máy chủ.
Trao đổi bằng tiếng Việt.

## Chạy
- Xem: mở `index.html`.
- Sửa trong `src/` và `style.css`, rồi `python3 build.py` (không sửa tay `index.html`).
- Test: `pip install playwright`, máy có Google Chrome, cần mạng (three.js r128 từ cdnjs). Chạy `test_dash.py`, `test_lab.py`, `test_road.py`; ảnh chụp nằm trong thư mục tạm.

## Mã
`data.js` nội dung KHBD; `logic.js` trạng thái; `ui.js` trang (lộ trình: `roadmap`, `roadMap`); `dash.js` tổng quan HS/GV;
`stage.js` cảnh 3D; `lab3d.js` xưởng cầu; `sim.js` mô phỏng thử tải trên ảnh.

## Nội dung (KHBD)
Công nghệ 10, "Cầu giấy chịu lực", lớp học đảo ngược, 6 nhiệm vụ, 2 vòng.
NV01 trước giờ 25'; NV02 tiết 1; NV03 tiết 2-3; NV04 tiết 4 (chốt thử thách); NV05, NV06 sau giờ.
Thử thách A khắc phục điểm yếu, B tăng chịu tải, C kết hợp kết cấu, D tối ưu vật liệu, thẩm mĩ.
Cầu nhịp 30 cm, không trụ giữa, tối đa 8 tờ A4, 60 cm băng dính.

## Yêu cầu của người làm
- Trọng tâm: cá nhân hoá lộ trình theo dữ liệu học sinh, dễ dùng, đẹp, ít chữ. Không dùng emoji làm icon. Đã bỏ VR, dùng 3D chuyển động. Giữ font Be Vietnam Pro.
- Không merge lên `stg` hay `main` khi chưa được bảo.

## Việc còn dở
- Ảnh trong `img/` là ảnh minh hoạ AI (và video dựng), không được giới thiệu là ảnh thật. Người làm muốn toàn bộ là ảnh chụp thật:
  cần chụp cầu phẳng, gấp nếp, cuộn ống, hộp, giàn và một cầu đang chịu tải; ngang tầm cầu, nền trơn, hai gối cách 30 cm, không lộ mặt học sinh.
  Thay file trong `img/` cùng tên rồi build lại. `sim.js` căn toạ độ theo ảnh hiện tại nên phải chỉnh theo ảnh mới.
- Ba mục phần giáo viên trong tài liệu "Bộ học liệu" đang chờ cô Phương duyệt; ngưỡng, rubric, cách phân hoá là bản nháp.
