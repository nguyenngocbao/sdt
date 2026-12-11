/** Nội dung hướng dẫn cho "người dùng tờ giấy trắng". Sửa chữ ở đây, mọi nơi tự đổi. */
import type { VaiTro } from '../types'

export interface BuocHuongDan { so: number; tieu_de: string; noi_dung: string }

export const GIOI_THIEU_Y_COT = {
  thich_ung: 'Thích ứng: hệ thống chọn lúc mở gợi ý cho từng em dựa trên khảo sát đầu vào và cách em làm các nhiệm vụ trước. Em tự thử trước, gợi ý chỉ mở sau một khoảng thời gian và là câu hỏi, không phải đáp án.',
  ca_nhan_hoa: 'Cá nhân hóa: cùng 12 nhiệm vụ và cùng mục tiêu, nhưng mỗi em đi một đường khác nhau: lúc nhận gợi ý, thử thách vòng 2 em chọn, và lộ trình thầy cô giao thêm sau bài.',
}

export const HUONG_DAN: Record<'HOC_SINH' | 'GIAO_VIEN', BuocHuongDan[]> = {
  HOC_SINH: [
    { so: 1, tieu_de: 'Thử thách: cầu giấy chịu lực', noi_dung: 'Em sẽ thiết kế và làm một cây cầu bằng giấy qua nhiều bài nhỏ. Thầy cô mở từng bài ở mỗi tiết học, em làm bài nào đã được mở.' },
    { so: 2, tieu_de: 'Tự làm trước, bí thì xin gợi ý', noi_dung: 'Em cứ thử bằng suy nghĩ của mình. Khi bí, em có thể xin một câu gợi ý: đó là câu hỏi giúp em nghĩ tiếp, không phải đáp án. Xin gợi ý không bị trừ điểm.' },
    { so: 3, tieu_de: 'Trước bài đầu: 5 câu ngắn', noi_dung: 'Em cho biết cảm nhận của mình về chủ đề, chỉ vài phút. Không có đúng sai và không tính điểm.' },
  ],
  GIAO_VIEN: [
    { so: 1, tieu_de: 'Trang chủ: các lớp và việc cần làm', noi_dung: 'Vào hệ thống, bạn thấy các lớp mình quản lý (đang học tới bài nào, còn mấy việc) và danh sách việc cần làm của mọi lớp, việc gấp nhất lên trước. Bấm vào một việc là tới đúng lớp, đúng bài. Bấm "Vào lớp" để làm việc với một lớp.' },
    { so: 2, tieu_de: 'Trong lớp: Tổng quan', noi_dung: 'Mỗi lớp có menu riêng: Tổng quan, Bài học, Học sinh, Cài đặt lớp. Tổng quan cho biết lớp đang ở phần nào trong 4 phần của bài, việc tiếp theo nên làm (một nút), số bài chờ duyệt, chờ chấm.' },
    { so: 3, tieu_de: 'Bài học: mở bài, duyệt, chấm', noi_dung: 'Cột trái là các bài theo 4 phần. Học sinh chỉ thấy bài đã mở: chọn bài rồi bấm "Mở bài cho lớp". Bên phải là danh sách em của bài đó; em cần xử lý lên đầu. Bấm "Duyệt" hoặc "Chấm": đọc bài của em, chọn mức và ghi vì sao, rồi "Lưu và sang em tiếp". Ở bài 03 có nút công bố phần chốt kiến thức cho lớp.' },
    { so: 4, tieu_de: 'Kết quả từng phần', noi_dung: 'Sau bài cuối mỗi phần là dòng "Kết quả Phần k". Hệ thống tính điểm phần và gợi ý hướng đi cho từng em (Củng cố, Chuẩn, Mở rộng); giáo viên xem, đổi nếu cần (ghi lí do) rồi xác nhận. Em được xác nhận thì vào được phần sau. Học sinh chỉ thấy điểm.' },
    { so: 5, tieu_de: 'Học sinh và Cài đặt lớp', noi_dung: 'Học sinh: bảng cả lớp với số bài đã làm và điểm từng phần; bấm một em để xem bài đã làm và giao bài luyện thêm. Cài đặt lớp: thêm học sinh, cấp lại mật khẩu, khoá tài khoản; chế độ lớp và dữ liệu nghiên cứu nằm ở mục Nâng cao.' },
  ],
}

export const buocCuaVaiTro = (v: VaiTro) => HUONG_DAN[v === 'HOC_SINH' ? 'HOC_SINH' : 'GIAO_VIEN']
