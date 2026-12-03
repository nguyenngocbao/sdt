/* G10 — khảo sát đầu vào (trước NV01), 9 câu, 3 thang con, thang Likert 1–7.
 * Xây từ hai bộ công bố: IMI (Intrinsic Motivation Inventory, Deci & Ryan — thang con hứng thú, năng lực cảm nhận, giá trị)
 * và MSLQ (Pintrich và cộng sự, 1991 — thang động cơ/tự hiệu quả). Lời văn là chuyển ngữ theo khái niệm, KHÔNG phải bản chuẩn hoá.
 * TRẠNG THÁI: chưa thẩm định tiếng Việt. Trước khi dùng cho số liệu luận văn cần xin phép tác giả, thử với một nhóm nhỏ, tính độ tin cậy (Cronbach alpha).
 * Kết quả chỉ dùng để chọn mức hỗ trợ ban đầu (ngưỡng gợi ý) và cho giáo viên tham khảo; không dán nhãn học sinh. */

export const KHAO_SAT_PHIEN_BAN = 'ks-imi-mslq-v0.1-chua-tham-dinh'
export const THANG_CON = { hung_thu: 'Hứng thú', tu_tin: 'Tự tin với việc thiết kế', gia_tri: 'Thấy có ích' }
export const KHAO_SAT_CAU = [
  { id: 'h1', thang: 'hung_thu', nd: 'Em thấy việc tự thiết kế và làm một sản phẩm kĩ thuật khá thú vị.' },
  { id: 'h2', thang: 'hung_thu', nd: 'Em sẵn lòng dành thêm thời gian cho những bài tập thiết kế như vậy.' },
  { id: 'h3', thang: 'hung_thu', nd: 'Làm các thử thách kĩ thuật khiến em không thấy chán.' },
  { id: 't1', thang: 'tu_tin', nd: 'Em tin mình có thể làm tốt phần phân tích và thiết kế ở môn Công nghệ.' },
  { id: 't2', thang: 'tu_tin', nd: 'Em tin mình hiểu được những nội dung khó nhất của chủ đề này.' },
  { id: 't3', thang: 'tu_tin', nd: 'Khi gặp trục trặc lúc làm sản phẩm, em thường tự tìm được cách xử lí.' },
  { id: 'g1', thang: 'gia_tri', nd: 'Em nghĩ những gì học trong chủ đề này sẽ hữu ích với em.' },
  { id: 'g2', thang: 'gia_tri', nd: 'Học cách thiết kế và thử nghiệm giúp em hiểu những thứ xung quanh tốt hơn.' },
  { id: 'g3', thang: 'gia_tri', nd: 'Em thấy chủ đề này đáng để cố gắng.' },
]
export const THANG_DIEM = { min: 1, max: 7, nhan_min: 'Hoàn toàn không đúng', nhan_max: 'Hoàn toàn đúng' }

export function tinhKhaoSat(traLoi) {
  const diem = {}, dem = {}
  for (const c of KHAO_SAT_CAU) {
    const v = Number(traLoi?.[c.id])
    if (!Number.isInteger(v) || v < THANG_DIEM.min || v > THANG_DIEM.max) return null
    diem[c.thang] = (diem[c.thang] ?? 0) + v; dem[c.thang] = (dem[c.thang] ?? 0) + 1
  }
  for (const k of Object.keys(diem)) diem[k] = Math.round((diem[k] / dem[k]) * 100) / 100
  return diem
}
/** Mức hỗ trợ ban đầu: tự tin thấp → nhiều (mở gợi ý sớm hơn); tự tin cao → ít. Ngưỡng là giả thuyết cần chạy thử. */
export function mucTuKhaoSat(diem) {
  if (diem.tu_tin <= 3.5) return 'NHIEU'
  if (diem.tu_tin >= 5.5 && diem.hung_thu >= 4) return 'IT'
  return 'VUA'
}

export async function nopKhaoSat(db, user, input) {
  const diem = tinhKhaoSat(input?.tra_loi)
  if (!diem) return { code: 400, data: { message: 'Hãy trả lời đủ 9 câu, mỗi câu từ 1 đến 7.' } }
  const muc = mucTuKhaoSat(diem)
  const tra = Object.fromEntries(KHAO_SAT_CAU.map((c) => [c.id, Number(input.tra_loi[c.id])]))
  await db.query('INSERT INTO khao_sat_dau_vao (ma_hs, phien_ban, tra_loi, diem, muc_ho_tro_ban_dau) VALUES ($1,$2,$3,$4,$5)', [user.hoc_sinh_id, KHAO_SAT_PHIEN_BAN, tra, diem, muc])
  return { code: 201, data: { diem, muc_ho_tro_ban_dau: muc } }
}
