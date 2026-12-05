/* Chấm 12 chỉ báo lõi trên bài nộp theo nhiệm vụ. Mức M1–M4 chỉ do giáo viên đặt; máy chủ tự ghi bối cảnh (tự làm / có hỗ trợ)
 * từ số lần học sinh xin gợi ý ở lượt làm đó. Trạng thái một ô (học sinh × chỉ báo) luôn tính lại từ dữ liệu, không lưu. */
import { CHI_BAO_NV, HOP_PHAN } from './chi-bao.mjs'
import { NV_DANH_MUC, cacBaiNopCuaEm } from './nv.mjs'

const THU_TU = new Map(NV_DANH_MUC.map((n, i) => [n.ma, i]))
const ID_RE = /^\d{1,18}$/

export async function trangThaiChiBao(db, maHs) {
  const bai = await cacBaiNopCuaEm(db, maHs)
  const { rows: dg } = await db.query(
    `SELECT d.id, d.nv_nop_id, d.chi_bao, d.muc, d.boi_canh, d.li_do, d.rubric_ban, d.thoi_diem
     FROM danh_gia_nv d JOIN nv_nop n ON n.id = d.nv_nop_id WHERE n.ma_hs = $1 ORDER BY d.id`, [maHs])
  const xaNhat = bai.reduce((m, b) => Math.max(m, THU_TU.get(b.ma_nv) ?? -1), -1)
  return Object.entries(CHI_BAO_NV).map(([chi_bao, ma_nv]) => {
    const cuaNv = bai.filter((b) => b.ma_nv === ma_nv)
    const b = cuaNv.at(-1)
    const cuaChiBao = dg.filter((d) => d.chi_bao === chi_bao)
    const cuoi = cuaChiBao.at(-1) ?? null
    let trang_thai
    if (!b) trang_thai = xaNhat >= THU_TU.get(ma_nv) ? 'THIEU_MINH_CHUNG' : 'CHUA_CO_CO_HOI'
    else if (!cuoi || String(cuoi.nv_nop_id) !== String(b.id)) trang_thai = 'CHO_GV'
    else trang_thai = cuoi.boi_canh === 'DOC_LAP' ? 'DOC_LAP' : 'CO_HO_TRO'
    const dangCham = trang_thai === 'DOC_LAP' || trang_thai === 'CO_HO_TRO'
    return {
      chi_bao, hop_phan: chi_bao[0], ma_nv, trang_thai, bai_id: b?.id ?? null,
      muc: dangCham ? cuoi.muc : null, boi_canh: dangCham ? cuoi.boi_canh : null, li_do: dangCham ? cuoi.li_do : null,
      muc_ban_cu: trang_thai === 'CHO_GV' && cuoi ? cuoi.muc : null,
      lich_su: cuaChiBao.map((d) => ({ id: d.id, bai_id: d.nv_nop_id, muc: d.muc, boi_canh: d.boi_canh, li_do: d.li_do, rubric_ban: d.rubric_ban, thoi_diem: d.thoi_diem })),
    }
  })
}

export const hoSoCuaHocSinh = async (db, maHs) => ({ hop_phan: HOP_PHAN, chi_bao: await trangThaiChiBao(db, maHs) })

/** Dữ liệu cho màn chấm: trạng thái từng chỉ báo + mọi bài nộp (cả bản cũ) kèm nhận xét duyệt. */
export async function duLieuCham(db, maHs) {
  const { rows: [h] } = await db.query('SELECT ma, ho_ten, nhom FROM hoc_sinh WHERE ma = $1', [maHs])
  const bai = await cacBaiNopCuaEm(db, maHs)
  return { ...(await hoSoCuaHocSinh(db, maHs)), hoc_sinh: h, bai: bai.map((b) => ({ ...b, id: String(b.id) })) }
}

/** Trả { code, data }. Giáo viên (đúng lớp) hoặc quản trị chấm một chỉ báo trên bản mới nhất của nhiệm vụ mang minh chứng. */
export async function ghiDanhGia(pool, user, input, canAccessHs) {
  const chiBao = String(input.chi_bao ?? ''), muc = Number(input.muc)
  const liDo = typeof input.li_do === 'string' ? input.li_do.trim() : ''
  const rubric = typeof input.rubric_ban === 'string' ? input.rubric_ban.trim() : ''
  if (!CHI_BAO_NV[chiBao]) return { code: 400, data: { message: 'Chỉ báo không nằm trong danh sách chấm.' } }
  if (!Number.isInteger(muc) || muc < 1 || muc > 4) return { code: 400, data: { message: 'Mức phải là số nguyên từ 1 đến 4.' } }
  if (!liDo) return { code: 400, data: { message: 'Hãy ghi lí do chấm mức này (căn cứ trong bài của em).' } }
  if (liDo.length > 1000) return { code: 400, data: { message: 'Lí do dài quá 1000 ký tự.' } }
  if (!rubric || rubric.length > 60) return { code: 400, data: { message: 'Thiếu phiên bản bảng mô tả mức.' } }
  if (!ID_RE.test(String(input.bai_id ?? ''))) return { code: 400, data: { message: 'Mã bài không hợp lệ.' } }
  const { rows: [b] } = await pool.query('SELECT id, ma_hs, ma_nv, so_goi_y FROM nv_nop WHERE id = $1', [input.bai_id])
  if (!b || !(await canAccessHs(user, b.ma_hs))) return { code: 404, data: { message: 'Không tìm thấy bài.' } }
  if (b.ma_nv !== CHI_BAO_NV[chiBao]) return { code: 400, data: { message: `Chỉ báo ${chiBao} được chấm trên ${CHI_BAO_NV[chiBao]}, không phải ${b.ma_nv}.` } }
  const { rows: [moiNhat] } = await pool.query('SELECT id FROM nv_nop WHERE ma_hs = $1 AND ma_nv = $2 ORDER BY id DESC LIMIT 1', [b.ma_hs, b.ma_nv])
  if (String(moiNhat.id) !== String(b.id)) return { code: 409, data: { message: 'Em đã nộp lại nhiệm vụ này. Hãy chấm trên bản mới nhất.' } }
  const { rows: [cu] } = await pool.query('SELECT id FROM danh_gia_nv WHERE nv_nop_id = $1 AND chi_bao = $2 ORDER BY id DESC LIMIT 1', [b.id, chiBao])
  const { rows: [moi] } = await pool.query(
    `INSERT INTO danh_gia_nv (nv_nop_id, chi_bao, muc, rubric_ban, li_do, gv, boi_canh, thay_the_cho) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id, chi_bao, muc, boi_canh, thoi_diem`, [b.id, chiBao, muc, rubric, liDo, user.id, b.so_goi_y > 0 ? 'CO_HO_TRO' : 'DOC_LAP', cu?.id ?? null])
  return { code: 201, data: { danh_gia: moi } }
}
