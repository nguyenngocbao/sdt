/* G4 — báo cáo "tự làm" và "có hỗ trợ".
 * Đơn vị đếm là PHIẾU (bản nộp mới nhất của mỗi loại, trên tổng 7 loại), không phải phần trăm công việc.
 * Một phiếu là "tự làm" nếu trước khi nộp bản đó, em chưa nhận gợi ý nào cho cùng loại phiếu; ngược lại là "có hỗ trợ".
 * Nguồn hỗ trợ (luật, AI, thầy cô sửa) có thể chồng lên nhau trên cùng một phiếu nên KHÔNG cộng thành 100%.
 * Hệ thống cố ý không có con số kiểu "AI làm x%": dữ liệu không cho phép nói điều đó. */
import { boiCanhCuaPhieu } from './danh-gia.mjs'

export const LOAI_PHIEU = ['P0', 'E1', 'E2', 'E3', 'E4', 'E5', 'P1']

export async function baoCaoMotEm(db, maHs) {
  const { rows } = await db.query(
    `SELECT DISTINCT ON (loai) id, ma_hs, loai, thoi_diem FROM phieu WHERE ma_hs = $1 ORDER BY loai, id DESC`, [maHs])
  const theoLoai = new Map(rows.map((p) => [p.loai, p]))
  const phieu = []
  for (const loai of LOAI_PHIEU) {
    const p = theoLoai.get(loai)
    phieu.push({ loai, da_nop: !!p, boi_canh: p ? await boiCanhCuaPhieu(db, p) : null })
  }
  const nop = phieu.filter((p) => p.da_nop)
  const tuLam = nop.filter((p) => p.boi_canh === 'DOC_LAP').length
  const coMot = (b) => nop.filter((p) => p.boi_canh === b || p.boi_canh === 'CO_HO_TRO_NHIEU').length
  return {
    tong: LOAI_PHIEU.length, da_nop: nop.length, tu_lam: tuLam, co_ho_tro: nop.length - tuLam,
    // đếm theo nguồn: một phiếu nhiều nguồn được tính ở mỗi nguồn
    theo_nguon: { luat: coMot('CO_HO_TRO_LUAT'), ai: coMot('CO_HO_TRO_AI'), gv: coMot('CO_HO_TRO_GV') },
    phieu,
  }
}

export async function baoCaoLop(pool, user) {
  const lop = user.vai_tro === 'QUAN_TRI' ? null : user.lop_id
  const { rows: hs } = await pool.query('SELECT ma, ho_ten FROM hoc_sinh WHERE ($1::text IS NULL OR lop_id = $1) ORDER BY ma', [lop])
  const em = []
  for (const h of hs) em.push({ ma: h.ma, ho_ten: h.ho_ten, ...(await baoCaoMotEm(pool, h.ma)) })
  const cong = (k) => em.reduce((t, e) => t + e[k], 0)
  return { hoc_sinh: em, tong_lop: { so_em: em.length, phieu_da_nop: cong('da_nop'), tu_lam: cong('tu_lam'), co_ho_tro: cong('co_ho_tro') } }
}
