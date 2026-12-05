/* G11 — phần có người khác trong bài học: góp ý một bạn cùng lớp (NV06, NV09, NV12), giáo viên công bố phần chốt (NV03). */
import { NV_THEO_MA, cacBaiNopCuaEm, mocCuaEm, moiNhat } from './nv.mjs'

const khoiBanHoc = (n) => n?.man.flatMap((m) => m.khoi).find((k) => k.k === 'ban_hoc')

/** Sản phẩm của một em để bạn góp ý: bài nộp mới nhất, chưa nộp thì mốc đã khoá. Riêng NV06 luôn dùng bản vẽ lần 1. */
async function sanPham(db, maHs, ma) {
  const rows = await cacBaiNopCuaEm(db, maHs)
  const b = moiNhat(rows, ma)
  if (ma === 'NV06') {
    const moc = await mocCuaEm(db, maHs, ma)
    const x = moc[0]
    if (x) return { du_lieu: x.du_lieu, anh: x.anh }
  }
  if (ma === 'NV09') {   // bạn xem bằng chứng thử tải (NV08), không xem phần tự đánh giá
    const t = moiNhat(rows, 'NV08')
    return t ? { du_lieu: t.du_lieu, anh: t.anh } : null
  }
  if (ma === 'NV12' && !b) {   // chưa nộp báo cáo thì bạn xem phần đã khoá
    const moc = await mocCuaEm(db, maHs, ma)
    const gop = moc.reduce((a, x) => ({ ...a, ...x.du_lieu }), {})
    if (gop.thay_doi_gi) return { du_lieu: gop, anh: [] }
  }
  return b ? { du_lieu: b.du_lieu, anh: b.anh } : null
}

/** Bạn được phân công: người kế tiếp trong danh sách lớp đã có sản phẩm. Đã góp ý rồi thì giữ nguyên người đó. */
export async function banDuocPhan(db, maHs, ma) {
  const { rows: [da] } = await db.query('SELECT ma_hs_nhan, noi_dung FROM nv_gop_y WHERE ma_hs_gui = $1 AND ma_nv = $2', [maHs, ma])
  const { rows: ds } = await db.query('SELECT h.ma FROM hoc_sinh h JOIN hoc_sinh me ON me.lop_id = h.lop_id WHERE me.ma = $1 ORDER BY h.ma', [maHs])
  const i = ds.findIndex((x) => x.ma === maHs)
  const thuTu = da ? [da.ma_hs_nhan] : [...ds.slice(i + 1), ...ds.slice(0, i)].map((x) => x.ma)
  for (const m of thuTu) {
    const sp = await sanPham(db, m, ma)
    if (sp) return { ma_hs: m, san_pham: sp, da_gui: da?.noi_dung ?? null }
  }
  return null
}

export async function xemBanHoc(db, user, ma) {
  if (!khoiBanHoc(NV_THEO_MA.get(ma))) return { code: 404, data: { message: 'Nhiệm vụ này không có phần góp ý bạn.' } }
  const b = await banDuocPhan(db, user.hoc_sinh_id, ma)
  // Ẩn danh: không trả tên hay mã của bạn.
  return { code: 200, data: { san_pham: b?.san_pham ?? null, da_gui: b?.da_gui ?? null } }
}

export async function guiGopY(db, user, ma, input) {
  const khoi = khoiBanHoc(NV_THEO_MA.get(ma))
  if (!khoi) return { code: 404, data: { message: 'Nhiệm vụ này không có phần góp ý bạn.' } }
  const noiDung = {}
  for (const [k, nhan] of khoi.o) {
    const s = String(input?.noi_dung?.[k] ?? '').trim()
    if (!s || s.length > 600) return { code: 400, data: { message: `Còn thiếu hoặc quá dài: ${nhan}.` } }
    noiDung[k] = s
  }
  const ban = await banDuocPhan(db, user.hoc_sinh_id, ma)
  if (!ban) return { code: 409, data: { message: 'Chưa có bạn nào nộp sản phẩm để góp ý. Em làm tiếp rồi quay lại sau.' } }
  if (ban.da_gui) return { code: 200, data: { ok: true, da_co: true } }
  try { await db.query('INSERT INTO nv_gop_y (ma_hs_gui, ma_hs_nhan, ma_nv, noi_dung) VALUES ($1,$2,$3,$4)', [user.hoc_sinh_id, ban.ma_hs, ma, noiDung]) }
  catch (e) { if (e?.code === '23505') return { code: 200, data: { ok: true, da_co: true } }; throw e }
  return { code: 201, data: { ok: true } }
}

export async function gopYNhan(db, maHs, ma) {
  const { rows } = await db.query('SELECT noi_dung, thoi_diem FROM nv_gop_y WHERE ma_hs_nhan = $1 AND ma_nv = $2 ORDER BY id', [maHs, ma])
  return rows
}

/* ── Phần giáo viên công bố cho cả lớp ─────────────────────────────────────── */
export async function congBoCuaLop(db, lopId, ma) {
  const { rows: [r] } = await db.query('SELECT noi_dung, thoi_diem FROM nv_cong_bo WHERE lop_id = $1 AND ma_nv = $2 ORDER BY id DESC LIMIT 1', [lopId, ma])
  return r ?? null
}

/** Để cô chọn hai dự đoán: dự đoán NV01 của cả lớp (có tên, chỉ giáo viên thấy). */
export async function duDoanCuaLop(db, user) {
  const { rows } = await db.query(
    `SELECT DISTINCT ON (n.ma_hs) n.ma_hs, h.ho_ten, n.du_lieu->>'du_doan_mau' AS mau, n.du_lieu->>'du_doan_li_do' AS li_do
     FROM nv_nop n JOIN hoc_sinh h ON h.ma = n.ma_hs WHERE h.lop_id = $1 AND n.ma_nv = 'NV01' ORDER BY n.ma_hs, n.id DESC`, [user.lop_id])
  return { du_doan: rows, cong_bo: await congBoCuaLop(db, user.lop_id, 'NV03') }
}

export async function congBo(db, user, input) {
  const ket_luan = String(input?.ket_luan ?? '').trim()
  const du_doan = Array.isArray(input?.du_doan) ? input.du_doan.slice(0, 2).map((x) => ({ mau: String(x?.mau ?? '').slice(0, 100), li_do: String(x?.li_do ?? '').trim().slice(0, 600) })).filter((x) => x.li_do) : []
  if (!ket_luan && !du_doan.length) return { code: 400, data: { message: 'Chọn dự đoán để chiếu hoặc nhập phần chốt.' } }
  if (ket_luan.length > 2000) return { code: 400, data: { message: 'Phần chốt quá dài.' } }
  if (!user.lop_id) return { code: 400, data: { message: 'Chưa chọn lớp.' } }
  await db.query('INSERT INTO nv_cong_bo (lop_id, ma_nv, noi_dung, gv) VALUES ($1,$2,$3,$4)', [user.lop_id, 'NV03', { ket_luan, du_doan }, user.id])
  return { code: 201, data: { ok: true } }
}
