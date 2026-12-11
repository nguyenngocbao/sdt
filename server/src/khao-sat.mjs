/* Khảo sát đầu vào (trước NV01): 5 câu, mỗi câu 4 đáp án viết riêng theo nội dung (G24). Hai thang con dùng cho luật mức hỗ trợ ban đầu:
 * Tự hiệu quả (3 câu: q12, q20, q21) và Giá trị nhiệm vụ (2 câu: q10, q23). Mã câu giữ theo mã câu gốc của MSLQ (Pintrich và cs., 1991, ERIC ED338122)
 * để truy vết ý đo, NHƯNG lời câu hỏi và đáp án là do người làm hệ thống tự biên soạn, KHÔNG còn là thang Likert gốc: không so được với MSLQ,
 * chưa có độ tin cậy (Cronbach alpha) và chưa thẩm định. Mỗi đáp án mang một điểm ngầm 1/3/5/7 (em không thấy) nên trung bình thang con vẫn nằm trong 1–7
 * và hai ngưỡng ở mucTuKhaoSat dùng tiếp được. Trước khi dùng số liệu luận văn: giáo viên hướng dẫn đọc, sửa lời và đáp án, thử với một nhóm nhỏ.
 * Kết quả chỉ dùng để chọn mức hỗ trợ ban đầu (ngưỡng mở gợi ý) và cho giáo viên tham khảo; không dán nhãn học sinh. */

export const KHAO_SAT_PHIEN_BAN = 'tu-bien-soan-v0.3-chua-tham-dinh'
export const THANG_CON = { gia_tri: 'Thấy chủ đề có giá trị', tu_hieu_qua: 'Tự tin học và làm bài' }
/** Điểm ngầm của 4 đáp án theo thứ tự hiện cho em (thấp → cao). */
export const DIEM_DAP_AN = [1, 3, 5, 7]
export const KHAO_SAT_CAU = [
  { id: 'q12', thang: 'tu_hieu_qua', nd: 'Sắp tới em sẽ học vì sao cầu giấy gấp nếp chịu tải tốt hơn giấy phẳng. Em thấy mình sẽ hiểu bài đó thế nào?',
    dap_an: ['Chắc mình sẽ không hiểu', 'Hiểu một phần, cần người giảng lại', 'Hiểu nếu mình tự đọc kỹ', 'Hiểu ngay khi thầy cô giảng'] },
  { id: 'q20', thang: 'tu_hieu_qua', nd: 'Cuối chủ đề có bài kiểm tra. Em đoán mình sẽ làm được bao nhiêu?',
    dap_an: ['Rất ít câu', 'Khoảng một nửa', 'Phần lớn các câu', 'Gần như tất cả'] },
  { id: 'q21', thang: 'tu_hieu_qua', nd: 'Học xong chủ đề này, kết quả của em sẽ thế nào so với các chủ đề khác?',
    dap_an: ['Thấp hơn các chủ đề khác', 'Như mọi khi', 'Khá hơn mọi khi', 'Là một trong những chủ đề em học tốt nhất'] },
  { id: 'q10', thang: 'gia_tri', nd: 'Học về cầu giấy chịu lực, em thấy nó quan trọng với em đến đâu?',
    dap_an: ['Không quan trọng với em', 'Hơi quan trọng', 'Khá quan trọng', 'Rất quan trọng với em'] },
  { id: 'q23', thang: 'gia_tri', nd: 'Em nghĩ những gì học ở đây sẽ dùng được ở đâu?',
    dap_an: ['Chưa thấy dùng ở đâu', 'Chỉ trong chủ đề này', 'Ở vài môn học khác', 'Cả ngoài đời sống'] },
]
/** Bản trả cho học sinh: chỉ lời câu hỏi và đáp án, không có điểm ngầm (không có trong dữ liệu nên không lộ). */
export const KHAO_SAT_CHO_EM = KHAO_SAT_CAU.map(({ id, thang, nd, dap_an }) => ({ id, thang, nd, dap_an }))
export const NGUON = 'Câu hỏi tự biên soạn, truy vết ý đo theo Pintrich, P. R., Smith, D. A. F., Garcia, T., & McKeachie, W. J. (1991). A manual for the use of the Motivated Strategies for Learning Questionnaire (MSLQ). ERIC ED338122.'

/** tra_loi: { mã câu: chỉ số đáp án 0–3 }. Thiếu câu hoặc chỉ số lạ → null. Điểm thang = trung bình điểm ngầm các câu của thang. */
export function tinhKhaoSat(traLoi) {
  const tong = {}, dem = {}
  for (const c of KHAO_SAT_CAU) {
    const i = traLoi?.[c.id]
    if (!Number.isInteger(i) || i < 0 || i >= c.dap_an.length) return null
    tong[c.thang] = (tong[c.thang] ?? 0) + DIEM_DAP_AN[i]; dem[c.thang] = (dem[c.thang] ?? 0) + 1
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
  if (!diem) return { code: 400, data: { message: `Hãy trả lời đủ ${KHAO_SAT_CAU.length} câu, mỗi câu chọn một đáp án.` } }
  const muc = mucTuKhaoSat(diem)
  const tra = Object.fromEntries(KHAO_SAT_CAU.map((c) => [c.id, input.tra_loi[c.id]]))
  await db.query('INSERT INTO khao_sat_dau_vao (ma_hs, phien_ban, tra_loi, diem, muc_ho_tro_ban_dau) VALUES ($1,$2,$3,$4,$5)', [user.hoc_sinh_id, KHAO_SAT_PHIEN_BAN, tra, diem, muc])
  return { code: 201, data: { diem, muc_ho_tro_ban_dau: muc } }
}
