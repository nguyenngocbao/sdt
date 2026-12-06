/* G20 — Dữ liệu cho luồng giáo viên theo từng lớp: trang chủ (mọi lớp và việc cần làm), danh sách em theo một bài, bảng học sinh.
 * Chỉ đọc; trạng thái và số đếm luôn tính lại từ dữ liệu (không lưu). */
import { baiMoCuaLop, changCuaNv } from './chang.mjs'
import { CHI_BAO_NV } from './chi-bao.mjs'
import { trangThaiChiBao } from './danh-gia.mjs'
import { cacLopCuaToi } from './lop.mjs'
import { tinhDiem } from './luat-chot.mjs'
import { NV_DANH_MUC, NV_THEO_MA, hangChoDuyet, tienDoLop } from './nv.mjs'
import { viecCanLam } from './viec-can-lam.mjs'

/** Thứ tự gấp trên trang chủ: em bị chặn trước, rồi việc theo mốc, rồi chấm, rồi chuẩn bị tiết sau. */
const THU_TU_VIEC = { DUYET: 1, KET_QUA_PHAN: 2, CHAM: 3, MO_BAI: 4, THEM_HOC_SINH: 5 }
const chiBaoCuaNv = (ma) => Object.entries(CHI_BAO_NV).filter(([, m]) => m === ma).map(([c]) => c)

async function soEmDaNopTheoNv(db, lopId) {
  const { rows } = await db.query(
    'SELECT n.ma_nv, count(DISTINCT n.ma_hs)::int AS so FROM nv_nop n JOIN hoc_sinh h ON h.ma = n.ma_hs WHERE h.lop_id = $1 GROUP BY n.ma_nv', [lopId])
  return new Map(rows.map((r) => [r.ma_nv, r.so]))
}

/** Trang chủ giáo viên: mỗi lớp được thấy (quản trị: mọi lớp) và việc cần làm của tất cả các lớp, gấp nhất lên trước. */
export async function trangChu(db, user) {
  const cacLop = await cacLopCuaToi(db, user)
  const lop = [], viec = []
  for (const l of cacLop) {
    const v = (await viecCanLam(db, { ...user, lop_id: l.id })).data
    const moLop = await baiMoCuaLop(db, l.id)
    const daNop = await soEmDaNopTheoNv(db, l.id)
    const daMo = NV_DANH_MUC.filter((n) => moLop.get(n.ma)?.mo)
    const dangHoc = daMo.at(-1) ?? null
    const cua = { lop_id: l.id, lop_ten: l.ten }
    const viecLop = []
    for (const b of v.cho_duyet) viecLop.push({ ...cua, loai: 'DUYET', id: b.id, ma_hs: b.ma_hs, ho_ten: b.ho_ten, ma_nv: b.ma_nv, nop_lai: b.nop_lai })
    for (const c of v.chot.filter((x) => x.so_toi_luc > 0)) viecLop.push({ ...cua, loai: 'KET_QUA_PHAN', chot: c.chot, so_em: c.so_toi_luc, nv_moc: c.nv_moc })
    if (v.cho_cham.length) viecLop.push({ ...cua, loai: 'CHAM', so: v.cho_cham.length, ma_nv: [...new Set(v.cho_cham.map((c) => c.ma_nv))] })
    if (v.si_so === 0) viecLop.push({ ...cua, loai: 'THEM_HOC_SINH' })
    else if (!dangHoc && v.bai_mo.tiep) viecLop.push({ ...cua, loai: 'MO_BAI', ma_nv: v.bai_mo.tiep.ma, ten: v.bai_mo.tiep.ten, dau_tien: true })
    else if (dangHoc && v.bai_mo.tiep && (daNop.get(dangHoc.ma) ?? 0) >= v.si_so) viecLop.push({ ...cua, loai: 'MO_BAI', ma_nv: v.bai_mo.tiep.ma, ten: v.bai_mo.tiep.ten, dau_tien: false })
    viec.push(...viecLop)
    lop.push({
      id: l.id, ten: l.ten, nam_hoc: l.nam_hoc, che_do: l.che_do, si_so: v.si_so,
      bai_dang_hoc: dangHoc ? { ma: dangHoc.ma, ten: dangHoc.ten, chang: changCuaNv(dangHoc.ma), so_da_nop: daNop.get(dangHoc.ma) ?? 0 } : null,
      so_bai_mo: daMo.length, tong_bai: NV_DANH_MUC.length,
      so_viec: viecLop.length,
    })
  }
  viec.sort((a, b) => THU_TU_VIEC[a.loai] - THU_TU_VIEC[b.loai])
  return { code: 200, data: { lop, viec } }
}

/** Một bài của lớp đang chọn: thông tin bài và từng em (trạng thái bài, chỉ báo của bài, cô cần làm gì). Em cần cô lên đầu. */
export async function danhSachTheoBai(db, user, ma) {
  const nv = NV_THEO_MA.get(ma)
  if (!nv) return { code: 404, data: { message: 'Không có bài này.' } }
  if (!user.lop_id) return { code: 400, data: { message: 'Chưa chọn lớp.' } }
  const lop = await tienDoLop(db, user)
  const choDuyet = new Map((await hangChoDuyet(db, user)).hang.filter((b) => b.ma_nv === ma).map((b) => [b.ma_hs, String(b.id)]))
  const cb = chiBaoCuaNv(ma)
  const hocSinh = []
  for (const h of lop.hoc_sinh) {
    const x = h.nv.find((n) => n.ma === ma)
    const cham = cb.length ? (await trangThaiChiBao(db, h.ma)).filter((o) => o.ma_nv === ma).map((o) => ({ chi_bao: o.chi_bao, trang_thai: o.trang_thai, muc: o.muc })) : []
    const can_co = x.trang_thai === 'CHO_DUYET' ? 'DUYET' : cham.some((o) => o.trang_thai === 'CHO_GV') ? 'CHAM' : null
    hocSinh.push({
      ma: h.ma, ho_ten: h.ho_ten, nhom: h.nhom, trang_thai: x.trang_thai, dang_lam: x.dang_lam, hien: x.hien,
      ho_tro: x.ho_tro, so_goi_y: x.so_goi_y, so_lan_nop: x.so_lan_nop, nop_id: choDuyet.get(h.ma) ?? null, cham, can_co,
    })
  }
  hocSinh.sort((a, b) => (a.can_co ? 0 : 1) - (b.can_co ? 0 : 1))
  const r = (await baiMoCuaLop(db, user.lop_id)).get(ma)
  return {
    code: 200,
    data: {
      bai: { ma, ten: nv.ten, noi_lam: nv.noi_lam, phut: nv.phut, can_gv_duyet: nv.can_gv_duyet, chang: changCuaNv(ma), mo: !!r?.mo, thoi_diem: r?.mo ? r.thoi_diem : null, chi_bao: cb },
      hoc_sinh: hocSinh,
    },
  }
}

/** Bảng học sinh của lớp đang chọn: số bài đã làm, điểm từng phần, việc cô cần làm với em (bài chờ duyệt, chỉ báo chờ chấm). */
export async function bangHocSinh(db, user) {
  if (!user.lop_id) return { code: 400, data: { message: 'Chưa chọn lớp.' } }
  const lop = await tienDoLop(db, user)
  const choDuyet = (await hangChoDuyet(db, user)).hang
  const hocSinh = []
  for (const h of lop.hoc_sinh) {
    const cb = await trangThaiChiBao(db, h.ma)
    hocSinh.push({
      ma: h.ma, ho_ten: h.ho_ten, nhom: h.nhom,
      da_lam: h.nv.filter((x) => x.trang_thai !== 'CHUA_NOP').length,
      diem: tinhDiem(cb),
      duyet: choDuyet.filter((b) => b.ma_hs === h.ma).map((b) => b.ma_nv),
      cham: cb.filter((o) => o.trang_thai === 'CHO_GV').map((o) => ({ chi_bao: o.chi_bao, ma_nv: o.ma_nv })),
    })
  }
  return { code: 200, data: { tong_bai: NV_DANH_MUC.length, hoc_sinh: hocSinh } }
}
