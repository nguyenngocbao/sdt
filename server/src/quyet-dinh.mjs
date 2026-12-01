/* G2 — học sinh quyết định với từng gợi ý. quyet_dinh_goi_y là append-only; dòng mới nhất là hiện hành. */
import { GOI_Y_HIEU_LUC } from './duyet-goi-y.mjs'

export const LUA_CHON = ['DUNG', 'DIEU_CHINH', 'KHONG_DUNG', 'CHUA']
export const LY_DO_NHANH = ['PHU_HOP_DU_LIEU', 'PHU_HOP_YEU_CAU', 'GIAI_QUYET_KHO_KHAN', 'KHONG_HOP_VAT_LIEU', 'CHUA_DU_MINH_CHUNG', 'CO_PHUONG_AN_KHAC', 'KHAC']
const DAI_TOI_DA = 1000
const MA_GUI_RE = /^[\w-]{8,64}$/

/** Quyết định hiện hành của từng gợi ý: Map goi_y_id → { lua_chon, ly_do_nhanh, ly_do, thoi_diem, so_lan_doi }. */
export async function quyetDinhHienHanh(pool, goiYIds) {
  const kq = new Map()
  if (!goiYIds.length) return kq
  const { rows } = await pool.query(
    `SELECT goi_y_id, lua_chon, ly_do_nhanh, ly_do, thoi_diem, count(*) OVER (PARTITION BY goi_y_id)::int AS so_dong,
            row_number() OVER (PARTITION BY goi_y_id ORDER BY id DESC)::int AS thu_tu
     FROM quyet_dinh_goi_y WHERE goi_y_id = ANY($1::bigint[])`, [goiYIds])
  for (const r of rows) if (r.thu_tu === 1) kq.set(String(r.goi_y_id), { lua_chon: r.lua_chon, ly_do_nhanh: r.ly_do_nhanh, ly_do: r.ly_do, thoi_diem: r.thoi_diem, so_lan_doi: r.so_dong - 1 })
  return kq
}

/** Trả { code, data }. Chỉ học sinh có gợi ý đó, và gợi ý đã tới em (GUI hoặc SUA). */
export async function ghiQuyetDinh(pool, user, goiYId, input) {
  if (user.vai_tro !== 'HOC_SINH' || !user.hoc_sinh_id) return { code: 403, data: { message: 'Chỉ học sinh quyết định về gợi ý của chính mình.' } }
  const lua = String(input.lua_chon ?? '')
  if (!LUA_CHON.includes(lua)) return { code: 400, data: { message: 'Lựa chọn không hợp lệ.' } }
  const lyDoNhanh = input.ly_do_nhanh == null || input.ly_do_nhanh === '' ? null : String(input.ly_do_nhanh)
  if (lyDoNhanh && !LY_DO_NHANH.includes(lyDoNhanh)) return { code: 400, data: { message: 'Lí do chọn nhanh không hợp lệ.' } }
  const lyDo = typeof input.ly_do === 'string' ? input.ly_do.trim() : ''
  if (lyDo.length > DAI_TOI_DA) return { code: 400, data: { message: `Lí do dài quá ${DAI_TOI_DA} ký tự.` } }
  if (['DIEU_CHINH', 'KHONG_DUNG'].includes(lua) && !lyDo) return { code: 400, data: { message: lua === 'KHONG_DUNG' ? 'Em hãy ghi vì sao không dùng gợi ý này.' : 'Em hãy ghi em điều chỉnh gợi ý như thế nào và vì sao.' } }
  const maGui = typeof input.ma_gui === 'string' && MA_GUI_RE.test(input.ma_gui) ? input.ma_gui : null

  const { rows: [g] } = await pool.query(`SELECT * FROM (${GOI_Y_HIEU_LUC}) x WHERE id = $1`, [goiYId])
  if (!g || g.ma_hs !== user.hoc_sinh_id || !['GUI', 'SUA'].includes(g.tt_hieu_luc)) return { code: 404, data: { message: 'Không tìm thấy gợi ý.' } }
  try {
    const { rows: [moi] } = await pool.query(
      `INSERT INTO quyet_dinh_goi_y (goi_y_id, ma_hs, lua_chon, ly_do_nhanh, ly_do, ma_gui) VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING lua_chon, ly_do_nhanh, ly_do, thoi_diem`, [goiYId, user.hoc_sinh_id, lua, lyDoNhanh, lyDo || null, maGui])
    return { code: 201, data: { quyet_dinh: moi, trung: false } }
  } catch (error) {
    if (error.code !== '23505' || !maGui) throw error
  }
  const hh = (await quyetDinhHienHanh(pool, [goiYId])).get(String(goiYId))
  return { code: 200, data: { quyet_dinh: hh, trung: true } }
}
