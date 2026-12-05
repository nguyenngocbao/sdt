/* G17 — Giáo viên mở từng nhiệm vụ cho cả lớp. Học sinh chỉ thấy nhiệm vụ đã mở (luật hiển thị ở tienDoCuaEm trong nv.mjs).
 * Mỗi lần mở/đóng là một dòng mới trong mo_bai (chỉ-thêm); dòng mới nhất của mỗi nhiệm vụ quyết định. */
import { baiMoCuaLop } from './chang.mjs'
import { NV_DANH_MUC, NV_THEO_MA, tienDoLop } from './nv.mjs'

/** Màn giáo viên: từng nhiệm vụ đang mở hay không, bao nhiêu em thấy được, bao nhiêu em đã nộp; nhiệm vụ nên mở tiếp. */
export async function duLieuMoBai(db, user) {
  if (!user.lop_id) return { code: 400, data: { message: 'Chưa chọn lớp.' } }
  const lop = await tienDoLop(db, user)
  const moLop = await baiMoCuaLop(db, user.lop_id)
  const bai = NV_DANH_MUC.map((n) => {
    const r = moLop.get(n.ma)
    const ds = lop.hoc_sinh.map((h) => h.nv.find((x) => x.ma === n.ma))
    return {
      ma: n.ma, ten: n.ten, noi_lam: n.noi_lam, phut: n.phut, can_gv_duyet: n.can_gv_duyet,
      mo: !!r?.mo, thoi_diem: r?.thoi_diem ?? null,
      so_hs: ds.length, so_thay: ds.filter((x) => x.hien).length, so_da_nop: ds.filter((x) => x.trang_thai !== 'CHUA_NOP').length,
    }
  })
  // Bài tiếp theo: nhiệm vụ đầu tiên chưa mở, đứng sau nhiệm vụ đã mở cuối cùng (hoặc NV01 nếu chưa mở bài nào).
  const cuoi = bai.map((b) => b.mo).lastIndexOf(true)
  const tiep = bai.slice(cuoi + 1).find((b) => !b.mo) ?? bai.find((b) => !b.mo) ?? null
  return { code: 200, data: { bai, tiep: tiep?.ma ?? null, so_dang_mo: bai.filter((b) => b.mo).length } }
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
