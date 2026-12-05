/* G5 — lộ trình cá nhân. Luật sinh (có cấu hình ở nhiem-vu.mjs):
 *  - chỉ xét chỉ báo đã được chấm (DOC_LAP hoặc CO_HO_TRO) với mức 1 hoặc 2;
 *  - nhiệm vụ lấy theo (chỉ báo, mức hiện tại); mức thấp xếp trước; tối đa TOI_DA_NHIEM_VU;
 *  - giáo viên xem bản nháp, bỏ bớt nếu cần, rồi xác nhận; học sinh chỉ thấy bản đã xác nhận. */
import { trangThaiChiBao } from './danh-gia.mjs'
import { LUAT_PHIEN_BAN, NHIEM_VU, NHIEM_VU_THEO_ID, TOI_DA_NHIEM_VU } from './nhiem-vu.mjs'

const MA_RE = /^\d{1,18}$/

export async function sinhDeXuat(db, maHs) {
  const o = await trangThaiChiBao(db, maHs)
  const ds = []
  for (const x of o) {
    if (!['DOC_LAP', 'CO_HO_TRO'].includes(x.trang_thai) || x.muc > 2) continue
    const nv = NHIEM_VU.find((n) => n.chi_bao === x.chi_bao && n.cho_muc === x.muc) ?? NHIEM_VU.find((n) => n.chi_bao === x.chi_bao)
    if (nv) ds.push({ nv, muc: x.muc, co_ho_tro: x.trang_thai === 'CO_HO_TRO' })
  }
  ds.sort((a, b) => a.muc - b.muc || Number(b.co_ho_tro) - Number(a.co_ho_tro) || a.nv.chi_bao.localeCompare(b.nv.chi_bao))
  return ds.slice(0, TOI_DA_NHIEM_VU).map((d, i) => ({ nhiem_vu_id: d.nv.id, chi_bao: d.nv.chi_bao, muc_hien_tai: d.muc, thu_tu: i + 1 }))
}

async function mucCua(db, loTrinhId) {
  const { rows } = await db.query('SELECT nhiem_vu_id, chi_bao, muc_hien_tai, thu_tu FROM lo_trinh_muc WHERE lo_trinh_id = $1 ORDER BY thu_tu', [loTrinhId])
  return rows.map((r) => ({ ...r, ...NHIEM_VU_THEO_ID.get(r.nhiem_vu_id) }))
}

export async function sinhNhap(pool, user, maHs) {
  const muc = await sinhDeXuat(pool, maHs)
  if (!muc.length) return { code: 422, data: { message: 'Chưa có chỉ báo nào được chấm ở mức 1 hoặc 2 nên chưa có nhiệm vụ để đề xuất.' } }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows: [lt] } = await client.query(`INSERT INTO lo_trinh (ma_hs, trang_thai, gv, luat_phien_ban) VALUES ($1,'NHAP',$2,$3) RETURNING id, thoi_diem`, [maHs, user.id, LUAT_PHIEN_BAN])
    for (const m of muc) await client.query('INSERT INTO lo_trinh_muc (lo_trinh_id, nhiem_vu_id, chi_bao, muc_hien_tai, thu_tu) VALUES ($1,$2,$3,$4,$5)', [lt.id, m.nhiem_vu_id, m.chi_bao, m.muc_hien_tai, m.thu_tu])
    await client.query('COMMIT')
    return { code: 201, data: { lo_trinh: { id: lt.id, trang_thai: 'NHAP', thoi_diem: lt.thoi_diem, muc: await mucCua(pool, lt.id) } } }
  } catch (e) { await client.query('ROLLBACK'); throw e } finally { client.release() }
}

export async function xacNhan(pool, user, nhapId, input, canAccessHs) {
  if (!MA_RE.test(String(nhapId))) return { code: 404, data: { message: 'Không tìm thấy lộ trình.' } }
  const { rows: [n] } = await pool.query(`SELECT * FROM lo_trinh WHERE id = $1 AND trang_thai = 'NHAP'`, [nhapId])
  if (!n || !(await canAccessHs(user, n.ma_hs))) return { code: 404, data: { message: 'Không tìm thấy bản nháp.' } }
  const { rows: [daCo] } = await pool.query(`SELECT 1 FROM lo_trinh WHERE thay_the_cho = $1`, [nhapId])
  if (daCo) return { code: 409, data: { message: 'Bản nháp này đã được xác nhận.' } }
  const bo = new Set(Array.isArray(input.bo) ? input.bo.map(String) : [])
  const giu = (await mucCua(pool, nhapId)).filter((m) => !bo.has(m.nhiem_vu_id))
  if (!giu.length) return { code: 400, data: { message: 'Phải giữ lại ít nhất một nhiệm vụ.' } }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows: [lt] } = await client.query(`INSERT INTO lo_trinh (ma_hs, trang_thai, thay_the_cho, gv, luat_phien_ban) VALUES ($1,'DA_XAC_NHAN',$2,$3,$4) RETURNING id, thoi_diem`, [n.ma_hs, nhapId, user.id, n.luat_phien_ban])
    let i = 0
    for (const m of giu) await client.query('INSERT INTO lo_trinh_muc (lo_trinh_id, nhiem_vu_id, chi_bao, muc_hien_tai, thu_tu) VALUES ($1,$2,$3,$4,$5)', [lt.id, m.nhiem_vu_id, m.chi_bao, m.muc_hien_tai, ++i])
    await client.query('COMMIT')
    return { code: 201, data: { lo_trinh: { id: lt.id, trang_thai: 'DA_XAC_NHAN', thoi_diem: lt.thoi_diem } } }
  } catch (e) { await client.query('ROLLBACK'); throw e } finally { client.release() }
}

/** Bản đã xác nhận mới nhất (học sinh) hoặc cả bản nháp mới nhất chưa xác nhận (giáo viên). */
export async function loTrinhCuaEm(pool, maHs, { kemNhap = false } = {}) {
  const { rows: [xn] } = await pool.query(`SELECT id, trang_thai, thoi_diem, luat_phien_ban FROM lo_trinh WHERE ma_hs = $1 AND trang_thai = 'DA_XAC_NHAN' ORDER BY id DESC LIMIT 1`, [maHs])
  let nhap = null
  if (kemNhap) {
    const { rows: [r] } = await pool.query(`SELECT l.id, l.trang_thai, l.thoi_diem FROM lo_trinh l WHERE l.ma_hs = $1 AND l.trang_thai = 'NHAP' AND NOT EXISTS (SELECT 1 FROM lo_trinh x WHERE x.thay_the_cho = l.id) ORDER BY l.id DESC LIMIT 1`, [maHs])
    if (r) nhap = { ...r, muc: await mucCua(pool, r.id) }
  }
  if (!xn) return { da_xac_nhan: null, nhap }
  const muc = await mucCua(pool, xn.id)
  const { rows: bai } = await pool.query('SELECT id, nhiem_vu_id, noi_dung, thoi_diem FROM bai_lam_lo_trinh WHERE lo_trinh_id = $1 ORDER BY id', [xn.id])
  return { da_xac_nhan: { ...xn, muc: muc.map((m) => ({ ...m, bai_lam: bai.filter((b) => b.nhiem_vu_id === m.nhiem_vu_id) })) }, nhap }
}

export async function nopBaiLam(pool, user, input) {
  const noiDung = typeof input.noi_dung === 'string' ? input.noi_dung.trim() : ''
  if (!noiDung) return { code: 400, data: { message: 'Hãy viết bài làm của em.' } }
  if (noiDung.length > 4000) return { code: 400, data: { message: 'Bài làm dài quá 4000 ký tự.' } }
  const maGui = typeof input.ma_gui === 'string' && /^[\w-]{6,64}$/.test(input.ma_gui) ? input.ma_gui : null
  const { rows: [xn] } = await pool.query(`SELECT id FROM lo_trinh WHERE ma_hs = $1 AND trang_thai = 'DA_XAC_NHAN' ORDER BY id DESC LIMIT 1`, [user.hoc_sinh_id])
  if (!xn) return { code: 404, data: { message: 'Em chưa có lộ trình được thầy cô xác nhận.' } }
  const { rows: [m] } = await pool.query('SELECT 1 FROM lo_trinh_muc WHERE lo_trinh_id = $1 AND nhiem_vu_id = $2', [xn.id, String(input.nhiem_vu_id ?? '')])
  if (!m) return { code: 404, data: { message: 'Nhiệm vụ này không có trong lộ trình hiện tại của em.' } }
  try {
    const { rows: [moi] } = await pool.query(
      `INSERT INTO bai_lam_lo_trinh (ma_hs, lo_trinh_id, nhiem_vu_id, noi_dung, ma_gui) VALUES ($1,$2,$3,$4,$5) RETURNING id, thoi_diem`,
      [user.hoc_sinh_id, xn.id, input.nhiem_vu_id, noiDung, maGui])
    return { code: 201, data: { bai_lam: moi } }
  } catch (error) {
    if (error.code !== '23505' || !maGui) throw error
    return { code: 200, data: { trung: true } }
  }
}
