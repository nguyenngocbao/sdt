/* G8 — xuất CSV cho nghiên cứu. Chỉ mã nghiên cứu của học sinh; không có họ tên, email. UTF-8 có BOM để Excel đọc đúng tiếng Việt.
 * Ô bắt đầu bằng = + - @ được thêm dấu ' phía trước để Excel không chạy thành công thức. */
import { GOI_Y_HIEU_LUC } from './duyet-goi-y.mjs'
import { baoCaoMotEm } from './bao-cao.mjs'
import { coQuyenLop } from './lop.mjs'

const o = (v) => {
  if (v === null || v === undefined) return ''
  let s = v instanceof Date ? v.toISOString() : typeof v === 'object' ? JSON.stringify(v) : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const csv = (cot, dong) => '﻿' + [cot, ...dong].map((r) => r.map(o).join(',')).join('\r\n') + '\r\n'

export const BANG_XUAT = {
  'phieu': { tep: 'phieu', cot: ['ma_hs', 'che_do_lop', 'phieu_id', 'loai', 'chang', 'thay_the_cho', 'nhap_ho', 'thoi_diem', 'noi_dung_json'],
    sql: `SELECT p.ma_hs, l.che_do, p.id, p.loai, p.chang, p.thay_the_cho, p.nhap_ho, p.thoi_diem, p.noi_dung FROM phieu p JOIN hoc_sinh h ON h.ma = p.ma_hs JOIN lop_hoc l ON l.id = h.lop_id WHERE h.lop_id = $1 ORDER BY p.id` },
  'lan-thu': { tep: 'lan-thu', cot: ['ma_hs', 'phieu_id', 'loai', 'lan', 'tai_g', 'giu_giay', 'vi_tri', 'bien_dang', 'dang_hong'],
    sql: `SELECT p.ma_hs, p.id, p.loai, t.lan, t.tai_g, t.giu_giay, t.vi_tri, t.bien_dang, t.dang_hong FROM lan_thu t JOIN phieu p ON p.id = t.phieu_id JOIN hoc_sinh h ON h.ma = p.ma_hs WHERE h.lop_id = $1 ORDER BY p.id, t.lan` },
  'goi-y': { tep: 'goi-y-va-quyet-dinh', cot: ['ma_hs', 'goi_y_id', 'phieu_id', 'nhanh', 'nguon', 'trang_thai_hieu_luc', 'do_chac_chan', 'bi_loc', 'thoi_diem_gui', 'quyet_dinh_cua_em', 'ly_do_nhanh', 'ly_do_cua_em', 'so_lan_doi_y'],
    sql: `SELECT x.ma_hs, x.id, x.phieu_id, x.nhanh, x.nguon, x.tt_hieu_luc, x.do_chac_chan, x.bi_loc, x.thoi_diem_quyet, q.lua_chon, q.ly_do_nhanh, q.ly_do,
            (SELECT count(*) - 1 FROM quyet_dinh_goi_y z WHERE z.goi_y_id = x.id) AS so_lan_doi
          FROM (${GOI_Y_HIEU_LUC}) x
          LEFT JOIN LATERAL (SELECT * FROM quyet_dinh_goi_y WHERE goi_y_id = x.id ORDER BY id DESC LIMIT 1) q ON true
          WHERE x.lop_id = $1 ORDER BY x.id` },
  'danh-gia': { tep: 'danh-gia', cot: ['ma_hs', 'phieu_id', 'loai_phieu', 'chi_bao', 'muc', 'boi_canh', 'rubric_ban', 'thay_the_cho', 'thoi_diem'],
    sql: `SELECT p.ma_hs, d.phieu_id, p.loai, d.chi_bao, d.muc, d.boi_canh, d.rubric_ban, d.thay_the_cho, d.thoi_diem FROM danh_gia d JOIN phieu p ON p.id = d.phieu_id JOIN hoc_sinh h ON h.ma = p.ma_hs WHERE h.lop_id = $1 ORDER BY d.id` },
}

export async function xuatCsv(pool, user, bang, lopId) {
  if (!lopId || !(await coQuyenLop(pool, user, lopId))) return { code: 403, data: { message: 'Bạn không phụ trách lớp này.' } }
  if (bang === 'tong-hop') {
    const { rows: hs } = await pool.query('SELECT h.ma, l.che_do FROM hoc_sinh h JOIN lop_hoc l ON l.id = h.lop_id WHERE h.lop_id = $1 ORDER BY h.ma', [lopId])
    const dong = []
    for (const h of hs) { const b = await baoCaoMotEm(pool, h.ma); dong.push([h.ma, h.che_do, b.da_nop, b.tu_lam, b.co_ho_tro, b.theo_nguon.luat, b.theo_nguon.ai, b.theo_nguon.gv]) }
    return { code: 200, tep: 'tong-hop-hoc-sinh', van_ban: csv(['ma_hs', 'che_do_lop', 'phieu_da_nop', 'phieu_tu_lam', 'phieu_co_ho_tro', 'co_ho_tro_luat', 'co_ho_tro_ai', 'co_ho_tro_gv'], dong) }
  }
  const b = BANG_XUAT[bang]
  if (!b) return { code: 404, data: { message: 'Không có bảng xuất này.' } }
  const { rows } = await pool.query(b.sql, [lopId])
  return { code: 200, tep: b.tep, van_ban: csv(b.cot, rows.map((r) => Object.values(r))) }
}
