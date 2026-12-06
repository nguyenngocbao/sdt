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
    { so: 2, tieu_de: 'Làm bài cô đã mở', noi_dung: 'Ở "Bài học", em thấy các bài cô đã mở cho lớp; bài mới sẽ hiện khi cô mở ở tiết học. Mỗi dòng cho biết làm ở nhà hay trên lớp, mất bao lâu. Mỗi bài đi từng màn, hệ thống tự lưu nháp; câu trả lời đầu ở vài màn được giữ lại để em so sánh. Bài đã nộp nằm ở mục "Đã làm".' },
    { so: 3, tieu_de: 'Tự thử trước, rồi mới nhận gợi ý', noi_dung: 'Em điền một phần, sau một lúc nút gợi ý sẽ mở. Gợi ý được soạn sẵn và có nhãn "Gợi ý hệ thống". Nhiệm vụ có gợi ý được ghi là "có gợi ý", nhiệm vụ không dùng là "tự làm". Hai cách đều đáng giá.' },
    { so: 4, tieu_de: 'Nộp bài, cô duyệt ở bốn nhiệm vụ', noi_dung: 'NV06, NV07, NV10 và NV11A cần cô duyệt; bài sau chỉ hiện khi cô đã duyệt. Nếu cô ghi "cần sửa", em đọc nhận xét, sửa rồi nộp lại; bản cũ vẫn được giữ.' },
    { so: 5, tieu_de: 'Xem "Em đang ở đâu"', noi_dung: 'Ở "Em đang ở đâu", hình mạng nhện cho em thấy mình đã đi tới đâu ở 4 hợp phần, em tự làm bao nhiêu nhiệm vụ, bao nhiêu phần trăm có gợi ý hệ thống, mức thầy cô đã chấm, chỗ nào cần để ý và việc tiếp theo thầy cô giao.' },
  ],
  GIAO_VIEN: [
    { so: 1, tieu_de: 'Bắt đầu từ "Hôm nay"', noi_dung: 'Menu chia hai nhóm: nhóm trên là việc của lớp đang chọn (đổi lớp ở ô "Lớp" trên đầu trang), nhóm dưới là "Lớp của tôi" và "Hướng dẫn". "Hôm nay" gom việc cần làm: bài chờ duyệt, chỉ báo chờ chấm, chốt đã tới lúc và bài tiếp theo nên mở; bấm vào ô nào thì tới đúng chỗ xử lý. Số trên menu là số việc còn lại.' },
    { so: 2, tieu_de: 'Mở bài, chốt và mở chặng ở "Lộ trình bài"', noi_dung: 'Học sinh chỉ thấy bài cô đã mở. "Lộ trình bài" xếp 13 bài theo 4 chặng: bấm "Mở bài tiếp theo" khi tới tiết học (hoặc mở trước bài làm ở nhà). Sau nhiệm vụ cuối mỗi chặng là mốc chốt: bấm "Mở bảng chốt" để chọn nhánh cho từng em; chốt em nào thì chặng sau mở cho em đó, hoặc bấm "Mở chặng … cho cả lớp". Ở NV03, bấm "Công bố" để chiếu hai dự đoán và công bố phần chốt kiến thức.' },
    { so: 3, tieu_de: 'Duyệt bài và chấm ở "Cần xử lý"', noi_dung: 'Tab "Duyệt bài": NV06, NV07, NV10, NV11A cần cô duyệt; đọc bài rồi chọn Duyệt hoặc Yêu cầu sửa (phải ghi cần sửa gì). Tab "Chờ chấm": các chỉ báo em đã nộp bài mà cô chưa chấm; bấm vào chỉ báo để mở đúng bài của em, chọn mức M1–M4 và ghi căn cứ. Hệ thống tự ghi bối cảnh tự làm hay có hỗ trợ.' },
    { so: 4, tieu_de: 'Xem từng em ở "Học sinh"', noi_dung: 'Bảng cho thấy cả lớp theo nhiệm vụ: đã nộp, chờ duyệt, cần sửa; viền tím là có dùng gợi ý; cột "Cần xử lý" đếm việc của em. Bấm vào em để mở hồ sơ: Tổng quan (radar, điểm theo chặng), Bài nộp, Chấm chỉ báo và Lộ trình cá nhân (đề xuất, bỏ bớt rồi xác nhận). Dùng "Em trước / Em sau" để chấm lần lượt.' },
    { so: 5, tieu_de: 'Lớp và tài khoản học sinh', noi_dung: '"Lớp của tôi" liệt kê các lớp cô phụ trách và để tạo lớp mới. "Cài đặt lớp" của lớp đang chọn: sửa tên, chế độ thực nghiệm/đối chứng, thêm học sinh, cấp lại mật khẩu, khoá tài khoản và xuất dữ liệu nghiên cứu.' },
  ],
}

export const buocCuaVaiTro = (v: VaiTro) => HUONG_DAN[v === 'HOC_SINH' ? 'HOC_SINH' : 'GIAO_VIEN']
