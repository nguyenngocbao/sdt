/* G17 — Giáo viên mở từng nhiệm vụ cho cả lớp. Học sinh chỉ thấy nhiệm vụ đã mở (luật hiển thị ở tienDoCuaEm trong nv.mjs).
 * Mỗi lần mở/đóng là một dòng mới trong mo_bai (chỉ-thêm); dòng mới nhất của mỗi nhiệm vụ quyết định. */
import { baiMoCuaLop, changCuaNv } from './chang.mjs'
import { CHANG } from './luat-chot.mjs'
import { NV_DANH_MUC, NV_THEO_MA, tienDoLop } from './nv.mjs'
import { baiTiepTheo, changMoCaLop, thongTinLop, tomTatChot } from './viec-can-lam.mjs'

/** Màn "Lộ trình bài" của giáo viên: từng nhiệm vụ đang mở hay không, bao nhiêu em thấy được, bao nhiêu em đã nộp; nhiệm vụ nên mở tiếp.
 *  G19: kèm từng chặng (mở cho cả lớp chưa, bao nhiêu em đã vào được) và tóm tắt các chốt, để vẽ timeline chặng → bài → chốt. */
export async function duLieuMoBai(db, user) {
  if (!user.lop_id) return { code: 400, data: { message: 'Chưa chọn lớp.' } }
  const lop = await tienDoLop(db, user)
  const moLop = await baiMoCuaLop(db, user.lop_id)
  const bai = NV_DANH_MUC.map((n) => {
    const r = moLop.get(n.ma)
    const ds = lop.hoc_sinh.map((h) => h.nv.find((x) => x.ma === n.ma))
    return {
      ma: n.ma, ten: n.ten, noi_lam: n.noi_lam, phut: n.phut, can_gv_duyet: n.can_gv_duyet, chang: changCuaNv(n.ma),
      mo: !!r?.mo, thoi_diem: r?.thoi_diem ?? null,
      so_hs: ds.length, so_thay: ds.filter((x) => x.hien).length, so_da_nop: ds.filter((x) => x.trang_thai !== 'CHUA_NOP').length,
    }
  })
  const tiep = baiTiepTheo(bai)
  const lopTt = await thongTinLop(db, user.lop_id)
  const caLop = await changMoCaLop(db, user.lop_id)
  const chang = CHANG.map((c) => ({
    so: c.so, ten: c.ten, nv: c.nv, chot: c.chot,
    mo_ca_lop: c.so === 1 || caLop.includes(c.so),
    // Em vào được chặng khi nhiệm vụ đầu của chặng không còn bị khoá theo chặng (đã chốt em ở chốt trước, hoặc mở cả lớp).
    so_em_mo: lop.hoc_sinh.filter((h) => !h.nv.find((x) => x.ma === c.nv[0])?.chua_mo_chang).length,
  }))
  const ap_dung_chot = lopTt?.che_do !== 'DOI_CHUNG'
  return { code: 200, data: {
    bai, tiep: tiep?.ma ?? null, so_dang_mo: bai.filter((b) => b.mo).length,
    lop: lopTt, si_so: lop.hoc_sinh.length, chang, ap_dung_chot,
    chot: ap_dung_chot ? await tomTatChot(db, lop.hoc_sinh.map((h) => h.ma)) : [],
  } }
}

/** input: { ma_nv, mo: true|false }. Bấm lại cùng trạng thái không ghi thêm dòng. */
export async function ghiMoBai(db, user, input) {
  const ma = String(input?.ma_nv ?? '')
  if (!NV_THEO_MA.get(ma)) return { code: 400, data: { message: 'Không có nhiệm vụ này.' } }
  if (typeof input?.mo !== 'boolean') return { code: 400, data: { message: 'Thiếu trạng thái mở hay đóng.' } }
  if (!user.lop_id) return { code: 400, data: { message: 'Chưa chọn lớp.' } }
  const hienTai = !!(await baiMoCuaLop(db, user.lop_id)).get(ma)?.mo
  if (hienTai === input.mo) return { code: 200, data: { ok: true, ma_nv: ma, mo: hienTai, da_co: true } }
  await db.query('INSERT INTO mo_bai (lop_id, ma_nv, mo, gv) VALUES ($1,$2,$3,$4)', [user.lop_id, ma, input.mo, user.id])
  return { code: 201, data: { ok: true, ma_nv: ma, mo: input.mo, da_co: false } }
}
