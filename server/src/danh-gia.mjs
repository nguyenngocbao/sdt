/* G3 — chấm M1–M4 và trạng thái chỉ báo.
 * Mỗi ô (học sinh × chỉ báo) có MỘT trạng thái, tính lại từ dữ liệu mỗi lần đọc, không lưu cột trạng thái:
 *   CHUA_CO_CO_HOI · THIEU_MINH_CHUNG · CHO_GV · DOC_LAP · CO_HO_TRO
 * Mức M1–M4 nằm ở danh_gia.muc; bối cảnh hỗ trợ ở danh_gia.boi_canh (server tự điền); nguồn từng gợi ý ở goi_y.nguon. */
import { CHI_BAO_PHIEU, CHANG_CUA_LOAI, HOP_PHAN } from './chi-bao.mjs'
import { GOI_Y_HIEU_LUC } from './duyet-goi-y.mjs'
import { quyetDinhHienHanh } from './quyet-dinh.mjs'

const MA_PHIEU_RE = /^\d{1,18}$/

/** Bối cảnh hỗ trợ của một phiếu: có gợi ý (đã tới em) cho cùng loại phiếu, nộp TRƯỚC phiếu này, thì phiếu này là bản làm sau hỗ trợ. */
export async function boiCanhCuaPhieu(db, phieu) {
  const { rows } = await db.query(
    `SELECT x.nguon, x.tt_hieu_luc FROM (${GOI_Y_HIEU_LUC}) x JOIN phieu c ON c.id = x.phieu_id
     WHERE x.ma_hs = $1 AND c.loai = $2 AND x.phieu_id < $3 AND x.tt_hieu_luc IN ('GUI','SUA') AND x.thoi_diem_quyet <= $4`,
    [phieu.ma_hs, phieu.loai, phieu.id, phieu.thoi_diem])
  const nguon = new Set()
  for (const r of rows) { nguon.add(r.nguon === 'AI' ? 'AI' : 'LUAT'); if (r.tt_hieu_luc === 'SUA') nguon.add('GV') }
  if (!nguon.size) return 'DOC_LAP'
  if (nguon.size > 1) return 'CO_HO_TRO_NHIEU'
  return { AI: 'CO_HO_TRO_AI', LUAT: 'CO_HO_TRO_LUAT', GV: 'CO_HO_TRO_GV' }[[...nguon][0]]
}

/** Trạng thái từng chỉ báo của một học sinh. */
export async function trangThaiChiBao(db, maHs) {
  const { rows: phieu } = await db.query('SELECT id, ma_hs, loai, chang, thoi_diem, nhap_ho FROM phieu WHERE ma_hs = $1 ORDER BY id', [maHs])
  const { rows: dg } = await db.query(
    `SELECT d.id, d.phieu_id, d.chi_bao, d.muc, d.boi_canh, d.li_do, d.rubric_ban, d.thoi_diem
     FROM danh_gia d JOIN phieu p ON p.id = d.phieu_id WHERE p.ma_hs = $1 ORDER BY d.id`, [maHs])
  const moiNhat = (loai) => phieu.filter((p) => p.loai === loai).at(-1)
  const changCaoNhat = phieu.reduce((m, p) => Math.max(m, p.chang), -1)
  return Object.entries(CHI_BAO_PHIEU).map(([chi_bao, loai]) => {
    const p = moiNhat(loai)
    const cuaChiBao = dg.filter((d) => d.chi_bao === chi_bao)
    const cuoi = cuaChiBao.at(-1) ?? null
    let trang_thai
    if (!p) trang_thai = changCaoNhat >= CHANG_CUA_LOAI[loai] ? 'THIEU_MINH_CHUNG' : 'CHUA_CO_CO_HOI'
    else if (!cuoi || cuoi.phieu_id !== p.id) trang_thai = 'CHO_GV'
    else trang_thai = cuoi.boi_canh === 'DOC_LAP' ? 'DOC_LAP' : 'CO_HO_TRO'
    const dangCham = trang_thai === 'DOC_LAP' || trang_thai === 'CO_HO_TRO'
    return {
      chi_bao, hop_phan: chi_bao[0], loai_phieu: loai, trang_thai, phieu_id: p?.id ?? null,
      muc: dangCham ? cuoi.muc : null, boi_canh: dangCham ? cuoi.boi_canh : null, li_do: dangCham ? cuoi.li_do : null,
      // mức đã chấm trên bản cũ của phiếu, khi em nộp lại và đang chờ chấm lại
      muc_ban_cu: trang_thai === 'CHO_GV' && cuoi ? cuoi.muc : null,
      lich_su: cuaChiBao.map((d) => ({ id: d.id, phieu_id: d.phieu_id, muc: d.muc, boi_canh: d.boi_canh, li_do: d.li_do, rubric_ban: d.rubric_ban, thoi_diem: d.thoi_diem })),
    }
  })
}

export const hoSoCuaHocSinh = async (db, maHs) => ({ hop_phan: HOP_PHAN, chi_bao: await trangThaiChiBao(db, maHs) })

/** Dữ liệu cho màn chấm: trạng thái + minh chứng (mọi phiên bản phiếu) + gợi ý em đã nhận và quyết định của em. */
export async function duLieuCham(db, maHs) {
  const ho = await hoSoCuaHocSinh(db, maHs)
  const { rows: phieu } = await db.query('SELECT id, loai, chang, noi_dung, thay_the_cho, nhap_ho, thoi_diem FROM phieu WHERE ma_hs = $1 ORDER BY id', [maHs])
  const { rows: goiY } = await db.query(
    `SELECT x.id, x.phieu_id, c.loai AS loai_phieu, x.nhanh, x.nguon, x.tt_hieu_luc, x.noi_dung, x.noi_dung_sua, x.thoi_diem_quyet
     FROM (${GOI_Y_HIEU_LUC}) x JOIN phieu c ON c.id = x.phieu_id WHERE x.ma_hs = $1 AND x.tt_hieu_luc IN ('GUI','SUA') ORDER BY x.id`, [maHs])
  const qd = await quyetDinhHienHanh(db, goiY.map((g) => g.id))
  return {
    ...ho, phieu,
    goi_y: goiY.map((g) => ({ id: g.id, phieu_id: g.phieu_id, loai_phieu: g.loai_phieu, nhanh: g.nhanh, nguon: g.nguon, noi_dung: g.tt_hieu_luc === 'SUA' && g.noi_dung_sua ? g.noi_dung_sua : g.noi_dung, gv_da_sua: g.tt_hieu_luc === 'SUA', thoi_diem: g.thoi_diem_quyet, quyet_dinh: qd.get(String(g.id)) ?? null })),
  }
}

/** Trả { code, data }. GV (đúng lớp) hoặc quản trị chấm một chỉ báo trên một phiếu cụ thể. */
export async function ghiDanhGia(pool, user, input, canAccessHs) {
  const chiBao = String(input.chi_bao ?? '')
  const muc = Number(input.muc)
  const liDo = typeof input.li_do === 'string' ? input.li_do.trim() : ''
  const rubric = typeof input.rubric_ban === 'string' ? input.rubric_ban.trim() : ''
  if (!CHI_BAO_PHIEU[chiBao]) return { code: 400, data: { message: 'Chỉ báo không nằm trong danh sách chấm.' } }
  if (!Number.isInteger(muc) || muc < 1 || muc > 4) return { code: 400, data: { message: 'Mức phải là số nguyên từ 1 đến 4.' } }
  if (!liDo) return { code: 400, data: { message: 'Hãy ghi lí do chấm mức này (căn cứ trong bài của em).' } }
  if (liDo.length > 1000) return { code: 400, data: { message: 'Lí do dài quá 1000 ký tự.' } }
  if (!rubric || rubric.length > 60) return { code: 400, data: { message: 'Thiếu phiên bản bảng mô tả mức.' } }
  if (!MA_PHIEU_RE.test(String(input.phieu_id ?? ''))) return { code: 400, data: { message: 'Mã phiếu không hợp lệ.' } }
  const { rows: [p] } = await pool.query('SELECT id, ma_hs, loai, thoi_diem, nhap_ho FROM phieu WHERE id = $1', [input.phieu_id])
  if (!p || !(await canAccessHs(user, p.ma_hs))) return { code: 404, data: { message: 'Không tìm thấy phiếu.' } }
  if (p.loai !== CHI_BAO_PHIEU[chiBao]) return { code: 400, data: { message: `Chỉ báo ${chiBao} được chấm trên phiếu ${CHI_BAO_PHIEU[chiBao]}, không phải ${p.loai}.` } }
  // Chấm trên bản mới nhất của phiếu; bản cũ chỉ để xem.
  const { rows: [moiNhat] } = await pool.query('SELECT id FROM phieu WHERE ma_hs = $1 AND loai = $2 ORDER BY id DESC LIMIT 1', [p.ma_hs, p.loai])
  if (String(moiNhat.id) !== String(p.id)) return { code: 409, data: { message: 'Em đã nộp lại phiếu này. Hãy chấm trên bản mới nhất.' } }
  const boiCanh = await boiCanhCuaPhieu(pool, p)
  const { rows: [cu] } = await pool.query('SELECT id FROM danh_gia WHERE phieu_id = $1 AND chi_bao = $2 ORDER BY id DESC LIMIT 1', [p.id, chiBao])
  const { rows: [moi] } = await pool.query(
    `INSERT INTO danh_gia (phieu_id, chi_bao, muc, rubric_ban, li_do, gv, thay_the_cho, boi_canh) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id, chi_bao, muc, boi_canh, thoi_diem`, [p.id, chiBao, muc, rubric, liDo, user.id, cu?.id ?? null, boiCanh])
  return { code: 201, data: { danh_gia: moi } }
}
