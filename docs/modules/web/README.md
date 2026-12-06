# Module web

Giao diện React 19 + Vite + Tailwind v4 trong `src/`, build thành hai trang tĩnh do nginx phục vụ: `index.html` (cổng học sinh) và `giaovien.html` (cổng giáo viên, quản trị). Hành vi người dùng thấy: [Đăng nhập và hai cổng](../../features/chung/dang-nhap/README.md).

## Tổ chức mã

```
src/cong/          hocSinh.tsx, giaoVien.tsx (entry) + UngDungCong.tsx (dùng chung)
src/screens/       mỗi màn một file, tên theo mã màn: ManI_BaiHoc, ManJ_TongQuan, ManH_HuongDan,
                   giáo viên: ManT_TrangChu; trong lớp ManO_TongQuanLop, ManP_BaiHoc, ManL_HocSinh,
                   ManF_QuanLyLop (Cài đặt lớp); DangNhap
src/components/    hs/ (làm nhiệm vụ: Wizard, O, SoDo, HinhCau), nv/ (KhaoSat, Radar, BaiNopXem, CongBoNv03),
                   gv/ (KhungXuLy duyệt và chấm, KetQuaPhan), hoso/ (hồ sơ em HoSoHocSinh, chỉ báo, lộ trình), layout/ (Shell, ShellHocSinh, GioiThieu, PageHead), ui/ (Ui.tsx)
src/data/          kiểu + hàm gọi API theo chức năng (nv.ts, chot.ts), nội dung tĩnh (huongDan.ts, rubric.ts, khbd.ts)
src/lib/           auth.tsx (phiên, lớp đang chọn), store.tsx (màn ↔ URL), cong.ts (gốc từng cổng), dedai.ts
```

Màn nào thuộc chức năng nào: bảng trong [AGENTS.md](../../../AGENTS.md#đọc-gì-trước-khi-sửa).

## Hai cổng

- Entry chỉ khai báo cấu hình rồi gọi `chayCong(cfg)`: tên cổng, vai trò được dùng, danh sách màn theo vai trò (màn đầu là mặc định), màn nào nạp từ file nào (`taiMan`, nạp lười), khung giao diện (`khung`; mặc định `Shell` có thanh bên).
- `UngDungCong` kiểm phiên, hiện form đăng nhập, thông báo nhầm cổng, rồi bọc màn trong `AppProvider` và khung.
- Thêm một màn: thêm mã vào `ManHinh` và `DUONG_DAN_MAN` (`src/lib/store.tsx`), khai báo trong entry của cổng, thêm mục menu (`NAV_CHUNG` hoặc `NAV_LOP` trong `Shell.tsx`, `TAB` trong `ShellHocSinh.tsx`). Màn thuộc một lớp thì thêm mã vào `MAN_TRONG_LOP` (`store.tsx`): khung tự đổi sang menu của lớp và đầu trang "← Tất cả lớp".
- Đổi đường dẫn một màn: thêm đường dẫn cũ vào `BI_DANH` (`store.tsx`) để liên kết cũ vẫn mở đúng màn (kèm tham số nếu cần).
- Thêm một cổng hoặc đường dẫn: sửa đồng thời plugin `sdt-cong-rieng` trong `vite.config.ts` và các khối `location` trong `nginx.conf`, thêm trang vào `build.rollupOptions.input`, thêm file HTML vào `Dockerfile`.

## Trạng thái và dữ liệu

- `store.tsx` chỉ giữ trạng thái giao diện: màn đang mở (đồng bộ URL bằng `pushState`/`popstate`), bộ đếm `lan` (chạm lại tab hoặc Back/Forward thì màn nạp lại), chế độ nghiên cứu, toast.
- Tham số trong màn (em đang xem, tab, chốt…) nằm trên query string: `DOI_MAN_HINH` nhận `tham_so` để mở màn kèm tham số; màn đọc bằng `thamSo()` khi dựng và ghi lại bằng `ganThamSo()` (không dựng lại màn). Nhờ vậy liên kết như `/giaovien/lop/bai-hoc?bai=NV05&em=HS001` mở thẳng đúng chỗ.
- Số việc trên menu lớp (mục Bài học): `Shell.tsx` gọi `/api/gv/viec-can-lam` khi đang trong lớp và đổi màn, đổi lớp, hoặc khi màn phát sự kiện `sdt:viec-doi` (`baoViecDoi()` trong `src/data/nv.ts`) sau khi duyệt, chấm, chốt, mở bài.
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
- Cổng học sinh (G21, đổi style G25) theo bản thiết kế FE đã duyệt: thông số ở `src/styles/hoc-sinh.css` (lớp `hs-*`, trong `@layer components`; riêng ô nhập nằm ngoài layer để thắng `theme.css`). Màu của cổng là token `--hs-*` ở cuối `theme.css`, chỉ áp trong `.hs-app`; nền mesh của `.sdt-app.hs-app` nằm ngoài layer vì quy tắc ngoài layer luôn thắng quy tắc trong layer. Khung `ShellHocSinh.tsx`: thanh trên mờ kính 60/68px, tab trên là viên thuốc, tab đáy là thanh nổi 68px; `toan_man` trong `store.tsx` (`khao_sat` ẩn tab, `lam_bai` ẩn cả thanh trên) do khảo sát và `Wizard` đặt. Thanh nút làm bài là `hs-dock` cố định đáy. Bố cục máy tính (G26): từ 1024px (`lg`) khung 1200px, chữ 17px, lớp `hs-cols` (hai cột 7/5) cho Bài học và Kết quả; màn làm bài (`Wizard.tsx`) chia hai cột đọc / làm bằng hook `useMayTinh` (khối `KHOI_LAM` ở phải), dưới 1024px giữ một cột theo thứ tự khối gốc. Ảnh cầu giấy trong bài làm (G27) là 7 ảnh WebP ở `src/assets/hinh/` (do AI tạo, ảnh minh họa), nạp bởi `HinhCau.tsx`.
- Cổng giáo viên (G20) theo bản thiết kế FE đã duyệt: thông số (cỡ chữ, chiều cao thanh trên 68px, thanh bên 216px, nút 44/36px, nhãn 28px, dòng 60px, bảng 54px, màu) nằm ở `src/styles/giao-vien.css` (lớp `gv-*`, trong `@layer components` để lớp tiện ích Tailwind như `hidden lg:flex` vẫn thắng). Đổi giao diện giáo viên: sửa và duyệt bản thiết kế trước, rồi sửa CSS cho khớp; màn giáo viên không dùng `PageHead` (không tiêu đề lớn, không đường dẫn). G25 đổi style: màu dùng token `--hs-*` ở `theme.css` (chung với cổng học sinh, khai báo cho `.hs-app, .gv-app`); khối "Việc tiếp theo" tối (`gv-hero`), bốn phần và ba số đếm gom trong thẻ (`gv-ph`, `gv-ks`/`gv-kc`), thanh trên mờ kính. Cổng quản trị dùng chung `Shell.tsx` nên đổi theo.
- `Shell.tsx`: hai tầng menu. Ngoài lớp: không thanh bên; thanh trên có logo, Trang chủ, Hướng dẫn, tài khoản. Trong lớp (`MAN_TRONG_LOP`): thanh trên "← Tất cả lớp", tên lớp 20px có ▾ mở danh sách lớp để đổi, sĩ số; thanh bên 208px chỉ 4 mục (Tổng quan, Bài học, Học sinh, Cài đặt lớp), mục đang chọn nền xanh nhạt có vạch trái, số việc vàng ở mục Bài học (cùng cách đếm với thẻ lớp ở Trang chủ). Dưới 1024px thanh bên thành menu ☰ có "← Tất cả lớp". Không có ô tìm kiếm hay nút thông báo chưa có dữ liệu.
- Bảng rộng giữ cuộn ngang trong vùng riêng, không làm tràn trang. Bảng tiến độ giữ cố định cột tên khi cuộn; form và hộp thoại giữ tên trường và callback nghiệp vụ.
- Học sinh: khảo sát dạng trò chuyện 5 câu (G24), tổng quan có số liệu tóm tắt từ API, hướng dẫn chia thẻ và đánh số bước. Không đổi thuật toán, phiên, phân quyền hoặc quy tắc mở bài.

### Phần riêng của cổng học sinh

- Class gốc `sdt-app` áp dụng thiết kế chung; `student-shell` trong `ShellHocSinh.tsx` bổ sung bố cục học sinh, `sdt-teacher-shell` trong `Shell.tsx` bổ sung thanh bên và bảng giáo viên/quản trị.
- Các class `student-*` ở cuối `src/index.css` phụ trách khung, thẻ nhiệm vụ, gợi mở và màn làm bài. Breakpoint gốc dành cho điện thoại, mở rộng ở 768px.
- Ảnh chủ đề `src/assets/cau-giay.webp` được Vite đóng gói cùng màn Bài học. Ảnh được tạo bằng công cụ imagegen tích hợp, prompt: “White folded paper truss bridge on two wooden blocks, sunlit classroom desk, blurred plant and green chalkboard, photorealistic editorial photography, no text or UI.” Ảnh được tối ưu WebP, không tải từ dịch vụ ảnh ngoài khi học sinh dùng hệ thống.

## Kiểm tra

`npm run build` (typecheck và build hai cổng). Xem giao diện: [phát triển](../../development.md#chạy).

## Thư viện đọc và ghi Excel (G23)

`read-excel-file` và `write-excel-file` dùng cho popup Nhập học sinh từ Excel (đọc `.xlsx`, tạo file mẫu). Cả hai được nạp động (`import()`) khi giáo viên mở popup nên không làm nặng các màn khác. `.csv` đọc bằng bộ tách riêng trong `src/lib/nhapHocSinh.ts`, không cần thư viện.
