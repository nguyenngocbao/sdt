/* G14 — Chặng nào đang mở cho học sinh nào. Máy chủ chặn nhiệm vụ của chặng chưa mở (không chỉ ẩn trên giao diện).
 * Chặng 1 luôn mở. Chặng k (2–4) mở cho một em khi (a) giáo viên đã chốt em đó ở chốt của chặng k-1,
 * hoặc (b) giáo viên bấm "Mở chặng k cho cả lớp". Lớp đối chứng chỉ có đường (b). */
import { CHANG } from './luat-chot.mjs'

export const changCuaNv = (ma) => CHANG.find((c) => c.nv.includes(ma))?.so ?? null

/** { 1: true, 2: bool, 3: bool, 4: bool, nguon: { 2: 'LOP'|'CHOT'|null, … } } */
export async function changMoCuaEm(db, maHs) {
  const { rows: [h] } = await db.query('SELECT h.lop_id, l.che_do FROM hoc_sinh h LEFT JOIN lop_hoc l ON l.id = h.lop_id WHERE h.ma = $1', [maHs])
  const { rows: lop } = h?.lop_id ? await db.query('SELECT chang FROM mo_chang WHERE lop_id = $1', [h.lop_id]) : { rows: [] }
  const { rows: qd } = await db.query('SELECT DISTINCT chot FROM quyet_dinh_nhanh WHERE ma_hs = $1', [maHs])
  const daChot = new Set(qd.map((r) => r.chot)), cheDoLop = new Set(lop.map((r) => r.chang))
  const mo = { 1: true }, nguon = { 1: 'MAC_DINH' }
  for (const c of CHANG.slice(1)) {
    const truoc = CHANG[c.so - 2]
    const tuLop = cheDoLop.has(c.so), tuChot = h?.che_do !== 'DOI_CHUNG' && daChot.has(truoc.chot)
    mo[c.so] = tuLop || tuChot
    nguon[c.so] = tuLop ? 'LOP' : tuChot ? 'CHOT' : null
  }
  return { mo, nguon }
}

/** G17 — Nhiệm vụ giáo viên đang mở cho lớp (mo_bai, dòng mới nhất của mỗi nhiệm vụ quyết định). */
export async function baiMoCuaLop(db, lopId) {
  if (!lopId) return new Map()
  const { rows } = await db.query('SELECT DISTINCT ON (ma_nv) ma_nv, mo, gv, thoi_diem FROM mo_bai WHERE lop_id = $1 ORDER BY ma_nv, id DESC', [lopId])
  return new Map(rows.map((r) => [r.ma_nv, r]))
}

export async function changBiKhoa(db, maHs, ma) {
  const so = changCuaNv(ma)
  if (!so || so === 1) return null
  if ((await changMoCuaEm(db, maHs)).mo[so]) return null
  const truoc = CHANG[so - 2]
  return { code: 423, data: { message: `Chặng ${so} mở khi thầy cô xem xong chặng ${so - 1}.`, ma: 'CHUA_MO_CHANG', chang: so, can_chot: truoc.chot } }
}
