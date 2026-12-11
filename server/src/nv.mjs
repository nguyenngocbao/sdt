/* G11 — 12 nhiệm vụ của KHBD "Cầu giấy chịu lực". Nội dung từng màn ở nv-man.mjs; tệp này lo luật: kiểm bài, nháp, mốc khoá, gợi ý, điều kiện mở, duyệt.
 * Thời lượng là dự kiến để tính ngưỡng gợi ý; chỉnh cho khớp KHBD trước khi chạy thực nghiệm. */
import { createHash } from 'node:crypto'
import { banDuocPhan, congBoCuaLop, gopYNhan } from './lop-nv.mjs'
import { baiMoCuaLop, changBiKhoa, changCuaNv, changMoCuaEm } from './chang.mjs'
import { CHANG } from './luat-chot.mjs'
import { CAU_TU_KIEM, HOP_PHAN_NV, NV_MAN, THACH_THUC, truongCua } from './nv-man.mjs'


export { HOP_PHAN_NV }
export const NV_DANH_MUC = NV_MAN.map((n) => ({ ...n, nhom: false, truong: truongCua(n) }))
export const NV_THEO_MA = new Map(NV_DANH_MUC.map((n) => [n.ma, n]))

/* ── Mức hỗ trợ và ngưỡng gợi ý (thích ứng) ─────────────────────────────────
 * Gợi ý chỉ mở sau khi học sinh đã tự thử một lượt VÀ đã qua một phần thời lượng của nhiệm vụ.
 * Phần thời lượng = TI_LE_NGUONG; hệ số theo mức: NHIEU mở sớm, IT mở muộn. Các số này là giả thuyết, đổi ở đây. */
export const TI_LE_NGUONG = 0.45
export const HE_SO_MUC = { NHIEU: 0.6, VUA: 1, IT: 1.3 }
const THU_TU_MUC = ['IT', 'VUA', 'NHIEU']

export function mucHoTro(khaoSat, soLanCanSua) {
  let m = khaoSat?.muc_ho_tro_ban_dau ?? 'VUA'
  const TEN = { NHIEU: 'sớm', VUA: 'vừa phải', IT: 'muộn' }
  const ly = [khaoSat ? `Theo khảo sát đầu vào, gợi ý nên mở ${TEN[m]}.` : 'Chưa làm khảo sát nên gợi ý mở vừa phải.']
  if (soLanCanSua >= 1 && m !== 'NHIEU') { m = THU_TU_MUC[THU_TU_MUC.indexOf(m) + 1]; ly.push('Có nhiệm vụ thầy cô cần em sửa lại nên tăng một mức hỗ trợ.') }
  return { muc: m, ly_do: ly }
}
export const nguongGoiYPhut = (nv, muc) => Math.round(nv.phut * TI_LE_NGUONG * HE_SO_MUC[muc] * 10) / 10

/* ── Kiểm tra bài nộp ───────────────────────────────────────────────────────── */
const ANH_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/
export const TOI_DA_BYTE_ANH = 450_000, TOI_DA_TONG_ANH = 4_000_000

const trongGiaTri = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0)
/** Ô có điều kiện: neu {khoa, bang} = chỉ cần khi ô kia bằng giá trị; {khoa, khac} = chỉ cần khi ô kia khác giá trị. */
export const dangCan = (t, dl) => !t.neu || (t.neu.bang !== undefined ? dl[t.neu.khoa] === t.neu.bang : dl[t.neu.khoa] !== t.neu.khac)

function kiemDong(t, dong) {
  if (!dong || typeof dong !== 'object') return null
  const ra = {}
  for (const c of t.cot) {
    const v = dong[c.khoa]
    if (trongGiaTri(v)) { if (c.tuy_chon) continue; return null }
    if (c.loai === 'so') { const n = Number(v); if (!Number.isFinite(n) || n < 0 || n > c.max) return null; ra[c.khoa] = n }
    else if (c.loai === 'chon') { if (!c.lua_chon.includes(v)) return null; ra[c.khoa] = v }
    else ra[c.khoa] = String(v).trim().slice(0, 200)
  }
  return ra
}

/** Kiểm giá trị một ô. Trả { gt } hoặc { loi }; { } nghĩa là bỏ trống và được phép (khi mot_phan hoặc ô tuỳ chọn). */
function kiemO(t, v, batBuoc) {
  if (trongGiaTri(v)) return batBuoc ? { loi: `Còn thiếu: ${t.nhan}.` } : {}
  if (t.loai === 'van_ban') { const s = String(v).trim(); return s.length > t.toi_da ? { loi: `"${t.nhan}" quá dài.` } : { gt: s } }
  if (t.loai === 'so') { const n = Number(v); return !Number.isFinite(n) || n < t.min || n > t.max ? { loi: `"${t.nhan}" phải từ ${t.min} đến ${t.max}.` } : { gt: n } }
  if (t.loai === 'chon') return t.lua_chon.includes(v) ? { gt: v } : { loi: `"${t.nhan}": lựa chọn không hợp lệ.` }
  if (t.loai === 'bang') {
    if (!Array.isArray(v) || v.length > t.toi_da_dong) return { loi: `"${t.nhan}": tối đa ${t.toi_da_dong} dòng.` }
    const ds = v.map((d) => kiemDong(t, d))
    return ds.some((d) => !d) ? { loi: `"${t.nhan}": có dòng còn thiếu hoặc sai số liệu.` } : { gt: ds }
  }
  return { loi: 'Loại ô không hỗ trợ.' }
}

/** motPhan = true: chỉ kiểm định dạng (dùng cho nháp và mốc khoá), không bắt đủ ô. */
export function kiemBaiNop(nv, input, { motPhan = false, chiKhoa = null } = {}) {
  const dl = input?.du_lieu ?? {}, ds = input?.anh ?? {}
  const du_lieu = {}, anhRa = []
  let tong = 0
  for (const t of nv.truong) {
    if (chiKhoa && !chiKhoa.has(t.khoa)) continue
    const batBuoc = !motPhan && !t.tuy_chon && dangCan(t, dl)
    if (t.loai === 'anh') {
      const arr = Array.isArray(ds[t.khoa]) ? ds[t.khoa] : []
      if (arr.length > (t.toi_da_anh ?? 1)) return { loi: `"${t.nhan}": tối đa ${t.toi_da_anh ?? 1} ảnh.` }
      for (const s of arr) {
        if (typeof s !== 'string' || !ANH_RE.test(s)) return { loi: 'Ảnh phải là JPEG, PNG hoặc WebP.' }
        if (s.length > TOI_DA_BYTE_ANH) return { loi: 'Một ảnh quá lớn; hãy chụp nhỏ lại.' }
        tong += s.length; anhRa.push({ khoa: t.khoa, data_url: s })
      }
      if (!arr.length && batBuoc) return { loi: `Còn thiếu: ${t.nhan}.`, khoa: t.khoa }
      continue
    }
    if (!dangCan(t, dl)) continue
    const r = kiemO(t, dl[t.khoa], batBuoc)
    if (r.loi) return { loi: r.loi, khoa: t.khoa }
    if (r.gt !== undefined) du_lieu[t.khoa] = r.gt
  }
  if (tong > TOI_DA_TONG_ANH) return { loi: 'Tổng dung lượng ảnh quá lớn.' }
  return { du_lieu, anh: anhRa }
}

/* ── Mốc khoá: giữ bản đầu, không ghi đè ──────────────────────────────────── */
export async function mocCuaEm(db, maHs, ma) {
  const { rows } = await db.query('SELECT man, du_lieu, anh, thoi_diem FROM nv_moc WHERE ma_hs = $1 AND ma_nv = $2 ORDER BY man', [maHs, ma])
  return rows
}
/** Khoá lưu mốc của một màn: mặc định là chỉ số màn; `man.moc` giữ khoá cũ khi gộp màn (G30) để mốc đã lưu vẫn khớp. */
export const khoaMoc = (n, i) => n.man[i].moc ?? i
// NV04 khoá luôn 5 câu tự kiểm ở các màn trước, vì phản hồi chỉ mở sau lần gửi này.
export const khoaCuaMan = (n, i) => [...n.man[i].khoi.filter((b) => b.k === 'truong'), ...(n.ma === 'NV04' ? n.truong.filter((t) => t.tu_kiem) : [])].map((b) => b.khoa)
/** Giá trị ở mốc luôn thắng giá trị gửi sau: bản đầu không sửa được. */
function apMoc(input, moc) {
  const du_lieu = { ...(input?.du_lieu ?? {}) }, anh = { ...(input?.anh ?? {}) }
  for (const x of moc) {
    Object.assign(du_lieu, x.du_lieu)
    for (const a of x.anh) anh[a.khoa] = x.anh.filter((i) => i.khoa === a.khoa).map((i) => i.data_url)
  }
  return { ...input, du_lieu, anh }
}

export async function luuMoc(db, user, ma, input) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  const i = Number(input?.man)
  if (!Number.isInteger(i) || !n.man[i]?.khoa) return { code: 400, data: { message: 'Màn này không có mốc cần lưu.' } }
  const chan = await chanMo(db, user.hoc_sinh_id, n)
  if (chan) return chan
  const kM = khoaMoc(n, i)
  const cu = (await mocCuaEm(db, user.hoc_sinh_id, ma)).find((x) => x.man === kM)
  if (cu) return { code: 200, data: { ok: true, da_co: true, moc: cu } }
  const chiKhoa = new Set(khoaCuaMan(n, i))
  const k = kiemBaiNop(n, input, { chiKhoa })
  if (k.loi) return { code: 400, data: { message: k.loi, khoa: k.khoa } }
  // Bảng có RULE chỉ-thêm nên không dùng được ON CONFLICT; trùng khoá = đã có mốc.
  try { await db.query('INSERT INTO nv_moc (ma_hs, ma_nv, man, du_lieu, anh) VALUES ($1,$2,$3,$4,$5)', [user.hoc_sinh_id, ma, kM, k.du_lieu, JSON.stringify(k.anh)]) }
  catch (e) { if (e?.code !== '23505') throw e }
  return { code: 201, data: { ok: true, moc: (await mocCuaEm(db, user.hoc_sinh_id, ma)).find((x) => x.man === kM) } }
}

/* ── Bản nháp tự lưu ──────────────────────────────────────────────────────── */
export async function luuNhap(db, user, ma, input) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  const man = Number(input?.man)
  if (!Number.isInteger(man) || man < 0 || man >= n.man.length) return { code: 400, data: { message: 'Màn không hợp lệ.' } }
  const dl = input?.du_lieu ?? {}, anh = input?.anh ?? {}
  if (typeof dl !== 'object' || typeof anh !== 'object' || JSON.stringify(dl).length > 60_000 || JSON.stringify(anh).length > TOI_DA_TONG_ANH) return { code: 400, data: { message: 'Bản nháp quá lớn.' } }
  await db.query(
    `INSERT INTO nv_nhap (ma_hs, ma_nv, man, du_lieu, anh) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (ma_hs, ma_nv) DO UPDATE SET man = EXCLUDED.man, du_lieu = EXCLUDED.du_lieu, anh = EXCLUDED.anh, thoi_diem = now()`,
    [user.hoc_sinh_id, ma, man, dl, anh])
  return { code: 200, data: { ok: true } }
}
async function nhapCuaEm(db, maHs, ma) {
  const { rows: [r] } = await db.query('SELECT man, du_lieu, anh, thoi_diem FROM nv_nhap WHERE ma_hs = $1 AND ma_nv = $2', [maHs, ma])
  return r ?? null
}

/* ── Điều kiện mở: nhiệm vụ sau chỉ mở khi giáo viên đã duyệt nhiệm vụ trước ── */
async function chanMo(db, maHs, n) {
  const khoaChang = await changBiKhoa(db, maHs, n.ma)
  if (khoaChang) return khoaChang
  if (!n.can_truoc) return null
  const truoc = NV_THEO_MA.get(n.can_truoc)
  const b = moiNhat(await cacBaiNopCuaEm(db, maHs), truoc.ma)
  if (trangThaiNv(truoc, b) === 'DA_DUYET') return null
  return { code: 423, data: { message: `Nhiệm vụ này mở khi thầy cô đã duyệt ${truoc.ma}.`, ma: 'CHUA_MO', can_truoc: truoc.ma } }
}

/* ── Gợi mở theo đúng chỗ còn vướng (luật, không sinh đáp án) ─────────────── */
const boDau = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
export function goiMoGiaThuyet(vanBan) {
  const s = boDau(vanBan)
  if (!/(luong|so to|cung giay|bao nhieu giay|nhieu giay|it giay)/.test(s)) return { vuong: 'Chưa đối chiếu lượng giấy', cau: 'Hai mẫu có dùng cùng lượng giấy không?' }
  if (!/(hinh|gap|nep|ong|hop|ket cau|dang|phang)/.test(s)) return { vuong: 'Chưa xét hình dạng kết cấu', cau: 'Hình dạng hai mẫu khác nhau ở đâu?' }
  if (!/(dieu kien|nhip|dat tai|cung cach|giong nhau|cong bang)/.test(s)) return { vuong: 'Chưa xét điều kiện thử', cau: 'Cần giữ những điều kiện nào giống nhau để so sánh công bằng?' }
  return { vuong: null, cau: 'Em đã nhắc tới lượng giấy, hình dạng và điều kiện thử. Chi tiết nào em nhìn thấy làm bằng chứng mạnh nhất?' }
}
/** Chấm tự kiểm trên mốc đầu; chỉ trả đúng/sai và câu hỏi gợi mở, không trả đáp án. */
export function chamTuKiem(ma, du_lieu) {
  const ds = CAU_TU_KIEM[ma]
  if (!ds || !ds.every((c) => du_lieu[c.khoa] !== undefined)) return null
  const cau = ds.map((c) => ({ khoa: c.khoa, cau: c.cau, dung: du_lieu[c.khoa] === c.lua_chon[c.dung], goi_y: du_lieu[c.khoa] === c.lua_chon[c.dung] ? null : c.goi_y }))
  return { so_dung: cau.filter((c) => c.dung).length, tong: ds.length, cau }
}
const mocGop = (moc) => moc.reduce((a, x) => ({ ...a, ...x.du_lieu }), {})
/** NV04 gửi lần đầu ở một mốc, còn 5 câu tự kiểm ở các màn trước: chấm trên nháp + mốc, chỉ sau khi đã có mốc gửi bài. */
function tuKiemCuaLuot(n, moc, nhap, bai) {
  if (!CAU_TU_KIEM[n.ma]) return null
  const iGui = n.man.findIndex((x) => x.khoa)
  if (iGui < 0 || !moc.some((x) => x.man === khoaMoc(n, iGui))) return null
  return chamTuKiem(n.ma, { ...(bai?.du_lieu ?? {}), ...(nhap?.du_lieu ?? {}), ...mocGop(moc) })
}

/* ── Gợi ý thử thách vòng 2 theo hồ sơ riêng (đề xuất, không chọn thay) ───── */
export function deXuatThachThuc(nv08, nv09) {
  const muc = nv08?.du_lieu?.cac_muc ?? []
  const onDinh = muc.filter((d) => d.du_gio === 'Có').map((d) => d.tai)
  const caoNhat = onDinh.length ? Math.max(...onDinh) : 0
  const hong = muc.find((d) => d.hien_tuong === 'Bong mối nối' || d.hien_tuong === 'Lệch')
  if (hong) return { chon: THACH_THUC[0], li_do: `Ở mức ${hong.tai} g em ghi hiện tượng "${hong.hien_tuong}".` }
  if (muc.some((d) => d.hien_tuong === 'Võng')) return { chon: THACH_THUC[1], li_do: `Cầu bị võng; tải ổn định cao nhất em ghi là ${caoNhat} g.` }
  if (nv09?.du_lieu?.tu_rb_on_dinh && nv09.du_lieu.tu_rb_on_dinh !== 'Đạt tốt') return { chon: THACH_THUC[2], li_do: `Em tự đánh giá độ ổn định ở mức "${nv09.du_lieu.tu_rb_on_dinh}".` }
  return { chon: THACH_THUC[3], li_do: muc.length ? `Chưa thấy dấu hiệu hỏng rõ; có thể giữ tải ${caoNhat} g với ít vật liệu hơn.` : 'Hồ sơ chưa có số liệu thử tải.' }
}

/* ── Xáo lựa chọn tự kiểm ───────────────────────────────────────────────────
 * Đáp án đúng đứng đầu trong danh mục nên phải xáo trước khi gửi cho học sinh. Thứ tự cố định theo từng em (không đổi khi
 * tải lại trang). Bài lưu bằng chữ của lựa chọn nên cách chấm không đổi. */
const bam = (...x) => createHash('sha256').update(x.join('|')).digest('hex')
const xaoO = (maHs, ma, t) => (t.tu_kiem ? { ...t, lua_chon: [...t.lua_chon].sort((a, b) => bam(maHs, ma, t.khoa, a).localeCompare(bam(maHs, ma, t.khoa, b))) } : t)
export function nvChoEm(n, maHs) {
  if (!CAU_TU_KIEM[n.ma]) return n
  return { ...n, truong: n.truong.map((t) => xaoO(maHs, n.ma, t)), man: n.man.map((m) => ({ ...m, khoi: m.khoi.map((b) => xaoO(maHs, n.ma, b)) })) }
}

/* ── Trạng thái một nhiệm vụ của một học sinh ───────────────────────────────── */
export async function cacBaiNopCuaEm(db, maHs) {
  const { rows } = await db.query(
    `SELECT n.id, n.ma_nv, n.du_lieu, n.anh, n.thay_the_cho, n.so_goi_y, n.thoi_gian_giay, n.nhap_ho, n.thoi_diem,
            d.quyet_dinh, d.nhan_xet, d.thoi_diem AS thoi_diem_duyet
     FROM nv_nop n LEFT JOIN nv_duyet d ON d.nv_nop_id = n.id WHERE n.ma_hs = $1 ORDER BY n.id`, [maHs])
  return rows
}
export const moiNhat = (rows, ma) => rows.filter((r) => r.ma_nv === ma).at(-1) ?? null

export function trangThaiNv(nv, bai) {
  if (!bai) return 'CHUA_NOP'
  if (!nv.can_gv_duyet) return 'DA_NOP'
  return bai.quyet_dinh ?? 'CHO_DUYET'   // CHO_DUYET | DA_DUYET | CAN_SUA
}

export async function khaoSatMoiNhat(db, maHs) {
  const { rows: [k] } = await db.query('SELECT phien_ban, diem, muc_ho_tro_ban_dau, thoi_diem FROM khao_sat_dau_vao WHERE ma_hs = $1 ORDER BY id DESC LIMIT 1', [maHs])
  return k ?? null
}

async function suKienCuaNv(db, maHs, ma, tuId = 0) {
  const { rows } = await db.query('SELECT loai, thoi_diem FROM nv_su_kien WHERE ma_hs = $1 AND ma_nv = $2 AND id > $3 ORDER BY id', [maHs, ma, tuId])
  return rows
}
/** id sự kiện cuối cùng trước lần nộp mới nhất — để mỗi lượt làm tính lại từ đầu. */
async function moLuotLam(db, maHs, ma, bai) {
  if (!bai) return 0
  const { rows: [r] } = await db.query('SELECT coalesce(max(id),0) AS id FROM nv_su_kien WHERE ma_hs = $1 AND ma_nv = $2 AND thoi_diem <= $3', [maHs, ma, bai.thoi_diem])
  return Number(r.id)
}

export async function tienDoCuaEm(db, maHs) {
  const rows = await cacBaiNopCuaEm(db, maHs)
  const ks = await khaoSatMoiNhat(db, maHs)
  const soCanSua = rows.filter((r) => r.quyet_dinh === 'CAN_SUA').length
  const muc = mucHoTro(ks, soCanSua)
  const { rows: [h] } = await db.query('SELECT h.nhom, h.lop_id, l.che_do FROM hoc_sinh h LEFT JOIN lop_hoc l ON l.id = h.lop_id WHERE h.ma = $1', [maHs])
  const { rows: nhap } = await db.query('SELECT ma_nv FROM nv_nhap WHERE ma_hs = $1', [maHs])
  const { rows: batDau } = await db.query("SELECT DISTINCT ma_nv FROM nv_su_kien WHERE ma_hs = $1 AND loai = 'BAT_DAU'", [maHs])
  const cm = await changMoCuaEm(db, maHs)
  const moLop = await baiMoCuaLop(db, h?.lop_id)
  const nv = NV_DANH_MUC.map((n) => {
    const b = moiNhat(rows, n.ma)
    const truoc = n.can_truoc ? NV_THEO_MA.get(n.can_truoc) : null
    const chang = changCuaNv(n.ma)
    const choDuyetTruoc = !!truoc && trangThaiNv(truoc, moiNhat(rows, truoc.ma)) !== 'DA_DUYET'
    const lopMo = !!moLop.get(n.ma)?.mo
    // G17: em thấy nhiệm vụ khi đã từng làm nó, hoặc cô đã mở cho lớp + chặng đã mở cho em + bài trước cần duyệt đã duyệt.
    const daLam = !!b || nhap.some((x) => x.ma_nv === n.ma) || batDau.some((x) => x.ma_nv === n.ma)
    const hien = daLam || (lopMo && cm.mo[chang] && !choDuyetTruoc)
    return { ma: n.ma, chang, hien, lop_mo: lopMo, chua_mo_chang: !cm.mo[chang], dang_lam: nhap.some((x) => x.ma_nv === n.ma), chua_mo: !lopMo || !cm.mo[chang] || choDuyetTruoc, so_goi_y: b?.so_goi_y ?? 0, trang_thai: trangThaiNv(n, b), bai_id: b?.id ?? null, ho_tro: b ? (b.so_goi_y > 0 ? 'CO_HO_TRO' : 'TU_LAM') : null, so_lan_nop: rows.filter((r) => r.ma_nv === n.ma).length, nhan_xet: b?.nhan_xet ?? null, thoi_gian_giay: b?.thoi_gian_giay ?? null }
  })
  const chang = CHANG.map((c) => ({ so: c.so, ten: c.ten, nv: c.nv, mo: cm.mo[c.so], nguon: cm.nguon[c.so] }))
  return { nv, chang, khao_sat: ks, muc_ho_tro: muc, nhom: h?.nhom ?? null, lop_id: h?.lop_id ?? null, goi_y_bat: h?.che_do !== 'DOI_CHUNG' }
}

/** G17 — Tiến độ học sinh được xem: chỉ nhiệm vụ em thấy được, không lộ tên chặng hay nhiệm vụ chưa mở. */
export async function tienDoChoEm(db, maHs) {
  const { chang: _chang, ...td } = await tienDoCuaEm(db, maHs)
  return { ...td, nv: td.nv.filter((x) => x.hien) }
}
export async function nvHienChoEm(db, maHs, ma) {
  return !!(await tienDoCuaEm(db, maHs)).nv.find((x) => x.ma === ma)?.hien
}
/** Danh mục nhiệm vụ học sinh được tải: chỉ những nhiệm vụ em thấy. */
export async function danhMucChoEm(db, maHs) {
  const thay = new Set((await tienDoCuaEm(db, maHs)).nv.filter((x) => x.hien).map((x) => x.ma))
  return NV_DANH_MUC.filter((n) => thay.has(n.ma))
}

const boGoiY = (tk, bat) => (tk && !bat ? { ...tk, cau: tk.cau.map((c) => ({ ...c, goi_y: null })) } : tk)

export async function chiTietNv(db, user, ma) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  const maHs = user.hoc_sinh_id
  const rows = await cacBaiNopCuaEm(db, maHs)
  const b = moiNhat(rows, ma)
  const td = await tienDoCuaEm(db, maHs)
  const luot = await moLuotLam(db, maHs, ma, b)
  const sk = await suKienCuaNv(db, maHs, ma, luot)
  const batDau = sk.find((x) => x.loai === 'BAT_DAU')?.thoi_diem ?? null
  const nguong = nguongGoiYPhut(n, td.muc_ho_tro.muc)
  const moc = await mocCuaEm(db, maHs, ma)
  const nhap = await nhapCuaEm(db, maHs, ma)
  // Dữ liệu các nhiệm vụ trước mà các màn cần xem lại (chỉ của chính em).
  const canMa = [...new Set(n.man.flatMap((x) => x.khoi).filter((k) => k.k === 'xem' && k.ma).map((k) => k.ma))]
  if (n.man.some((x) => x.khoi.some((k) => k.k === 'so_sanh_lan'))) canMa.push('NV08', 'NV11B')
  const lien_quan = {}
  for (const m of new Set(canMa)) {
    const x = moiNhat(rows, m)
    if (x) lien_quan[m] = { du_lieu: x.du_lieu, anh: x.anh }
    else if (m === ma) lien_quan[m] = null
  }
  const de_xuat = n.man.some((x) => x.khoi.some((k) => k.k === 'de_xuat')) ? deXuatThachThuc(moiNhat(rows, 'NV08'), moiNhat(rows, 'NV09')) : null
  const chan = await chanMo(db, maHs, n)
  const gt = mocGop(moc).gia_thuyet
  const goiMo = gt && td.goi_y_bat ? goiMoGiaThuyet(gt) : null
  if (goiMo) await ghiDaGoiMo(db, maHs, ma, goiMo)
  const co = (loai) => n.man.some((x) => x.khoi.some((k) => k.k === loai))
  const ban_hoc = co('ban_hoc') ? await banDuocPhan(db, maHs, ma) : null
  const gop_y = co('gop_y_nhan') ? await gopYNhan(db, maHs, ma) : []
  let chot = null
  if (co('chot') || co('hai_du_doan')) {
    const { rows: [h] } = await db.query('SELECT lop_id FROM hoc_sinh WHERE ma = $1', [maHs])
    chot = (await congBoCuaLop(db, h.lop_id, ma))?.noi_dung ?? null
  }
  return { code: 200, data: {
    ban_hoc: ban_hoc && { san_pham: ban_hoc.san_pham, da_gui: ban_hoc.da_gui }, gop_y: gop_y.map((x) => x.noi_dung), cong_bo: chot,
    nv: nvChoEm(n, maHs), trang_thai: trangThaiNv(n, b), bai_nop: b, nhap: nhap && (!b || nhap.thoi_diem > b.thoi_diem) ? nhap : null, moc, lien_quan,
    // Lớp đối chứng: vẫn thấy đúng/sai nhưng không nhận câu gợi mở hay đề xuất nào.
    chua_mo: chan ? chan.data.message : null, tu_kiem: boGoiY(tuKiemCuaLuot(n, moc, nhap, b), td.goi_y_bat),
    goi_mo: goiMo, de_xuat: td.goi_y_bat ? de_xuat : null,
    goi_y: { bat: td.goi_y_bat, muc: td.muc_ho_tro.muc, sau_phut: nguong, da_xin: sk.filter((x) => x.loai === 'XIN_GOI_Y').length, bat_dau: batDau, toi_da: n.goi_y.length },
  } }
}

/** Ghi một lần cho mỗi em mỗi nhiệm vụ: gợi mở theo bài đã được gửi xuống màn hình. Loại riêng, KHÔNG tính là xin gợi ý. */
async function ghiDaGoiMo(db, maHs, ma, goiMo) {
  await db.query(
    `INSERT INTO nv_su_kien (ma_hs, ma_nv, loai, chi_tiet)
     SELECT $1::text, $2::text, 'XEM_GOI_MO', $3::jsonb
     WHERE NOT EXISTS (SELECT 1 FROM nv_su_kien WHERE ma_hs = $1 AND ma_nv = $2 AND loai = 'XEM_GOI_MO')`,
    [maHs, ma, { ...goiMo, nguon: 'HE_THONG' }])
}

/** "Đã tự thử" do máy chủ xét trên dữ liệu đã lưu: có mốc, đã từng nộp, hoặc bản nháp có ít nhất một ô có nội dung. */
async function daTuThu(db, maHs, ma, bai) {
  if (bai || (await mocCuaEm(db, maHs, ma)).length) return true
  const nhap = await nhapCuaEm(db, maHs, ma)
  return !!nhap && [...Object.values(nhap.du_lieu), ...Object.values(nhap.anh)].some((v) => !trongGiaTri(v))
}

const CAN_KHAO_SAT = { code: 412, data: { message: 'Em hãy làm khảo sát ngắn trước khi bắt đầu nhiệm vụ.', ma: 'CAN_KHAO_SAT' } }

export async function batDauNv(db, user, ma) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  if (!(await khaoSatMoiNhat(db, user.hoc_sinh_id))) return CAN_KHAO_SAT
  const chan = await chanMo(db, user.hoc_sinh_id, n)
  if (chan) return chan
  const rows = await cacBaiNopCuaEm(db, user.hoc_sinh_id)
  const luot = await moLuotLam(db, user.hoc_sinh_id, ma, moiNhat(rows, ma))
  const sk = await suKienCuaNv(db, user.hoc_sinh_id, ma, luot)
  if (!sk.some((x) => x.loai === 'BAT_DAU')) await db.query(`INSERT INTO nv_su_kien (ma_hs, ma_nv, loai) VALUES ($1,$2,'BAT_DAU')`, [user.hoc_sinh_id, ma])
  return { code: 200, data: { ok: true } }
}

export async function xinGoiY(db, user, ma) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  if (!(await khaoSatMoiNhat(db, user.hoc_sinh_id))) return CAN_KHAO_SAT
  const rows = await cacBaiNopCuaEm(db, user.hoc_sinh_id)
  const b = moiNhat(rows, ma)
  const td = await tienDoCuaEm(db, user.hoc_sinh_id)
  if (!td.goi_y_bat) return { code: 403, data: { message: 'Lớp này không dùng gợi ý của hệ thống.', ma: 'LOP_DOI_CHUNG' } }
  if (!(await daTuThu(db, user.hoc_sinh_id, ma, b))) return { code: 409, data: { message: 'Em hãy tự thử một lượt trước, rồi mới mở gợi ý.', ma: 'CHUA_THU' } }
  const luot = await moLuotLam(db, user.hoc_sinh_id, ma, b)
  const sk = await suKienCuaNv(db, user.hoc_sinh_id, ma, luot)
  const batDau = sk.find((x) => x.loai === 'BAT_DAU')
  const phutDaQua = batDau ? (Date.now() - new Date(batDau.thoi_diem).getTime()) / 60000 : 0
  const nguong = nguongGoiYPhut(n, td.muc_ho_tro.muc)
  const canSua = b?.quyet_dinh === 'CAN_SUA'
  if (!canSua && phutDaQua < nguong) return { code: 409, data: { message: `Gợi ý sẽ mở sau khoảng ${Math.ceil(nguong - phutDaQua)} phút nữa. Em cứ thử tiếp nhé.`, ma: 'CHUA_DEN_LUC', con_lai_phut: Math.ceil(nguong - phutDaQua) } }
  const da = sk.filter((x) => x.loai === 'XIN_GOI_Y').length
  const noiDung = n.goi_y[Math.min(da, n.goi_y.length - 1)]
  await db.query(`INSERT INTO nv_su_kien (ma_hs, ma_nv, loai, chi_tiet) VALUES ($1,$2,'XIN_GOI_Y',$3)`, [user.hoc_sinh_id, ma, { thu_tu: da + 1, nguon: 'HE_THONG' }])
  return { code: 200, data: { noi_dung: noiDung, thu_tu: da + 1, nguon: 'HE_THONG' } }
}

export async function nopNv(pool, user, ma, input) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  if (!(await khaoSatMoiNhat(pool, user.hoc_sinh_id))) return CAN_KHAO_SAT
  const chan = await chanMo(pool, user.hoc_sinh_id, n)
  if (chan) return chan
  const moc = await mocCuaEm(pool, user.hoc_sinh_id, ma)
  const truocDo = moiNhat(await cacBaiNopCuaEm(pool, user.hoc_sinh_id), ma)
  // Cô yêu cầu sửa thì em được sửa mọi ô; bản đầu vẫn còn nguyên trong nv_moc.
  const k = kiemBaiNop(n, truocDo?.quyet_dinh === 'CAN_SUA' ? input : apMoc(input, moc))
  if (k.loi) return { code: 400, data: { message: k.loi, khoa: k.khoa } }
  const maGui = typeof input.ma_gui === 'string' && /^[\w-]{6,60}$/.test(input.ma_gui) ? input.ma_gui : null
  const rows = await cacBaiNopCuaEm(pool, user.hoc_sinh_id)
  const cu = moiNhat(rows, ma)
  if (cu && n.can_gv_duyet && cu.quyet_dinh === 'DA_DUYET') return { code: 409, data: { message: 'Nhiệm vụ này đã được duyệt; em hỏi thầy cô nếu cần sửa.' } }
  if (cu && n.can_gv_duyet && !cu.quyet_dinh) return { code: 409, data: { message: 'Bài của em đang chờ thầy cô duyệt.' } }
  const luot = await moLuotLam(pool, user.hoc_sinh_id, ma, cu)
  const sk = await suKienCuaNv(pool, user.hoc_sinh_id, ma, luot)
  const batDau = sk.find((x) => x.loai === 'BAT_DAU')
  const giay = batDau ? Math.max(0, Math.round((Date.now() - new Date(batDau.thoi_diem).getTime()) / 1000)) : null
  const soGoiY = sk.filter((x) => x.loai === 'XIN_GOI_Y').length
  try {
    const { rows: [r] } = await pool.query(
      `INSERT INTO nv_nop (ma_hs, ma_nv, du_lieu, anh, thay_the_cho, so_goi_y, thoi_gian_giay, ma_gui) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, thoi_diem`,
      [user.hoc_sinh_id, ma, k.du_lieu, JSON.stringify(k.anh), cu?.id ?? null, soGoiY, giay, maGui])
    await pool.query('DELETE FROM nv_nhap WHERE ma_hs = $1 AND ma_nv = $2', [user.hoc_sinh_id, ma])
    return { code: 201, data: { id: r.id, ho_tro: soGoiY > 0 ? 'CO_HO_TRO' : 'TU_LAM' } }
  } catch (e) {
    if (e?.code === '23505') return { code: 200, data: { ok: true, trung: true } }
    throw e
  }
}

/* ── Giáo viên ──────────────────────────────────────────────────────────────── */
export async function hocSinhCuaLop(db, lopId) {
  const { rows } = await db.query('SELECT ma, ho_ten, nhom FROM hoc_sinh WHERE lop_id = $1 ORDER BY ma', [lopId])
  return rows
}

export async function tienDoLop(db, user) {
  const ds = await hocSinhCuaLop(db, user.lop_id)
  const hs = []
  for (const h of ds) { const t = await tienDoCuaEm(db, h.ma); hs.push({ ma: h.ma, ho_ten: h.ho_ten, nhom: h.nhom, nv: t.nv, khao_sat: t.khao_sat ? { muc: t.khao_sat.muc_ho_tro_ban_dau } : null }) }
  const moLop = await baiMoCuaLop(db, user.lop_id)
  return { nv: NV_DANH_MUC.map((n) => ({ ma: n.ma, ten: n.ten, can_gv_duyet: n.can_gv_duyet, mo: !!moLop.get(n.ma)?.mo })), hoc_sinh: hs }
}

export async function hangChoDuyet(db, user) {
  const { rows } = await db.query(
    `SELECT n.id, n.ma_hs, h.ho_ten, h.nhom, n.ma_nv, n.du_lieu, n.anh, n.thoi_diem, n.thay_the_cho
     FROM nv_nop n JOIN hoc_sinh h ON h.ma = n.ma_hs
     LEFT JOIN nv_duyet d ON d.nv_nop_id = n.id
     WHERE h.lop_id = $1 AND d.id IS NULL AND n.ma_nv = ANY($2)
       AND NOT EXISTS (SELECT 1 FROM nv_nop m WHERE m.thay_the_cho = n.id)
     ORDER BY n.id`, [user.lop_id, NV_DANH_MUC.filter((x) => x.can_gv_duyet).map((x) => x.ma)])
  return { hang: rows }
}

export async function duyetNv(pool, user, nopId, input) {
  if (!/^\d{1,18}$/.test(String(nopId))) return { code: 404, data: { message: 'Không tìm thấy bài.' } }
  const { rows: [b] } = await pool.query('SELECT n.id, n.ma_nv, h.lop_id FROM nv_nop n JOIN hoc_sinh h ON h.ma = n.ma_hs WHERE n.id = $1', [nopId])
  if (!b || (user.vai_tro !== 'QUAN_TRI' && b.lop_id !== user.lop_id)) return { code: 404, data: { message: 'Không tìm thấy bài.' } }
  if (!NV_THEO_MA.get(b.ma_nv)?.can_gv_duyet) return { code: 400, data: { message: 'Nhiệm vụ này không cần duyệt.' } }
  if (!['DA_DUYET', 'CAN_SUA'].includes(input?.quyet_dinh)) return { code: 400, data: { message: 'Quyết định không hợp lệ.' } }
  const nx = typeof input.nhan_xet === 'string' ? input.nhan_xet.trim() : ''
  if (input.quyet_dinh === 'CAN_SUA' && !nx) return { code: 400, data: { message: 'Khi yêu cầu sửa, hãy ghi rõ cần sửa gì.' } }
  try {
    await pool.query('INSERT INTO nv_duyet (nv_nop_id, gv, quyet_dinh, nhan_xet) VALUES ($1,$2,$3,$4)', [nopId, user.id, input.quyet_dinh, nx || null])
    return { code: 201, data: { ok: true } }
  } catch (e) { if (e?.code === '23505') return { code: 409, data: { message: 'Bài này đã được duyệt hoặc yêu cầu sửa.' } }; throw e }
}

export async function chiTietEmChoGv(db, maHs) {
  const rows = await cacBaiNopCuaEm(db, maHs)
  const td = await tienDoCuaEm(db, maHs)
  const { rows: [h] } = await db.query('SELECT ma, ho_ten, nhom FROM hoc_sinh WHERE ma = $1', [maHs])
  const { rows: gop_y } = await db.query('SELECT ma_nv, ma_hs_gui, ma_hs_nhan, noi_dung, thoi_diem FROM nv_gop_y WHERE ma_hs_gui = $1 OR ma_hs_nhan = $1 ORDER BY id', [maHs])
  const { rows: moc } = await db.query('SELECT ma_nv, man, du_lieu, thoi_diem FROM nv_moc WHERE ma_hs = $1 ORDER BY ma_nv, man', [maHs])
  return { hoc_sinh: h, tien_do: td, moc, gop_y, bai: NV_DANH_MUC.map((n) => ({ ma: n.ma, bai_nop: moiNhat(rows, n.ma) })).filter((x) => x.bai_nop) }
}

export async function datNhom(db, user, input) {
  const ma = String(input?.ma_hs ?? ''), nhom = input?.nhom === null || input?.nhom === '' ? null : String(input?.nhom ?? '').trim()
  if (nhom !== null && (nhom.length < 1 || nhom.length > 20)) return { code: 400, data: { message: 'Tên nhóm dài 1–20 ký tự.' } }
  const { rowCount } = await db.query('UPDATE hoc_sinh SET nhom = $1 WHERE ma = $2 AND lop_id = $3', [nhom, ma, user.lop_id])
  return rowCount ? { code: 200, data: { ok: true } } : { code: 404, data: { message: 'Không tìm thấy học sinh trong lớp.' } }
}
