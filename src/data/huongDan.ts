/** Nội dung hướng dẫn cho "người dùng tờ giấy trắng". Sửa chữ ở đây, mọi nơi tự đổi. */
import type { VaiTro } from '../types'

export interface BuocHuongDan { so: number; tieu_de: string; noi_dung: string }

export const GIOI_THIEU_Y_COT = {
  thich_ung: 'Thích ứng: ở hai chặng Thử thách chịu lực và Phòng cải tiến, hệ thống đọc số liệu và lời em viết rồi đặt cho em một câu hỏi đúng chỗ em đang vướng. Các chặng còn lại, hệ thống chỉ thu bài của em.',
  ca_nhan_hoa: 'Cá nhân hóa: sau bài, thầy cô chọn cho mỗi em vài việc tiếp theo dựa trên mức thầy cô đã chấm bài của chính em. Hai em khác nhau có thể có lộ trình khác nhau.',
}

export const HUONG_DAN: Record<'HOC_SINH' | 'GIAO_VIEN', BuocHuongDan[]> = {
  HOC_SINH: [
    { so: 1, tieu_de: 'Làm phiếu theo từng chặng', noi_dung: 'Mở "Hôm nay" để thấy việc tiếp theo. Mỗi chặng có một phiếu. Em ghi số liệu và suy nghĩ thật của em; không có đáp án để chép.' },
    { so: 2, tieu_de: 'Đọc gợi ý và xem nó từ đâu', noi_dung: 'Khi có gợi ý, em thấy nhãn nguồn: Hệ thống (tính từ số liệu em nhập), AI (do mô hình AI đề xuất, thầy cô đã đọc) hoặc Thầy cô. Bấm "Vì sao em thấy điều này?" để xem hệ thống dựa vào đâu.' },
    { so: 3, tieu_de: 'Em quyết định: dùng, điều chỉnh hay không dùng', noi_dung: 'Gợi ý là để em cân nhắc, không bắt buộc. Em chọn Dùng, Điều chỉnh hoặc Không dùng, và nói vì sao. Chọn "Không dùng" cũng là một quyết định tốt nếu em có lí do.' },
    { so: 4, tieu_de: 'Làm lại bản mới', noi_dung: 'Em có thể nộp lại một phiếu. Bản cũ vẫn được giữ để em và thầy cô thấy em đã tiến bộ thế nào.' },
    { so: 5, tieu_de: 'Xem hồ sơ và việc tiếp theo', noi_dung: 'Ở "Hồ sơ của em", em thấy mức từng chỉ báo, bài nào em tự làm, bài nào có hỗ trợ, và các việc thầy cô giao thêm. Cả hai loại bài đều có giá trị, chỉ khác bối cảnh.' },
  ],
  GIAO_VIEN: [
    { so: 1, tieu_de: 'Quan sát lớp', noi_dung: 'Ở "Lớp tôi", chọn chặng, bấm vào em, ghi nhanh hành vi quan sát và em tự làm hay có hỗ trợ. Mất mạng vẫn ghi được, sẽ tự gửi khi có mạng.' },
    { so: 2, tieu_de: 'Duyệt gợi ý trước khi tới em', noi_dung: 'Ở "Duyệt gợi ý", mỗi gợi ý cho em thấy hệ thống dựa vào số liệu nào. Thầy cô gửi, sửa, giữ lại hoặc bỏ. Gợi ý do AI đề xuất có nhãn riêng và luôn cần thầy cô đọc trước.' },
    { so: 3, tieu_de: 'Trả lời khi em hỏi', noi_dung: 'Tab "Trao đổi với học sinh" cho thấy em nào chưa hiểu gợi ý. Thầy cô trả lời; em làm lại phiếu thì vòng trao đổi đóng.' },
    { so: 4, tieu_de: 'Chấm theo chỉ báo', noi_dung: 'Ở "Chấm", mở từng chỉ báo, đọc bài của em, gợi ý em đã nhận và cách em quyết định, rồi chọn mức và ghi căn cứ. Hệ thống tự ghi bối cảnh tự làm hay có hỗ trợ.' },
    { so: 5, tieu_de: 'Giao lộ trình cá nhân', noi_dung: 'Cũng ở "Chấm", bấm "Đề xuất lộ trình" cho từng em, bỏ bớt việc không phù hợp rồi xác nhận. Em chỉ thấy bản thầy cô đã xác nhận.' },
  ],
}

export const buocCuaVaiTro = (v: VaiTro) => HUONG_DAN[v === 'HOC_SINH' ? 'HOC_SINH' : 'GIAO_VIEN']
