# Frontend

## Hai cổng độc lập

Giao diện là hai trang HTML (Vite multi-page), mỗi trang một entry, không liên kết sang nhau:

| Trang | Entry | Phục vụ ở | Vai trò |
|---|---|---|---|
| `index.html` | `cong/hocSinh.tsx` | `/` và mọi đường dẫn khác | Học sinh: màn I, J, H |
| `giaovien.html` | `cong/giaoVien.tsx` | `/giaovien/*`, `/quantri/*` | Giáo viên, quản trị: màn L, M, E, N, F, H |

Hai entry chỉ khai báo cấu hình (vai trò được dùng, danh sách màn, màn nào nạp từ file nào)
và gọi `chayCong` trong `cong/UngDungCong.tsx`. Phần dùng chung: kiểm tra phiên, form
đăng nhập, thông báo "đăng nhập nhầm cổng", `Shell`. Màn nạp lười nên bản build của cổng
học sinh không chứa mã màn giáo viên và ngược lại. Trang đăng nhập không có liên kết sang cổng khác.

Mỗi màn có URL riêng: `<gốc cổng>/<đoạn>` theo `DUONG_DAN_MAN` trong `lib/store.tsx`
(ví dụ `/tong-quan`, `/giaovien/cham`). Gốc cổng ở `lib/cong.ts`; gốc của học sinh là rỗng.
Bấm menu đẩy URL mới; Back/Forward và mở thẳng URL đều chọn đúng màn; đoạn lạ quay về
màn đầu của cổng.

Định tuyến URL → trang HTML khai báo hai nơi, phải giữ khớp: plugin `sdt-cong-rieng` trong
`vite.config.ts` (dev/preview) và các khối `location` trong `nginx.conf` (Docker). Quản trị
không mở màn I/J của học sinh: API của hai màn đó chỉ trả dữ liệu cho học sinh.

## Cổng học sinh: mobile-first

Học sinh chủ yếu dùng điện thoại, nên cổng học sinh có khung riêng `components/layout/ShellHocSinh.tsx`
(khai báo qua `khung` trong `cong/hocSinh.tsx`; cổng giáo viên vẫn dùng `Shell` có thanh bên).
Class viết cho điện thoại trước, rồi mở rộng bằng `sm:`/`md:`.

- Dưới `md` (768px): thanh đầu gọn (chủ đề, lớp, giới thiệu nhanh, tài khoản) và thanh tab cố
  định ở đáy (Bài học · Em ở đâu · Hướng dẫn, cao 64px, chừa `safe-area-inset-bottom`).
  Từ `md`: tab lên thanh đầu, nội dung một cột rộng tối đa 768px.
- Biến CSS `--chan-duoi` là chiều cao thanh tab đáy (0 khi không có). Thanh dính đáy của khảo sát
  và form nhiệm vụ, cùng toast, đặt `bottom` theo biến này nên không bị thanh tab che.
- Vùng chạm tối thiểu 44px (`Nut` thường có `min-h-11` dưới `sm`). Ô nhập dùng chữ 16px trên
  điện thoại (`index.css`) để iOS không tự phóng to.
- Khảo sát: 7 mức chia đều một hàng, chú thích hai đầu thang dưới mỗi câu, thanh "x/18 câu" + nút gửi
  dính đáy. Màn Bài học (`screens/ManI_BaiHoc.tsx`): thẻ "Việc tiếp theo" có nút rộng cả màn, 4 chặng
  dạng thẻ gập, mỗi nhiệm vụ một dòng chạm được cả dòng. Làm nhiệm vụ (`components/hs/Wizard.tsx`):
  nút Quay lại / đi tiếp dính đáy, hộp "Em cần một gợi ý không?" nằm ngang màn ngay trên thanh tab;
  ô nhập (`components/hs/O.tsx`) có lựa chọn và nút xoá ≥ 44px. Chạm lại tab đang mở thì màn nạp lại
  (store tăng `lan`), nên đang làm nhiệm vụ chạm "Bài học" là về danh sách. Hộp giới thiệu và bảng tài
  khoản mở dạng bottom sheet. Biểu đồ mạng nhện chỉ ghi mã + % trên hình, tên hợp phần ở chú giải dưới.
- Trang đăng nhập (dùng chung hai cổng): dưới `lg` là dải thương hiệu ngắn và form ngay trong màn hình
  đầu; từ `lg` là bố cục hai cột.

`lib/store.tsx` chỉ giữ màn đang mở (đồng bộ với URL), chế độ nghiên cứu và toast; gốc cổng và danh sách màn truyền vào `AppProvider`.
Không còn dữ liệu lớp trong RAM hay thao tác hydrate/lưu toàn lớp. Xác thực dùng
`lib/auth.tsx` và `screens/DangNhap.tsx`. Hai hàm API trạng thái lớp cũ trong `auth.tsx` được giữ
nguyên nhưng ứng dụng M0 không gọi chúng. M1 triển khai fetch theo tài nguyên;
M0 chưa nộp phiếu, duyệt gợi ý, chấm hoặc lưu dữ liệu. Tìm kiếm đang tắt.

`components/ui/Ui.tsx` giữ nguyên 22 component, chỉ chuyển import nhãn sang
`lib/nhan.ts`. `lib/xuat-types.ts` giữ hợp đồng kiểu của tiện ích xuất cũ,
không phải store hay máy truy vết. `lib/xuat.ts` lấy lớp từ học sinh đầu vào,
phiên bản rubric/catalog từ dữ liệu dùng chung; cấu hình bài học có thể trống.
`lib/cauhinh.ts` lấy chỉ báo lõi từ rubric thay vì bộ tạo dữ liệu demo.
`NoiDungPhieu`, `Tep`, `art/Art` và nội dung catalog/KHBD/rubric được giữ;
`FormHoatDong` và `BangTruyVet` bị xóa cùng các màn demo sử dụng chúng.

Các lệnh phát triển và kiểm tra là scripts trong [package.json](../package.json).
Nghiệm thu M0: lint, build, điều hướng đủ năm màn trên dev server, đối chiếu
22 export UI với tag demo, xác nhận thay đổi chỉ trong `src/` và các ref
`main`, `demo-v0` không đổi. Đăng nhập với backend thật được nghiệm thu ở M1.

## Trao đổi quanh gợi ý

Sau khi giáo viên bấm Gửi hoặc Sửa rồi gửi ở Màn D, gợi ý thành một cuộc
hội thoại ngắn giữa em và thầy cô (bảng `trao_doi`, migration V3, append-only).

| Bước (`buoc`) | Nghĩa | Học sinh thấy | Giáo viên thấy |
|---|---|---|---|
| `CHO_EM` | Em chưa phản hồi | Ba nút: Em hiểu rồi / Em chưa hiểu / Em muốn hỏi | Chưa phản hồi |
| `CAN_GV` | Tin cuối là em chưa hiểu hoặc em hỏi | Đang chờ thầy cô trả lời | Cần trả lời (đỏ, lên đầu danh sách) |
| `GV_DA_TRA_LOI` | Thầy cô vừa trả lời | Băng báo "Thầy cô vừa trả lời" | Chờ em |
| `EM_HIEU` | Em bấm Em hiểu rồi | Nút Làm lại phiếu nổi bật | Em đã hiểu |
| `DA_LAM_LAI` | Em nộp lại phiếu cùng loại sau khi nhận gợi ý | Thẻ thu gọn màu xanh | Đã làm lại |

`buoc` tính lại từ dữ liệu mỗi lần đọc, không lưu riêng. Nút "Làm lại phiếu
… theo gợi ý" mở form nộp lại ngay trên Màn A, có khung nhắc lại các gợi ý.
Hai màn tự tải lại mỗi 20 giây khi tab đang hiện. Mỗi lần bấm gửi kèm một
`ma_gui`; bấm gửi lại sau khi mất mạng không tạo tin trùng.

API: `GET /api/goi-y/cua-toi` (thêm `loai_phieu`, `trao_doi`, `buoc`,
`nop_lai_luc`), `POST /api/goi-y/:id/trao-doi`, `GET /api/gv/trao-doi`.
