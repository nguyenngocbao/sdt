/* G19 — Việc cần làm của giáo viên ở lớp đang chọn: bài chờ duyệt, chỉ báo chờ chấm, chốt đã tới lúc, bài đang mở.
 * Chỉ đọc và đếm lại từ dữ liệu sẵn có (không lưu gì); dùng cho trang "Hôm nay", hàng chờ chấm và số đếm trên menu. */
import { baiMoCuaLop } from './chang.mjs'
import { trangThaiChiBao } from './danh-gia.mjs'
import { CHANG, CHOT, TEN_CHOT } from './luat-chot.mjs'
import { NV_DANH_MUC, hangChoDuyet, hocSinhCuaLop } from './nv.mjs'

/** Nhiệm vụ mà khi em đã nộp thì chốt đó tới lúc: chốt nhanh sau NV02 (tự kiểm lần đầu), chốt chặng sau nhiệm vụ cuối của chặng. */
export const NV_TOI_LUC_CHOT = { NHANH: 'NV02', ...Object.fromEntries(CHANG.map((c) => [c.chot, c.nv.at(-1)])) }

/** Bài nên mở tiếp: nhiệm vụ đầu tiên chưa mở, đứng sau nhiệm vụ đã mở cuối cùng (hoặc bài chưa mở đầu tiên). */
export function baiTiepTheo(bai) {
  const cuoi = bai.map((b) => b.mo).lastIndexOf(true)
  return bai.slice(cuoi + 1).find((b) => !b.mo) ?? bai.find((b) => !b.mo) ?? null
}

export async function thongTinLop(db, lopId) {
  const { rows: [l] } = await db.query('SELECT id, ten, che_do FROM lop_hoc WHERE id = $1', [lopId])
  return l ?? null
}

export async function changMoCaLop(db, lopId) {
  const { rows } = await db.query('SELECT chang FROM mo_chang WHERE lop_id = $1 ORDER BY chang', [lopId])
  return rows.map((r) => r.chang)
}

/** Mỗi chốt: số em đã chốt, số em đã nộp nhiệm vụ mốc nhưng chưa được chốt (tới lúc chốt). */
export async function tomTatChot(db, dsMa) {
  const { rows: qd } = await db.query('SELECT DISTINCT ma_hs, chot FROM quyet_dinh_nhanh WHERE ma_hs = ANY($1)', [dsMa])
  const { rows: nop } = await db.query('SELECT DISTINCT ma_hs, ma_nv FROM nv_nop WHERE ma_hs = ANY($1)', [dsMa])
  const daChot = new Set(qd.map((r) => `${r.ma_hs}|${r.chot}`)), daNop = new Set(nop.map((r) => `${r.ma_hs}|${r.ma_nv}`))
  return CHOT.map((chot) => {
    const nv = NV_TOI_LUC_CHOT[chot]
    return {
      chot, ten: TEN_CHOT[chot], nv_moc: nv,
      so_da_chot: dsMa.filter((m) => daChot.has(`${m}|${chot}`)).length,
      so_toi_luc: dsMa.filter((m) => !daChot.has(`${m}|${chot}`) && daNop.has(`${m}|${nv}`)).length,
    }
  })
}

export async function viecCanLam(db, user) {
  if (!user.lop_id) return { code: 400, data: { message: 'Chưa chọn lớp.' } }
  const lop = await thongTinLop(db, user.lop_id)
  if (!lop) return { code: 404, data: { message: 'Không tìm thấy lớp.' } }
  const ds = await hocSinhCuaLop(db, user.lop_id)

  const cho_duyet = (await hangChoDuyet(db, user)).hang.map((b) => ({ id: String(b.id), ma_hs: b.ma_hs, ho_ten: b.ho_ten, ma_nv: b.ma_nv, thoi_diem: b.thoi_diem, nop_lai: !!b.thay_the_cho }))

  const cho_cham = []
  for (const h of ds) {
    for (const o of await trangThaiChiBao(db, h.ma)) {
      if (o.trang_thai === 'CHO_GV') cho_cham.push({ ma_hs: h.ma, ho_ten: h.ho_ten, chi_bao: o.chi_bao, ma_nv: o.ma_nv, cham_lai: o.muc_ban_cu !== null })
    }
  }

  const moLop = await baiMoCuaLop(db, user.lop_id)
  const bai = NV_DANH_MUC.map((n) => ({ ma: n.ma, ten: n.ten, mo: !!moLop.get(n.ma)?.mo }))
  const tiep = baiTiepTheo(bai)
  const ap_dung_chot = lop.che_do !== 'DOI_CHUNG'

  return {
    code: 200,
    data: {
      lop, si_so: ds.length, cho_duyet, cho_cham,
      bai_mo: { so_dang_mo: bai.filter((b) => b.mo).length, tong: bai.length, tiep: tiep ? { ma: tiep.ma, ten: tiep.ten } : null },
      ap_dung_chot, chot: ap_dung_chot ? await tomTatChot(db, ds.map((h) => h.ma)) : [],
      chang_da_mo: await changMoCaLop(db, user.lop_id),
    },
  }
}
