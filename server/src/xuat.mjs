/* Xuất CSV cho nghiên cứu. Chỉ mã nghiên cứu của học sinh; không có họ tên, email, nhận xét tự do, ảnh. UTF-8 có BOM để Excel đọc đúng tiếng Việt.
 * Ô bắt đầu bằng = + - @ được thêm dấu ' phía trước để Excel không chạy thành công thức. */
import { tienDoCuaEm } from './nv.mjs'
import { coQuyenLop } from './lop.mjs'
import { diemCuaEm } from './chot.mjs'

const o = (v) => {
  if (v === null || v === undefined) return ''
  let s = v instanceof Date ? v.toISOString() : typeof v === 'object' ? JSON.stringify(v) : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const csv = (cot, dong) => '﻿' + [cot, ...dong].map((r) => r.map(o).join(',')).join('\r\n') + '\r\n'

export const BANG_XUAT = {
  'bai-nop': { tep: 'bai-nop', cot: ['ma_hs', 'che_do_lop', 'bai_id', 'ma_nv', 'thay_the_cho', 'so_goi_y', 'thoi_gian_giay', 'nhap_ho', 'thoi_diem', 'du_lieu_json'],
    sql: `SELECT n.ma_hs, l.che_do, n.id, n.ma_nv, n.thay_the_cho, n.so_goi_y, n.thoi_gian_giay, n.nhap_ho, n.thoi_diem, n.du_lieu FROM nv_nop n JOIN hoc_sinh h ON h.ma = n.ma_hs JOIN lop_hoc l ON l.id = h.lop_id WHERE h.lop_id = $1 ORDER BY n.id` },
  'su-kien': { tep: 'su-kien-hoc', cot: ['ma_hs', 'ma_nv', 'loai', 'thoi_diem'],
    sql: `SELECT s.ma_hs, s.ma_nv, s.loai, s.thoi_diem FROM nv_su_kien s JOIN hoc_sinh h ON h.ma = s.ma_hs WHERE h.lop_id = $1 ORDER BY s.id` },
  'duyet': { tep: 'duyet-giao-vien', cot: ['ma_hs', 'bai_id', 'ma_nv', 'quyet_dinh', 'do_dai_nhan_xet', 'thoi_diem'],
    sql: `SELECT n.ma_hs, n.id, n.ma_nv, d.quyet_dinh, length(coalesce(d.nhan_xet, '')), d.thoi_diem FROM nv_duyet d JOIN nv_nop n ON n.id = d.nv_nop_id JOIN hoc_sinh h ON h.ma = n.ma_hs WHERE h.lop_id = $1 ORDER BY d.id` },
  'danh-gia': { tep: 'danh-gia', cot: ['ma_hs', 'bai_id', 'ma_nv', 'chi_bao', 'muc', 'boi_canh', 'rubric_ban', 'thay_the_cho', 'thoi_diem'],
    sql: `SELECT n.ma_hs, d.nv_nop_id, n.ma_nv, d.chi_bao, d.muc, d.boi_canh, d.rubric_ban, d.thay_the_cho, d.thoi_diem FROM danh_gia_nv d JOIN nv_nop n ON n.id = d.nv_nop_id JOIN hoc_sinh h ON h.ma = n.ma_hs WHERE h.lop_id = $1 ORDER BY d.id` },
  'quyet-dinh-nhanh': { tep: 'quyet-dinh-nhanh', cot: ['ma_hs', 'che_do_lop', 'chot', 'nhanh_goi_y', 'nhanh_gv', 'khac_goi_y', 'co_li_do', 'bai_bu_json', 'du_lieu_json', 'luat_phien_ban', 'thoi_diem'],
    sql: `SELECT q.ma_hs, l.che_do, q.chot, q.nhanh_goi_y, q.nhanh_gv, (q.nhanh_goi_y IS NOT NULL AND q.nhanh_goi_y <> q.nhanh_gv), (q.li_do IS NOT NULL), q.bai_bu, q.du_lieu, q.luat_phien_ban, q.thoi_diem FROM quyet_dinh_nhanh q JOIN hoc_sinh h ON h.ma = q.ma_hs JOIN lop_hoc l ON l.id = h.lop_id WHERE h.lop_id = $1 ORDER BY q.id` },
  'nhan-gia-thuyet': { tep: 'nhan-gia-thuyet-nv01', cot: ['ma_hs', 'loai', 'thoi_diem'],
    sql: `SELECT g.ma_hs, g.loai, g.thoi_diem FROM nhan_gia_thuyet g JOIN hoc_sinh h ON h.ma = g.ma_hs WHERE h.lop_id = $1 ORDER BY g.id` },
  'khao-sat': { tep: 'khao-sat-dau-vao', cot: ['ma_hs', 'phien_ban', 'diem_json', 'muc_ho_tro_ban_dau', 'thoi_diem'],
    sql: `SELECT k.ma_hs, k.phien_ban, k.diem, k.muc_ho_tro_ban_dau, k.thoi_diem FROM khao_sat_dau_vao k JOIN hoc_sinh h ON h.ma = k.ma_hs WHERE h.lop_id = $1 ORDER BY k.id` },
}

export async function xuatCsv(pool, user, bang, lopId) {
  if (!lopId || !(await coQuyenLop(pool, user, lopId))) return { code: 403, data: { message: 'Bạn không phụ trách lớp này.' } }
  if (bang === 'tong-hop') {
    const { rows: hs } = await pool.query('SELECT h.ma, l.che_do FROM hoc_sinh h JOIN lop_hoc l ON l.id = h.lop_id WHERE h.lop_id = $1 ORDER BY h.ma', [lopId])
    const dong = []
    for (const h of hs) {
      const t = await tienDoCuaEm(pool, h.ma), nop = t.nv.filter((x) => x.trang_thai !== 'CHUA_NOP')
      dong.push([h.ma, h.che_do, nop.length, nop.filter((x) => x.ho_tro === 'TU_LAM').length, nop.filter((x) => x.ho_tro === 'CO_HO_TRO').length, t.khao_sat?.muc_ho_tro_ban_dau ?? ''])
    }
    return { code: 200, tep: 'tong-hop-hoc-sinh', van_ban: csv(['ma_hs', 'che_do_lop', 'nv_da_nop', 'nv_tu_lam', 'nv_co_ho_tro', 'muc_ho_tro_ban_dau'], dong) }
  }
  if (bang === 'diem-chang') {
    const { rows: hs } = await pool.query('SELECT h.ma, l.che_do FROM hoc_sinh h JOIN lop_hoc l ON l.id = h.lop_id WHERE h.lop_id = $1 ORDER BY h.ma', [lopId])
    const dong = []
    for (const h of hs) {
      const d = await diemCuaEm(pool, h.ma)
      dong.push([h.ma, h.che_do, ...d.chang.flatMap((c) => [c.so_da_cham, c.diem]), d.luy_ke, d.diem_chu_de])
    }
    return { code: 200, tep: 'diem-chang', van_ban: csv(['ma_hs', 'che_do_lop', 'c1_so_cham', 'c1_diem', 'c2_so_cham', 'c2_diem', 'c3_so_cham', 'c3_diem', 'c4_so_cham', 'c4_diem', 'luy_ke', 'diem_chu_de'], dong) }
  }
  const b = BANG_XUAT[bang]
  if (!b) return { code: 404, data: { message: 'Không có bảng xuất này.' } }
  const { rows } = await pool.query(b.sql, [lopId])
  return { code: 200, tep: b.tep, van_ban: csv(b.cot, rows.map((r) => Object.values(r))) }
}
