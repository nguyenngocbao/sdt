/* Khảo sát đầu vào (trước NV01): 18 câu, thang Likert 1–7, lấy từ MSLQ phần động cơ (Pintrich, Smith, Garcia & McKeachie, 1991;
 * ERIC ED338122) — ba thang: Mục tiêu nội tại (4 câu, alpha .74), Giá trị nhiệm vụ (6 câu, alpha .90), Tự hiệu quả khi học và làm bài (8 câu, alpha .93).
 * Số thứ tự câu giữ theo bản gốc (id q1, q16, ...). Không có câu đảo chiều. Điểm thang = trung bình các câu.
 * Bản gốc viết cho sinh viên đại học, "course" được chuyển thành "chủ đề". Lời tiếng Việt do người làm hệ thống dịch, CHƯA thẩm định:
 * trước khi dùng số liệu luận văn cần xin phép/ghi nguồn, thử với một nhóm nhỏ và tính độ tin cậy (Cronbach alpha) trên mẫu lớp 10.
 * Kết quả chỉ dùng để chọn mức hỗ trợ ban đầu (ngưỡng mở gợi ý) và cho giáo viên tham khảo; không dán nhãn học sinh. */

export const KHAO_SAT_PHIEN_BAN = 'mslq-1991-dong-co-vi-v0.1-chua-tham-dinh'
export const THANG_CON = { muc_tieu_noi_tai: 'Muốn hiểu sâu, thích thử thách', gia_tri: 'Thấy chủ đề có giá trị', tu_hieu_qua: 'Tự tin học và làm bài' }
export const KHAO_SAT_CAU = [
  { id: 'q1', thang: 'muc_tieu_noi_tai', nd: 'Ở một chủ đề như thế này, em thích những nội dung thật sự thử thách để em học được điều mới.' },
  { id: 'q16', thang: 'muc_tieu_noi_tai', nd: 'Em thích những nội dung khơi gợi sự tò mò của em, dù chúng khó học.' },
  { id: 'q22', thang: 'muc_tieu_noi_tai', nd: 'Điều làm em hài lòng nhất ở chủ đề này là cố gắng hiểu nội dung thật thấu đáo.' },
  { id: 'q24', thang: 'muc_tieu_noi_tai', nd: 'Khi có cơ hội, em chọn những bài tập mà em học được nhiều từ đó, dù chúng không đảm bảo điểm cao.' },
  { id: 'q4', thang: 'gia_tri', nd: 'Em nghĩ mình sẽ dùng được những gì học ở chủ đề này trong các môn học khác.' },
  { id: 'q10', thang: 'gia_tri', nd: 'Việc học nội dung của chủ đề này là quan trọng với em.' },
  { id: 'q17', thang: 'gia_tri', nd: 'Em rất quan tâm đến lĩnh vực nội dung của chủ đề này.' },
  { id: 'q23', thang: 'gia_tri', nd: 'Em nghĩ nội dung của chủ đề này hữu ích để em học.' },
  { id: 'q26', thang: 'gia_tri', nd: 'Em thích nội dung của chủ đề này.' },
  { id: 'q27', thang: 'gia_tri', nd: 'Hiểu được nội dung của chủ đề này là rất quan trọng với em.' },
  { id: 'q5', thang: 'tu_hieu_qua', nd: 'Em tin mình sẽ đạt kết quả xuất sắc ở chủ đề này.' },
  { id: 'q6', thang: 'tu_hieu_qua', nd: 'Em chắc chắn mình hiểu được phần khó nhất trong tài liệu của chủ đề này.' },
  { id: 'q12', thang: 'tu_hieu_qua', nd: 'Em tự tin mình hiểu được các khái niệm cơ bản được dạy trong chủ đề này.' },
  { id: 'q15', thang: 'tu_hieu_qua', nd: 'Em tự tin mình hiểu được phần phức tạp nhất mà thầy cô trình bày trong chủ đề này.' },
  { id: 'q20', thang: 'tu_hieu_qua', nd: 'Em tự tin mình làm tốt các bài tập và bài kiểm tra của chủ đề này.' },
  { id: 'q21', thang: 'tu_hieu_qua', nd: 'Em kì vọng mình sẽ học tốt chủ đề này.' },
  { id: 'q29', thang: 'tu_hieu_qua', nd: 'Em chắc chắn mình nắm được các kĩ năng được dạy trong chủ đề này.' },
  { id: 'q31', thang: 'tu_hieu_qua', nd: 'Xét độ khó của chủ đề, thầy cô và năng lực của em, em nghĩ mình sẽ học tốt.' },
]
export const THANG_DIEM = { min: 1, max: 7, nhan_min: 'Hoàn toàn không đúng với em', nhan_max: 'Hoàn toàn đúng với em' }
export const NGUON = 'Pintrich, P. R., Smith, D. A. F., Garcia, T., & McKeachie, W. J. (1991). A manual for the use of the Motivated Strategies for Learning Questionnaire (MSLQ). ERIC ED338122.'

export function tinhKhaoSat(traLoi) {
  const tong = {}, dem = {}
  for (const c of KHAO_SAT_CAU) {
    const v = Number(traLoi?.[c.id])
    if (!Number.isInteger(v) || v < THANG_DIEM.min || v > THANG_DIEM.max) return null
    tong[c.thang] = (tong[c.thang] ?? 0) + v; dem[c.thang] = (dem[c.thang] ?? 0) + 1
  }
  return Object.fromEntries(Object.keys(tong).map((k) => [k, Math.round((tong[k] / dem[k]) * 100) / 100]))
}
/** Mức hỗ trợ ban đầu theo thang Tự hiệu quả: thấp → mở gợi ý sớm; cao và có giá trị → mở muộn. Hai ngưỡng là giả thuyết cần chạy thử. */
export function mucTuKhaoSat(diem) {
  if (diem.tu_hieu_qua <= 3.5) return 'NHIEU'
  if (diem.tu_hieu_qua >= 5.5 && diem.gia_tri >= 4) return 'IT'
  return 'VUA'
}

export async function nopKhaoSat(db, user, input) {
  const diem = tinhKhaoSat(input?.tra_loi)
  if (!diem) return { code: 400, data: { message: `Hãy trả lời đủ ${KHAO_SAT_CAU.length} câu, mỗi câu từ ${THANG_DIEM.min} đến ${THANG_DIEM.max}.` } }
  const muc = mucTuKhaoSat(diem)
  const tra = Object.fromEntries(KHAO_SAT_CAU.map((c) => [c.id, Number(input.tra_loi[c.id])]))
  await db.query('INSERT INTO khao_sat_dau_vao (ma_hs, phien_ban, tra_loi, diem, muc_ho_tro_ban_dau) VALUES ($1,$2,$3,$4,$5)', [user.hoc_sinh_id, KHAO_SAT_PHIEN_BAN, tra, diem, muc])
  return { code: 201, data: { diem, muc_ho_tro_ban_dau: muc } }
}
