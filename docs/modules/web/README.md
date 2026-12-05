# Module web

Giao diện React 19 + Vite + Tailwind v4 trong `src/`, build thành hai trang tĩnh do nginx phục vụ: `index.html` (cổng học sinh) và `giaovien.html` (cổng giáo viên, quản trị). Hành vi người dùng thấy: [Đăng nhập và hai cổng](../../features/chung/dang-nhap/README.md).

## Tổ chức mã

```
src/cong/          hocSinh.tsx, giaoVien.tsx (entry) + UngDungCong.tsx (dùng chung)
src/screens/       mỗi màn một file, tên theo mã màn: ManI_BaiHoc, ManJ_TongQuan, ManH_HuongDan,
                   ManL_TienDoLop, ManM_DuyetBai, ManE_Cham, ManN_ChotChang, ManF_QuanLyLop; DangNhap
src/components/    hs/ (làm nhiệm vụ: Wizard, O, SoDo, HinhCau), nv/ (KhaoSat, Radar, BaiNopXem, CongBoNv03),
                   hoso/ (chỉ báo, lộ trình), layout/ (Shell, ShellHocSinh, GioiThieu, PageHead), ui/ (Ui.tsx)
src/data/          kiểu + hàm gọi API theo chức năng (nv.ts, chot.ts), nội dung tĩnh (huongDan.ts, rubric.ts, khbd.ts)
src/lib/           auth.tsx (phiên, lớp đang chọn), store.tsx (màn ↔ URL), cong.ts (gốc từng cổng), dedai.ts
```

Màn nào thuộc chức năng nào: bảng trong [AGENTS.md](../../../AGENTS.md#đọc-gì-trước-khi-sửa).

## Hai cổng

- Entry chỉ khai báo cấu hình rồi gọi `chayCong(cfg)`: tên cổng, vai trò được dùng, danh sách màn theo vai trò (màn đầu là mặc định), màn nào nạp từ file nào (`taiMan`, nạp lười), khung giao diện (`khung`; mặc định `Shell` có thanh bên).
- `UngDungCong` kiểm phiên, hiện form đăng nhập, thông báo nhầm cổng, rồi bọc màn trong `AppProvider` và khung.
- Thêm một màn: thêm mã vào `ManHinh` và `DUONG_DAN_MAN` (`src/lib/store.tsx`), khai báo trong entry của cổng, thêm mục menu (`NAV` trong `Shell.tsx` hoặc `TAB` trong `ShellHocSinh.tsx`).
- Thêm một cổng hoặc đường dẫn: sửa đồng thời plugin `sdt-cong-rieng` trong `vite.config.ts` và các khối `location` trong `nginx.conf`, thêm trang vào `build.rollupOptions.input`, thêm file HTML vào `Dockerfile`.

## Trạng thái và dữ liệu

- `store.tsx` chỉ giữ trạng thái giao diện: màn đang mở (đồng bộ URL bằng `pushState`/`popstate`), bộ đếm `lan` (chạm lại tab thì màn nạp lại), chế độ nghiên cứu, toast.
- Dữ liệu học tập gọi API theo từng màn qua `request()` trong `auth.tsx`; không có store dữ liệu toàn cục. `request()` tự gửi header `x-lop-id` theo lớp giáo viên đang chọn.
- Chưa có thư viện router hay quản lý trạng thái; giữ như vậy trừ khi có nhu cầu rõ.

## Quy ước giao diện

- Cổng học sinh viết cho điện thoại trước: class gốc cho màn hẹp, mở rộng bằng `sm:` (640px), `md:` (768px), `lg:`. Vùng chạm tối thiểu 44px (`Nut` thường có `min-h-11` dưới `sm`).
- Biến CSS `--chan-duoi` (đặt trong `ShellHocSinh`) là chiều cao thanh tab đáy; mọi thanh dính đáy, hộp nổi, toast đặt `bottom: calc(var(--chan-duoi, 0px) + …)`.
- Ô nhập chữ 16px dưới 640px (`src/index.css`) để iOS không phóng to.
- Màu giao diện chung ở `src/styles/theme.css` (`--sdt-*`), token Tailwind ở `@theme` trong `src/index.css` (`brand-*`, `ink`, `line`, `page`). Không rải mã màu vào màn; màu biểu đồ giữ theo ý nghĩa dữ liệu.
- Thành phần dùng chung (`Card`, `Nut`, `Chip`, `ProgressBar`, `Toast`…) ở `src/components/ui/Ui.tsx`.
- Chữ hiển thị tiếng Việt có dấu, xưng "em" với học sinh.

## Thiết kế giao diện dùng chung

- `src/styles/theme.css`: nền giấy sáng, xanh lá cho hành động chính, tím cho hỗ trợ, viền dịu và thẻ bo 20px. Phong cách thống nhất giữa đăng nhập, học sinh, giáo viên và quản trị.
- `Card`, `Nut`, `PageHead`, `Trong` là thành phần dùng chung. `Nut` ghi `data-variant` để CSS phân biệt nút chính, phụ, cảnh báo và trạng thái disabled; `Card` giữ `data-tone` cho màu ngữ nghĩa.
- `DangNhap.tsx`: ảnh chủ đề và form riêng theo vai trò, một cột trên mobile và hai cột từ 1024px. Không có chuyển cổng ngay trong form.
- `Shell.tsx`: thanh bên trắng có thể thu gọn, mục đang chọn xanh lá; mobile mở bằng menu; thanh đầu có bộ chọn lớp và tài khoản. Không có ô tìm kiếm hay nút thông báo chưa có dữ liệu.
- Bảng rộng giữ cuộn ngang trong vùng riêng, không làm tràn trang. Bảng tiến độ giữ cố định cột tên khi cuộn; form và hộp thoại giữ tên trường và callback nghiệp vụ.
- Học sinh: khảo sát có thanh tiến độ theo số câu đã chọn, tổng quan có số liệu tóm tắt từ API, hướng dẫn chia thẻ và đánh số bước. Không đổi thuật toán, phiên, phân quyền hoặc quy tắc mở bài.

### Phần riêng của cổng học sinh

- Class gốc `sdt-app` áp dụng thiết kế chung; `student-shell` trong `ShellHocSinh.tsx` bổ sung bố cục học sinh, `sdt-teacher-shell` trong `Shell.tsx` bổ sung thanh bên và bảng giáo viên/quản trị.
- Các class `student-*` ở cuối `src/index.css` phụ trách khung, thẻ nhiệm vụ, gợi mở và màn làm bài. Breakpoint gốc dành cho điện thoại, mở rộng ở 768px.
- Ảnh chủ đề `src/assets/cau-giay.webp` được Vite đóng gói cùng màn Bài học. Ảnh được tạo bằng công cụ imagegen tích hợp, prompt: “White folded paper truss bridge on two wooden blocks, sunlit classroom desk, blurred plant and green chalkboard, photorealistic editorial photography, no text or UI.” Ảnh được tối ưu WebP, không tải từ dịch vụ ảnh ngoài khi học sinh dùng hệ thống.

## Kiểm tra

`npm run build` (typecheck và build hai cổng). Xem giao diện: [phát triển](../../development.md#chạy).
