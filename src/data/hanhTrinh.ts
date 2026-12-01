/** Bảy chặng của hành trình, tên dễ hiểu ở giao diện học sinh. Mã phiếu giữ nguyên trong cơ sở dữ liệu. */
import type { LoaiPhieu } from './phieu'

export interface Chang {
  loai: LoaiPhieu
  ten: string
  tiet: string
  noi_lam: 'Ở nhà' | 'Trên lớp' | 'Trên lớp và ở nhà'
  hinh_thuc: string
  muc_tieu: string
  thoi_luong: string
  /** Chặng có gợi ý thích ứng (chỉ E4, E5 ở thực nghiệm đầu tiên). */
  thich_ung: boolean
}

export const HANH_TRINH: Chang[] = [
  { loai: 'P0', ten: 'Khởi tạo hành trình', tiet: 'Trước tiết 1', noi_lam: 'Ở nhà', hinh_thuc: 'Cá nhân', muc_tieu: 'Em xem học liệu và nói điều em đã biết, em đoán, em còn băn khoăn.', thoi_luong: '15–20 phút', thich_ung: false },
  { loai: 'E1', ten: 'Nhận nhiệm vụ kĩ sư', tiet: 'Tiết 1', noi_lam: 'Trên lớp', hinh_thuc: 'Nhóm, có phần cá nhân', muc_tieu: 'Em xác định vấn đề và chuyển yêu cầu thành tiêu chí đo được.', thoi_luong: '15 phút', thich_ung: false },
  { loai: 'E2', ten: 'Khám phá kết cấu', tiet: 'Tiết 1–2', noi_lam: 'Trên lớp', hinh_thuc: 'Nhóm, có phần cá nhân', muc_tieu: 'Em khảo sát kết cấu giấy, đề xuất hai phương án và dự đoán tải.', thoi_luong: '20 phút', thich_ung: false },
  { loai: 'E3', ten: 'Hội đồng thiết kế', tiet: 'Tiết 2', noi_lam: 'Trên lớp', hinh_thuc: 'Nhóm, có phần cá nhân', muc_tieu: 'Em so sánh hai phương án, chọn một và giải thích sự đánh đổi.', thoi_luong: '15 phút', thich_ung: false },
  { loai: 'E4', ten: 'Thử thách chịu lực', tiet: 'Tiết 3', noi_lam: 'Trên lớp', hinh_thuc: 'Nhóm thử, cá nhân phân tích', muc_tieu: 'Em thử tải, ghi số liệu và tìm nguyên nhân hạn chế.', thoi_luong: '25 phút', thich_ung: true },
  { loai: 'E5', ten: 'Phòng cải tiến', tiet: 'Tiết 4', noi_lam: 'Trên lớp', hinh_thuc: 'Nhóm thử, cá nhân phân tích', muc_tieu: 'Em cải tiến, thử lại và so sánh kết quả trước – sau.', thoi_luong: '25 phút', thich_ung: true },
  { loai: 'P1', ten: 'Dấu ấn của em', tiet: 'Tiết 5, tiếp ở nhà', noi_lam: 'Trên lớp và ở nhà', hinh_thuc: 'Cá nhân, không có AI', muc_tieu: 'Em tự giải một tình huống mới và nhìn lại sự tiến bộ của mình.', thoi_luong: '20 phút', thich_ung: false },
]

export const changCua = (loai: LoaiPhieu) => HANH_TRINH.find((c) => c.loai === loai)!
