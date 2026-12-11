/* G10 — tổng quan của học sinh: radar 4 hợp phần, tỉ lệ nhiệm vụ có hỗ trợ, điểm cần chú ý, việc nên làm tiếp. */
import { trangThaiChiBao } from './danh-gia.mjs'
import { HOP_PHAN_NV, NV_DANH_MUC, chamTuKiem, tienDoCuaEm } from './nv.mjs'

/** Học sinh và giáo viên gọi "Bài 2", không gọi mã NV02 (cùng cách gọi ở giao diện: tenBai trong src/data/nv.ts). */
const tenBai = (ma) => `Bài ${ma.replace(/^NV0?/, '')}`
const XONG = new Set(['DA_NOP', 'DA_DUYET', 'CHO_DUYET'])   // đã nộp (kể cả đang chờ cô duyệt)

/** opts.choHocSinh: chỉ tính trên nhiệm vụ em thấy được (G17), để màn của em không lộ lộ trình. Giáo viên nhận đủ. */
export async function tongQuan(db, maHs, { choHocSinh = false } = {}) {
  const tdDu = await tienDoCuaEm(db, maHs)
  const td = choHocSinh ? { ...tdDu, nv: tdDu.nv.filter((x) => x.hien) } : tdDu
  const danhMuc = NV_DANH_MUC.filter((n) => td.nv.some((x) => x.ma === n.ma))
  const cb = await trangThaiChiBao(db, maHs)
  const truc = Object.entries(HOP_PHAN_NV).map(([ma, ten]) => {
    const nvs = danhMuc.filter((n) => n.hop_phan === ma)
    const nop = td.nv.filter((x) => nvs.some((n) => n.ma === x.ma) && XONG.has(x.trang_thai))
    const cham = cb.filter((c) => c.hop_phan === ma && c.muc !== null)
    const ho = nop.filter((x) => x.ho_tro === 'CO_HO_TRO').length
    return {
      ma, ten, ti_le_ai: nop.length ? Math.round((ho / nop.length) * 100) : null, tien_do: nvs.length ? Math.round((nop.length / nvs.length) * 100) / 100 : 0,
      muc_gv: cham.length ? Math.round((cham.reduce((s, c) => s + c.muc, 0) / cham.length) * 10) / 10 : null,
      so_chi_bao_cham: cham.length,
    }
  })
  const daNop = td.nv.filter((x) => XONG.has(x.trang_thai))
  const coHoTro = daNop.filter((x) => x.ho_tro === 'CO_HO_TRO').length
  const canhBao = []
  if (!td.khao_sat) canhBao.push({ loai: 'KHAO_SAT', muc: 'nhac', noi_dung: 'Em chưa làm khảo sát đầu vào. Làm xong, hệ thống sẽ chọn mức gợi ý phù hợp hơn với em.' })
  for (const x of td.nv) if (x.trang_thai === 'CAN_SUA') canhBao.push({ loai: 'CAN_SUA', muc: 'can_lam', ma_nv: x.ma, noi_dung: `${tenBai(x.ma)}: thầy cô đề nghị em sửa lại. ${x.nhan_xet ?? ''}`.trim() })
  const i = td.nv.map((x) => XONG.has(x.trang_thai))
  const cuoi = i.lastIndexOf(true)
  for (let k = 0; k < cuoi; k++) if (!i[k]) canhBao.push({ loai: 'BO_SOT', muc: 'nhac', ma_nv: td.nv[k].ma, noi_dung: `${tenBai(td.nv[k].ma)} chưa nộp trong khi em đã làm các nhiệm vụ sau nó.` })
  if (daNop.length >= 4 && coHoTro / daNop.length >= 0.7) canhBao.push({ loai: 'NHIEU_GOI_Y', muc: 'nhac', noi_dung: 'Phần lớn nhiệm vụ gần đây em dùng gợi ý. Lần sau thử tự làm một lượt trước khi mở gợi ý, em sẽ thấy mình làm được nhiều hơn mình nghĩ.' })
  const { rows } = await db.query(`SELECT DISTINCT ON (ma_nv) ma_nv, thoi_gian_giay, du_lieu FROM nv_nop WHERE ma_hs = $1 ORDER BY ma_nv, id DESC`, [maHs])
  for (const r of rows) {
    const n = NV_DANH_MUC.find((x) => x.ma === r.ma_nv)
    // Nộp nhanh hơn 1/5 thời lượng dự kiến: dấu hiệu làm lướt (chỉ là gợi ý để xem lại, không phải kết luận).
    if (n && r.thoi_gian_giay !== null && r.thoi_gian_giay < n.phut * 12) canhBao.push({ loai: 'LAM_NHANH', muc: 'nhac', ma_nv: n.ma, noi_dung: `${tenBai(n.ma)}: em nộp nhanh hơn nhiều so với thời lượng dự kiến (${n.phut} phút). Em xem lại phần giải thích nhé.` })
  }
  const { rows: moc } = await db.query('SELECT ma_nv, man, du_lieu FROM nv_moc WHERE ma_hs = $1', [maHs])
  const nv02 = moc.find((x) => x.ma_nv === 'NV02' && x.du_lieu.tk1 !== undefined)
  const tk = nv02 && chamTuKiem('NV02', nv02.du_lieu)
  const tuTin = rows.find((r) => r.ma_nv === 'NV01')?.du_lieu?.tu_tin_sau
  if (tk && tuTin >= 4 && tk.so_dung <= 1) canhBao.push({ loai: 'TU_TIN_LECH', muc: 'nhac', ma_nv: 'NV02', noi_dung: `Ở Bài 1 em tự tin ${tuTin}/5 nhưng tự kiểm Bài 2 đúng ${tk.so_dung}/${tk.tong}. Em nên xem lại phần gợi mở của Bài 2.` })
  const canCaiThien = cb.filter((c) => c.muc !== null && c.muc <= 2).sort((a, b) => a.muc - b.muc).slice(0, 3).map((c) => ({ chi_bao: c.chi_bao, muc: c.muc, li_do: c.li_do }))
  const tiep = td.nv.find((x) => x.trang_thai === 'CAN_SUA') ?? td.nv.find((x) => x.trang_thai === 'CHUA_NOP') ?? null
  return {
    truc, khao_sat: td.khao_sat, muc_ho_tro: td.muc_ho_tro,
    tien_do: { da_nop: daNop.length, tong: danhMuc.length, cho_duyet: td.nv.filter((x) => x.trang_thai === 'CHO_DUYET').length },
    ho_tro: { tu_lam: daNop.length - coHoTro, co_ho_tro: coHoTro, ti_le_ho_tro: daNop.length ? Math.round((coHoTro / daNop.length) * 100) : 0 },
    canh_bao: canhBao, can_cai_thien: canCaiThien, viec_tiep: tiep?.ma ?? null,
  }
}
