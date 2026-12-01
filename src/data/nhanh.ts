/** Giải thích nhánh thích ứng cho học sinh bằng lời dễ hiểu. Khớp luật trong server/src/re-nhanh.mjs. */
export interface ThongTinNhanh {
  /** Tên ngắn của khó khăn hệ thống nhận ra. */
  ten: string
  /** Vì sao em nhận gợi ý này (một câu, không quy kết). */
  vi_sao: string
  /** Em làm gì thì gợi ý này được coi là đã xong. */
  xong_khi: string
  /** Chỉ báo năng lực liên quan (mã trong rubric). */
  chi_bao: string[]
}

export const NHANH: Record<string, ThongTinNhanh> = {
  'N4.1': { ten: 'Điều kiện thử giữa các lần chưa giống nhau', vi_sao: 'Các lần thử của em khác nhau về vị trí đặt tải hoặc thời gian giữ, nên khó so sánh với nhau.', xong_khi: 'Em nộp lại phiếu E4 và nói rõ điều kiện thử, hoặc giải thích vì sao các lần khác nhau.', chi_bao: ['D1.2'] },
  'N4.2': { ten: 'Tải thực tế khác nhiều so với dự đoán', vi_sao: 'Tải lớn nhất em đo được lệch hơn 20% so với con số em dự đoán ở E2.', xong_khi: 'Em nộp lại phiếu E4 và giải thích vì sao thực tế khác dự đoán.', chi_bao: ['D2.3'] },
  'N4.3': { ten: 'Chỗ hỏng khác với dự đoán', vi_sao: 'Chỗ hoặc kiểu hỏng khi thử khác với điều em dự đoán ở E2.', xong_khi: 'Em nộp lại phiếu E4 và nói điều gì trong dự đoán cần xem lại.', chi_bao: ['D2.3'] },
  'N4.4': { ten: 'Chưa nêu nguyên nhân hạn chế', vi_sao: 'Phần nguyên nhân hạn chế chịu tải của em còn trống.', xong_khi: 'Em nộp lại phiếu E4 với phần nguyên nhân đã viết.', chi_bao: ['D2.3'] },
  'N4.5': { ten: 'Nguyên nhân chưa gắn với minh chứng', vi_sao: 'Em đã nêu nguyên nhân nhưng chưa chỉ ra lần thử nào cho thấy điều đó.', xong_khi: 'Em nộp lại phiếu E4 và chỉ rõ lần thử làm bằng chứng.', chi_bao: ['D2.3'] },
  'N5.1': { ten: 'Cải tiến chưa nhắm đúng chỗ hạn chế', vi_sao: 'Điều em định cải tiến ở E5 chưa khớp với chỗ hoặc kiểu hỏng em ghi ở E4.', xong_khi: 'Em nộp lại phiếu E5 và nói cải tiến này giải quyết chỗ hỏng nào.', chi_bao: ['D3.2'] },
  'N5.2': { ten: 'Lời giải thích cải tiến cần thêm căn cứ', vi_sao: 'Phần giải thích vì sao thay đổi của em chưa nêu rõ căn cứ.', xong_khi: 'Em nộp lại phiếu E5 với lời giải thích có căn cứ.', chi_bao: ['D3.2'] },
  'N5.3': { ten: 'Kết quả sau cải tiến thấp hơn trước', vi_sao: 'Tải lớn nhất ở lần thử sau thấp hơn lần thử trước.', xong_khi: 'Em nộp lại phiếu E5 và giải thích vì sao kết quả không tăng.', chi_bao: ['D3.4'] },
  'N5.4': { ten: 'Hai lần thử trước và sau chưa cùng điều kiện', vi_sao: 'Vị trí đặt tải hoặc thời gian giữ ở hai lần thử trước và sau khác nhau, nên chưa so sánh công bằng được.', xong_khi: 'Em nộp lại phiếu E5 và nói rõ điều kiện hai lần thử.', chi_bao: ['D3.4'] },
}

export const thongTinNhanh = (ma: string): ThongTinNhanh | null => NHANH[ma] ?? null
