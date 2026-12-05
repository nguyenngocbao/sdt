/* G14 — Chốt chặng: dữ liệu cho màn "Chốt chặng" của giáo viên, ghi quyết định nhánh, điểm công bố cho học sinh.
 * Luật và ngưỡng nằm ở luat-chot.mjs. Hệ thống gợi ý, giáo viên quyết định; lớp đối chứng không có chốt. */
import { trangThaiChiBao } from './danh-gia.mjs'
import { chamTuKiem } from './nv.mjs'
import { CHANG, CHOT, LOAI_GIA_THUYET, LUAT_CHOT_PHIEN_BAN, NGUONG, NGUONG_NHANH, NHANH, TEN_CHOT, TEN_NHANH, goiYChotNhanh, goiYNhanhChang, tinhDiem } from './luat-chot.mjs'

const gop = (rows) => rows.reduce((a, x) => ({ ...a, ...x.du_lieu }), {})
const cat = (s, n = 300) => (typeof s === 'string' ? (s.length > n ? `${s.slice(0, n)}…` : s) : null)

export async function diemCuaEm(db, maHs) {
  return tinhDiem(await trangThaiChiBao(db, maHs))
}

/** Quyết định mới nhất của từng chốt cho một em. */
export async function quyetDinhCuaEm(db, maHs) {
  const { rows } = await db.query(
    `SELECT DISTINCT ON (chot) id, chot, nhanh_goi_y, nhanh_gv, li_do, bai_bu, luat_phien_ban, gv, thoi_diem
     FROM quyet_dinh_nhanh WHERE ma_hs = $1 ORDER BY chot, id DESC`, [maHs])
  return Object.fromEntries(rows.map((r) => [r.chot, { ...r, id: String(r.id) }]))
}

/** Nhánh đang áp dụng cho em: quyết định của chốt muộn nhất đã có (theo thứ tự chốt). null nếu chưa chốt lần nào. */
export async function nhanhHienTai(db, maHs) {
  const qd = await quyetDinhCuaEm(db, maHs)
  const chot = [...CHOT].reverse().find((c) => qd[c])
  return chot ? { chot, nhanh: qd[chot].nhanh_gv, bai_bu: qd[chot].bai_bu } : null
}

/** Dữ liệu chốt nhanh của một em: tự kiểm NV02 lần đầu (mốc), giả thuyết NV01 bản đầu, mức tự tin, nhãn giáo viên gắn. */
async function chotNhanhCuaEm(db, maHs) {
  const { rows: moc } = await db.query("SELECT ma_nv, du_lieu FROM nv_moc WHERE ma_hs = $1 AND ma_nv IN ('NV01','NV02') ORDER BY man", [maHs])
  const nv01 = gop(moc.filter((x) => x.ma_nv === 'NV01')), nv02 = gop(moc.filter((x) => x.ma_nv === 'NV02'))
  const tk = nv02.tk1 !== undefined ? chamTuKiem('NV02', nv02) : null
  const { rows: [nhan] } = await db.query('SELECT loai, thoi_diem FROM nhan_gia_thuyet WHERE ma_hs = $1 ORDER BY id DESC LIMIT 1', [maHs])
  const { rows: [bai] } = await db.query("SELECT du_lieu FROM nv_nop WHERE ma_hs = $1 AND ma_nv = 'NV01' ORDER BY id DESC LIMIT 1", [maHs])
  const tuTin = Number.isFinite(Number(nv01.tu_tin_truoc)) && nv01.tu_tin_truoc !== undefined ? Number(nv01.tu_tin_truoc) : null
  return {
    tu_kiem: tk ? { so_dung: tk.so_dung, tong: tk.tong } : null,
    gia_thuyet: cat(nv01.gia_thuyet), gia_thuyet_sau: cat(bai?.du_lieu?.gia_thuyet_sau), tu_tin: tuTin,
    loai_gia_thuyet: nhan?.loai ?? null,
    goi_y: goiYChotNhanh(tk ? { so_dung: tk.so_dung, tong: tk.tong } : null, nhan?.loai ?? null, tuTin),
  }
}

/** Gợi ý của một em ở một chốt (máy chủ luôn tính lại, không tin số từ trình duyệt). */
async function goiYCuaEm(db, maHs, chot) {
  if (chot === 'NHANH') { const n = await chotNhanhCuaEm(db, maHs); return { goi_y: n.goi_y, nhanh_data: n } }
  const diem = await diemCuaEm(db, maHs)
  const ch = diem.chang.find((c) => c.chot === chot)
  return { goi_y: goiYNhanhChang(ch.chi_bao), diem }
}

async function cheDoLop(db, lopId) {
  const { rows: [l] } = await db.query('SELECT id, ten, che_do FROM lop_hoc WHERE id = $1', [lopId])
  return l ?? null
}

/** Mở một chặng (2–4) cho cả lớp. Mở rồi thì không đóng lại; bấm lại không tạo thêm. */
export async function moChangChoLop(db, user, input) {
  const chang = Number(input?.chang)
  if (!Number.isInteger(chang) || chang < 2 || chang > 4) return { code: 400, data: { message: 'Chỉ mở được chặng 2, 3 hoặc 4 (chặng 1 luôn mở).' } }
  if (!(await cheDoLop(db, user.lop_id))) return { code: 404, data: { message: 'Không tìm thấy lớp.' } }
  try { await db.query('INSERT INTO mo_chang (lop_id, chang, gv) VALUES ($1,$2,$3)', [user.lop_id, chang, user.id]) }
  catch (e) { if (e?.code === '23505') return { code: 200, data: { ok: true, da_mo: true, chang } }; throw e }
  return { code: 201, data: { ok: true, da_mo: false, chang } }
}
export async function changDaMoCuaLop(db, lopId) {
  const { rows } = await db.query('SELECT chang FROM mo_chang WHERE lop_id = $1 ORDER BY chang', [lopId])
  return rows.map((r) => r.chang)
}

export const thongTinLuat = () => ({ phien_ban: LUAT_CHOT_PHIEN_BAN, nguong: NGUONG, nguong_nhanh: NGUONG_NHANH, chot: CHOT.map((c) => ({ ma: c, ten: TEN_CHOT[c] })),
  nhanh: NHANH.map((n) => ({ ma: n, ten: TEN_NHANH[n] })), loai_gia_thuyet: LOAI_GIA_THUYET, chang: CHANG })

/** Màn "Chốt chặng": cả lớp ở một chốt. */
export async function duLieuChot(db, user, chot) {
  if (!CHOT.includes(chot)) return { code: 400, data: { message: 'Chốt không hợp lệ.' } }
  const lop = await cheDoLop(db, user.lop_id)
  if (!lop) return { code: 404, data: { message: 'Không tìm thấy lớp.' } }
  const { rows: ds } = await db.query('SELECT ma, ho_ten, nhom FROM hoc_sinh WHERE lop_id = $1 ORDER BY ma', [user.lop_id])
  const hs = []
  for (const h of ds) {
    const g = await goiYCuaEm(db, h.ma, chot)
    const diem = g.diem ?? await diemCuaEm(db, h.ma)
    const qd = (await quyetDinhCuaEm(db, h.ma))[chot] ?? null
    const ch = diem.chang.find((c) => c.chot === chot)
    hs.push({ ma: h.ma, ho_ten: h.ho_ten, nhom: h.nhom, goi_y: g.goi_y, quyet_dinh: qd,
      chang: ch ?? null, luy_ke: diem.luy_ke, diem_chu_de: diem.diem_chu_de, chot_nhanh: g.nhanh_data ?? null })
  }
  return { code: 200, data: { chot, ten_chot: TEN_CHOT[chot], lop, ap_dung: lop.che_do !== 'DOI_CHUNG', chang_da_mo: await changDaMoCuaLop(db, user.lop_id), luat: thongTinLuat(), hoc_sinh: hs } }
}

export async function ghiNhanGiaThuyet(db, user, input) {
  const ma = String(input?.ma_hs ?? ''), loai = String(input?.loai ?? '')
  if (!LOAI_GIA_THUYET[loai]) return { code: 400, data: { message: 'Loại giả thuyết không hợp lệ.' } }
  const { rowCount } = await db.query('SELECT 1 FROM hoc_sinh WHERE ma = $1 AND lop_id = $2', [ma, user.lop_id])
  if (!rowCount) return { code: 404, data: { message: 'Không tìm thấy học sinh trong lớp.' } }
  await db.query('INSERT INTO nhan_gia_thuyet (ma_hs, loai, gv) VALUES ($1,$2,$3)', [ma, loai, user.id])
  return { code: 201, data: { ok: true, goi_y: (await chotNhanhCuaEm(db, ma)).goi_y } }
}

/** Ghi quyết định nhánh cho nhiều em ở một chốt (một giao dịch). input: { chot, quyet_dinh: [{ ma_hs, nhanh, li_do? }] }. */
export async function ghiChot(pool, user, input) {
  const chot = String(input?.chot ?? '')
  if (!CHOT.includes(chot)) return { code: 400, data: { message: 'Chốt không hợp lệ.' } }
  const lop = await cheDoLop(pool, user.lop_id)
  if (!lop) return { code: 404, data: { message: 'Không tìm thấy lớp.' } }
  if (lop.che_do === 'DOI_CHUNG') return { code: 409, data: { message: 'Lớp đối chứng không có chốt chặng và nhánh lộ trình.' } }
  const ds = Array.isArray(input?.quyet_dinh) ? input.quyet_dinh : []
  if (!ds.length || ds.length > 80) return { code: 400, data: { message: 'Cần từ 1 đến 80 học sinh mỗi lần chốt.' } }
  const loi = [], ghi = []
  const daGap = new Set()
  for (const x of ds) {
    const ma = String(x?.ma_hs ?? ''), nhanh = String(x?.nhanh ?? '')
    const liDo = typeof x?.li_do === 'string' && x.li_do.trim() ? x.li_do.trim() : null
    if (daGap.has(ma)) { loi.push({ ma_hs: ma, message: 'Trùng học sinh.' }); continue }
    daGap.add(ma)
    if (!NHANH.includes(nhanh)) { loi.push({ ma_hs: ma, message: 'Nhánh không hợp lệ.' }); continue }
    if (liDo && liDo.length > 500) { loi.push({ ma_hs: ma, message: 'Lí do dài quá 500 ký tự.' }); continue }
    const { rowCount } = await pool.query('SELECT 1 FROM hoc_sinh WHERE ma = $1 AND lop_id = $2', [ma, user.lop_id])
    if (!rowCount) { loi.push({ ma_hs: ma, message: 'Không có trong lớp.' }); continue }
    const g = await goiYCuaEm(pool, ma, chot)
    if (g.goi_y.nhanh && g.goi_y.nhanh !== nhanh && !liDo) { loi.push({ ma_hs: ma, message: `Khác gợi ý (${TEN_NHANH[g.goi_y.nhanh]}) nên cần ghi lí do.` }); continue }
    const duLieu = chot === 'NHANH' ? { tu_kiem: g.nhanh_data.tu_kiem, loai_gia_thuyet: g.nhanh_data.loai_gia_thuyet, tu_tin: g.nhanh_data.tu_tin, co: g.goi_y.co }
      : { chang: g.diem.chang.find((c) => c.chot === chot), luy_ke: g.diem.luy_ke }
    ghi.push({ ma, nhanh, liDo, goiY: g.goi_y, duLieu })
  }
  if (loi.length) return { code: 400, data: { message: 'Chưa ghi được: có học sinh cần sửa.', loi } }
  const client = await pool.connect()
  let soGhi = 0, soGiuNguyen = 0
  try {
    await client.query('BEGIN')
    for (const x of ghi) {
      const { rows: [cu] } = await client.query('SELECT nhanh_gv, nhanh_goi_y, li_do FROM quyet_dinh_nhanh WHERE ma_hs = $1 AND chot = $2 ORDER BY id DESC LIMIT 1', [x.ma, chot])
      if (cu && cu.nhanh_gv === x.nhanh && cu.nhanh_goi_y === x.goiY.nhanh && (cu.li_do ?? null) === x.liDo) { soGiuNguyen++; continue }
      await client.query(
        `INSERT INTO quyet_dinh_nhanh (ma_hs, chot, nhanh_goi_y, nhanh_gv, li_do, bai_bu, du_lieu, luat_phien_ban, gv) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [x.ma, chot, x.goiY.nhanh, x.nhanh, x.liDo, JSON.stringify(x.goiY.bai_bu ?? []), JSON.stringify(x.duLieu), LUAT_CHOT_PHIEN_BAN, user.id])
      soGhi++
    }
    await client.query('COMMIT')
  } catch (e) { await client.query('ROLLBACK').catch(() => undefined); throw e } finally { client.release() }
  return { code: 201, data: { ok: true, so_ghi: soGhi, so_giu_nguyen: soGiuNguyen } }
}

/** Điểm học sinh được xem: chỉ những chặng giáo viên đã xác nhận chốt. Không trả tên nhánh. */
export async function diemCongBo(db, maHs) {
  const diem = await diemCuaEm(db, maHs)
  const qd = await quyetDinhCuaEm(db, maHs)
  const chang = diem.chang.filter((c) => qd[c.chot]).map((c) => ({ so: c.so, ten: c.ten, diem: c.diem, toi_da: c.toi_da, chi_bao: c.chi_bao.map((x) => ({ chi_bao: x.chi_bao, muc: x.muc })) }))
  const luyKe = Math.round(chang.reduce((s, c) => s + c.diem, 0) * 100) / 100
  return { chang, luy_ke: luyKe, so_chang: diem.chang.length, diem_chu_de: chang.length === diem.chang.length ? diem.diem_chu_de : null }
}
