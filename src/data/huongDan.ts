/** Nội dung hướng dẫn cho "người dùng tờ giấy trắng". Sửa chữ ở đây, mọi nơi tự đổi. */
import type { VaiTro } from '../types'

export interface BuocHuongDan { so: number; tieu_de: string; noi_dung: string }

export const GIOI_THIEU_Y_COT = {
  thich_ung: 'Thích ứng: hệ thống chọn lúc mở gợi ý cho từng em dựa trên khảo sát đầu vào và cách em làm các nhiệm vụ trước. Em tự thử trước, gợi ý chỉ mở sau một khoảng thời gian và là câu hỏi, không phải đáp án.',
  ca_nhan_hoa: 'Cá nhân hóa: cùng 12 nhiệm vụ và cùng mục tiêu, nhưng mỗi em đi một đường khác nhau: lúc nhận gợi ý, thử thách vòng 2 em chọn, và lộ trình thầy cô giao thêm sau bài.',
}

export const HUONG_DAN: Record<'HOC_SINH' | 'GIAO_VIEN', BuocHuongDan[]> = {
  HOC_SINH: [
    { so: 1, tieu_de: 'Làm khảo sát 18 câu', noi_dung: 'Trước nhiệm vụ đầu tiên, em trả lời 18 câu ngắn (khoảng 5 phút) về cảm nhận của em với chủ đề này. Không có đúng sai và không tính điểm. Hệ thống dùng nó để chọn lúc mở gợi ý cho em.' },
    { so: 2, tieu_de: 'Làm lần lượt 12 nhiệm vụ', noi_dung: 'Ở "12 nhiệm vụ", mỗi dòng cho biết làm ở nhà hay trên lớp, mất bao lâu, làm cá nhân hay nhóm. Bài nhóm: em lấy phần chung của nhóm rồi vẫn nộp phần riêng của em.' },
    { so: 3, tieu_de: 'Tự thử trước, rồi mới nhận gợi ý', noi_dung: 'Em điền một phần, sau một lúc nút gợi ý sẽ mở. Gợi ý có nhãn "Từ hệ thống". Nhiệm vụ có gợi ý được ghi là "có gợi ý", nhiệm vụ không dùng là "tự làm". Hai cách đều đáng giá.' },
    { so: 4, tieu_de: 'Nộp bài, cô duyệt ở ba nhiệm vụ', noi_dung: 'NV06, NV10 và NV11A cần cô duyệt. Nếu cô ghi "cần sửa", em đọc nhận xét, sửa rồi nộp lại; bản cũ vẫn được giữ.' },
    { so: 5, tieu_de: 'Xem Tổng quan', noi_dung: 'Ở "Tổng quan", hình mạng nhện cho em thấy mình đã đi tới đâu ở 4 hợp phần, em tự làm bao nhiêu nhiệm vụ, dùng gợi ý bao nhiêu, mức thầy cô đã chấm, chỗ nào cần để ý và việc tiếp theo thầy cô giao.' },
  ],
  GIAO_VIEN: [
    { so: 1, tieu_de: 'Theo dõi tiến độ lớp', noi_dung: 'Ở "Tiến độ lớp", mỗi ô là một nhiệm vụ của một em: đã nộp, chờ duyệt, cần sửa; viền tím là có dùng gợi ý. Bấm vào em để xem radar, bài nộp và gán nhóm.' },
    { so: 2, tieu_de: 'Duyệt bài ở NV06, NV10, NV11A', noi_dung: 'Ở "Duyệt bài", đọc bài rồi chọn Duyệt hoặc Yêu cầu sửa (phải ghi cần sửa gì). Mỗi bài chỉ duyệt một lần; em sửa thì nộp bản mới.' },
    { so: 3, tieu_de: 'Chấm theo chỉ báo', noi_dung: 'Ở "Chấm", chọn em, mở từng chỉ báo, đọc bài nộp của nhiệm vụ tương ứng và số gợi ý em đã mở, rồi chọn mức M1–M4 và ghi căn cứ. Hệ thống tự ghi bối cảnh tự làm hay có hỗ trợ.' },
    { so: 4, tieu_de: 'Giao lộ trình cá nhân', noi_dung: 'Cũng ở "Chấm", bấm "Đề xuất lộ trình" cho từng em, bỏ bớt việc không phù hợp rồi xác nhận. Em chỉ thấy bản thầy cô đã xác nhận, ở trang Tổng quan.' },
  ],
}

export const buocCuaVaiTro = (v: VaiTro) => HUONG_DAN[v === 'HOC_SINH' ? 'HOC_SINH' : 'GIAO_VIEN']
