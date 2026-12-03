/* G10 — 12 nhiệm vụ của KHBD "Cầu giấy chịu lực" (NV01–NV12).
 * Danh mục dưới đây là nguồn duy nhất: giao diện học sinh và giáo viên đều dựng biểu mẫu từ nó (GET /api/nv/danh-muc).
 * Thời lượng là dự kiến để tính ngưỡng gợi ý; chỉnh cho khớp KHBD trước khi chạy thực nghiệm. */

export const HOP_PHAN_NV = { A: 'Xác định vấn đề', B: 'Nghiên cứu & giải pháp', C: 'Lựa chọn & chế tạo', D: 'Kiểm thử & cải tiến' }
const vb = (khoa, nhan, extra = {}) => ({ khoa, nhan, loai: 'van_ban', toi_da: 1500, ...extra })
const so = (khoa, nhan, min, max, extra = {}) => ({ khoa, nhan, loai: 'so', min, max, ...extra })
const chon = (khoa, nhan, lua_chon, extra = {}) => ({ khoa, nhan, loai: 'chon', lua_chon, ...extra })
const anh = (khoa, nhan, extra = {}) => ({ khoa, nhan, loai: 'anh', ...extra })

export const NV_DANH_MUC = [
  { ma: 'NV01', ten: 'Thử thách cây cầu 30 cm', vong: 1, noi_lam: 'Ở nhà', hop_phan: 'A', phut: 20, nhom: false, can_gv_duyet: false,
    mo_ta: 'Xem video, nói vấn đề thiết kế, các điều kiện cần đáp ứng và dự đoán của em.',
    truong: [vb('van_de', 'Vấn đề thiết kế là gì?'), vb('dieu_kien', 'Cầu cần đáp ứng những điều kiện nào?'), vb('gia_thuyet', 'Em dự đoán cách nào làm cầu chịu được nhiều tải?'),
      so('tu_tin_truoc', 'Em tự tin với dự đoán này đến mức nào? (1–5)', 1, 5), so('tu_tin_sau', 'Sau khi đọc phản hồi, em tự tin thế nào? (1–5, bỏ trống nếu chưa có)', 1, 5, { tuy_chon: true })],
    goi_y: ['Hãy đếm lại các giới hạn đề bài đã cho về chiều dài, trụ đỡ và vật liệu.', 'Dự đoán của em dựa trên điều gì em đã thấy hoặc đã biết?'] },
  { ma: 'NV02', ten: 'Giải mã: vì sao cùng lượng giấy, chịu tải khác nhau?', vong: 1, noi_lam: 'Ở nhà', hop_phan: 'B', phut: 25, nhom: false, can_gv_duyet: false,
    mo_ta: 'Học liệu ngắn, rồi giải thích quan hệ hình dạng – độ cứng – tải.',
    truong: [vb('giai_thich', 'Giải thích: hình dạng kết cấu ảnh hưởng thế nào đến tải và biến dạng?'), so('tu_kiem_dung', 'Số câu tự kiểm em làm đúng (0–3)', 0, 3), vb('cau_hoi', 'Điều em chưa hiểu (nếu có)', { tuy_chon: true })],
    goi_y: ['Hãy so sánh tờ giấy phẳng với tờ giấy gấp nếp: chỗ nào bị uốn nhiều nhất?', 'Em thử nêu một ví dụ ngoài đời có hình dạng giúp vật cứng hơn.'] },
  { ma: 'NV03', ten: 'Đi tìm bằng chứng cho dự đoán', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'B', phut: 20, nhom: false, can_gv_duyet: false,
    mo_ta: 'Quan sát thử nghiệm và nêu kết luận cá nhân.',
    truong: [anh('so_do', 'Ảnh sơ đồ vị trí đặt tải, điểm tựa, vùng biến dạng'), vb('ket_luan', 'Kết luận của em, dựa trên điều quan sát được')],
    goi_y: ['Quan sát đã thấy gì khác với dự đoán ban đầu của em?', 'Kết luận của em có số liệu hay hiện tượng nào làm bằng chứng không?'] },
  { ma: 'NV04', ten: 'Một phút giải thích, một bước chuẩn bị', vong: 1, noi_lam: 'Ở nhà', hop_phan: 'B', phut: 15, nhom: false, can_gv_duyet: false,
    mo_ta: 'Tự kiểm 5 câu và một câu vận dụng để chuẩn bị thiết kế.',
    truong: [so('tu_kiem_dung', 'Số câu tự kiểm em làm đúng (0–5)', 0, 5), vb('van_dung', 'Vì sao giấy gấp nếp chịu tải tốt hơn giấy phẳng?')],
    goi_y: ['Nghĩ tới cách tải truyền qua các nếp gấp thay vì dồn vào một chỗ.'] },
  { ma: 'NV05', ten: 'Hai phương án, một lựa chọn có lí do', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'B', phut: 20, nhom: false, can_gv_duyet: false,
    mo_ta: 'Phác hai phương án khác nhau, so sánh và chọn một.',
    truong: [anh('phac_thao', 'Ảnh hai bản phác thảo', { toi_da_anh: 2 }), vb('so_sanh', 'So sánh hai phương án theo 3 tiêu chí'), vb('uu_tien', 'Phương án em ưu tiên và lí do'), vb('can_kiem_chung', 'Điều cần kiểm chứng khi thử')],
    goi_y: ['Hai phương án của em khác nhau ở điểm nào về kết cấu, không chỉ về hình dạng bên ngoài?', 'Phương án em chọn có thể hỏng ở đâu trước?'] },
  { ma: 'NV06', ten: 'Hội đồng thiết kế: phương án nào đáng thử?', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'C', phut: 30, nhom: true, can_gv_duyet: true,
    mo_ta: 'Nhóm chọn phương án, hoàn thiện bản vẽ, phản biện và phân công. Giáo viên duyệt trước khi chế tạo.',
    truong: [anh('ban_ve', 'Ảnh bản vẽ thiết kế của nhóm (phiên bản 1 và 2)', { toi_da_anh: 2, chung: true }), vb('phan_bien', 'Ý kiến phản biện và điều nhóm đã điều chỉnh', { chung: true }), vb('phan_cong', 'Phân công nhiệm vụ trong nhóm', { chung: true }), vb('ly_do_ca_nhan', 'Lí do riêng của em cho phương án nhóm chọn')],
    goi_y: ['Lí do của em có nhắc tới tiêu chí cụ thể (nhịp, vật liệu, độ ổn định) không?'] },
  { ma: 'NV07', ten: 'Xưởng cầu giấy: làm theo bản vẽ', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'C', phut: 45, nhom: true, can_gv_duyet: false,
    mo_ta: 'Chế tạo theo bản vẽ đã duyệt, ghi nhật kí và vật liệu đã dùng.',
    truong: [anh('anh_che_tao', 'Ảnh các công đoạn chế tạo', { toi_da_anh: 3, chung: true }), vb('nhat_ki', 'Nhật kí chế tạo và những chỗ làm khác bản vẽ', { chung: true }), so('to_giay', 'Số tờ giấy A4 đã dùng', 0, 20, { chung: true }), so('bang_keo_cm', 'Băng keo đã dùng (cm)', 0, 200, { chung: true }), vb('dong_gop', 'Phần việc riêng của em')],
    goi_y: ['Chỗ nào khác bản vẽ? Em đã ghi lại vì sao chưa?'] },
  { ma: 'NV08', ten: 'Phòng thử tải: bằng chứng nói gì?', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'D', phut: 40, nhom: true, can_gv_duyet: false,
    mo_ta: 'Dự đoán riêng trước, nhóm thử tải, rồi ghi số liệu và phân tích.',
    truong: [so('du_doan_g', 'Em dự đoán cầu chịu được bao nhiêu gam?', 0, 20000), so('tai_chiu_g', 'Tải lớn nhất cầu chịu được (g)', 0, 20000, { chung: true }), chon('vi_tri_hong', 'Vị trí biến dạng, hỏng đầu tiên', ['giữa nhịp', 'lệch tâm', 'mép điểm tựa', 'mối nối', 'không hỏng'], { chung: true }), anh('anh_thu_tai', 'Ảnh trước và sau khi thử', { toi_da_anh: 2, chung: true }), vb('nguyen_nhan', 'Nguyên nhân em cho là chính')],
    goi_y: ['Số em dự đoán khác kết quả bao nhiêu? Điều gì làm khác?', 'Chỗ hỏng đầu tiên cho em biết điều gì về kết cấu?'] },
  { ma: 'NV09', ten: 'Hội chẩn kết cấu và đánh giá vòng 1', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'D', phut: 25, nhom: true, can_gv_duyet: false,
    mo_ta: 'Tự đánh giá, nhận xét nhóm bạn theo rubric và chọn giải pháp cải tiến ưu tiên.',
    truong: [chon('van_de_noi_bat', 'Vấn đề nổi bật nhất của sản phẩm', ['biến dạng', 'mất ổn định', 'gãy nếp gấp', 'bong mối nối', 'khác']), vb('nguyen_nhan', 'Nguyên nhân dự kiến, dựa trên số liệu hoặc ảnh'), vb('giai_phap', 'Giải pháp cải tiến ưu tiên'),
      vb('nx_uu_diem', 'Nhận xét nhóm bạn: một ưu điểm'), vb('nx_han_che', 'Nhận xét nhóm bạn: một hạn chế có bằng chứng'), vb('nx_cau_hoi', 'Một câu hỏi phản biện cho nhóm bạn')],
    goi_y: ['Hạn chế em nêu có bằng chứng từ số liệu hay ảnh thử tải chưa?', 'Giải pháp em chọn xử lý đúng nguyên nhân chưa, hay chỉ xử lý hiện tượng?'] },
  { ma: 'NV10', ten: 'Chọn thử thách thích ứng vòng 2', vong: 2, noi_lam: 'Trên lớp', hop_phan: 'D', phut: 20, nhom: false, can_gv_duyet: true,
    mo_ta: 'Xem lại hồ sơ vòng 1, chọn nhiệm vụ cải tiến A/B/C/D. Hệ thống chỉ gợi ý; giáo viên duyệt.',
    truong: [chon('chon_nv', 'Nhiệm vụ em chọn', ['A. Khắc phục một điểm yếu', 'B. Tăng khả năng chịu tải', 'C. Kết hợp, điều chỉnh các dạng kết cấu', 'D. Tối ưu vật liệu và thẩm mĩ']), vb('van_de', 'Vấn đề cần cải tiến'), vb('bang_chung', 'Bằng chứng từ lần thử đầu'), vb('muc_tieu', 'Mục tiêu em muốn đạt'), vb('cach_lam', 'Cách thực hiện'), vb('cach_kiem_chung', 'Cách kiểm chứng kết quả')],
    goi_y: ['Hãy đọc lại nguyên nhân em nêu ở NV09 rồi chọn nhiệm vụ xử lý đúng nguyên nhân đó.', 'Mục tiêu của em có đo được bằng số (gam, số tờ giấy) không?'] },
  { ma: 'NV11A', ten: 'Thiết kế cải tiến (trước khi chế tạo)', vong: 2, noi_lam: 'Ở nhà', hop_phan: 'D', phut: 20, nhom: false, can_gv_duyet: true,
    mo_ta: 'Nộp bản vẽ cải tiến để giáo viên duyệt trước khi làm.',
    truong: [anh('ban_ve', 'Ảnh bản vẽ cải tiến'), vb('thay_doi', 'Em thay đổi gì so với bản vẽ cũ, vì sao?')],
    goi_y: ['Mỗi thay đổi có gắn với một nguyên nhân hỏng ở vòng 1 không?'] },
  { ma: 'NV11B', ten: 'Chế tạo và thử lại vòng 2', vong: 2, noi_lam: 'Ở nhà', hop_phan: 'D', phut: 60, nhom: false, can_gv_duyet: false,
    mo_ta: 'Chế tạo theo bản vẽ đã duyệt, thử tải lần 2 trong điều kiện tương đương lần 1.',
    truong: [anh('anh_minh_chung', 'Ảnh và minh chứng chế tạo, thử tải', { toi_da_anh: 3 }), vb('nhat_ki', 'Nhật kí chế tạo'), so('tai_chiu_g', 'Tải lớn nhất cầu chịu được lần 2 (g)', 0, 20000), vb('quyet_dinh', 'Em đã quyết định điều chỉnh gì sau khi nhận gợi ý (nếu có)', { tuy_chon: true })],
    goi_y: ['Điều kiện thử lần 2 có giống lần 1 (nấc tải, thời gian giữ) để so sánh được không?'] },
  { ma: 'NV12', ten: 'Báo cáo: điều gì thực sự làm cầu khỏe hơn?', vong: 2, noi_lam: 'Ở nhà', hop_phan: 'D', phut: 30, nhom: false, can_gv_duyet: false,
    mo_ta: 'So sánh hai lần thử, giải thích hiệu quả cải tiến, nêu giới hạn.',
    truong: [vb('so_sanh', 'So sánh kết quả trước và sau cải tiến'), vb('giai_thich', 'Điều nào trong cải tiến làm khác biệt? Bằng chứng nào?'), vb('gioi_han', 'Giới hạn của kết quả và hướng hoàn thiện tiếp'), so('tu_danh_gia', 'Em tự đánh giá mức hoàn thành (1–5)', 1, 5)],
    goi_y: ['Khác biệt giữa hai lần thử có thể do yếu tố nào ngoài cải tiến của em?'] },
]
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
  if (soLanCanSua >= 1 && m !== 'NHIEU') { m = THU_TU_MUC[THU_TU_MUC.indexOf(m) + 1]; ly.push('Có nhiệm vụ cô cần em sửa lại nên tăng một mức hỗ trợ.') }
  return { muc: m, ly_do: ly }
}
export const nguongGoiYPhut = (nv, muc) => Math.round(nv.phut * TI_LE_NGUONG * HE_SO_MUC[muc] * 10) / 10

/* ── Kiểm tra bài nộp ───────────────────────────────────────────────────────── */
const ANH_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/
const TOI_DA_BYTE_ANH = 450_000, TOI_DA_TONG_ANH = 1_400_000

export function kiemBaiNop(nv, input) {
  const dl = input?.du_lieu ?? {}, ds = input?.anh ?? {}
  const du_lieu = {}, anhRa = []
  let tong = 0
  for (const t of nv.truong) {
    if (t.loai === 'anh') {
      const arr = Array.isArray(ds[t.khoa]) ? ds[t.khoa] : []
      if (arr.length > (t.toi_da_anh ?? 1)) return { loi: `"${t.nhan}": tối đa ${t.toi_da_anh ?? 1} ảnh.` }
      for (const s of arr) {
        if (typeof s !== 'string' || !ANH_RE.test(s)) return { loi: 'Ảnh phải là JPEG, PNG hoặc WebP.' }
        if (s.length > TOI_DA_BYTE_ANH) return { loi: 'Một ảnh quá lớn; hãy chụp nhỏ lại.' }
        tong += s.length; anhRa.push({ khoa: t.khoa, data_url: s })
      }
      if (!arr.length && !t.tuy_chon) return { loi: `Còn thiếu: ${t.nhan}.` }
      continue
    }
    const v = dl[t.khoa]
    const trong = v === undefined || v === null || String(v).trim() === ''
    if (trong) { if (t.tuy_chon) continue; return { loi: `Còn thiếu: ${t.nhan}.` } }
    if (t.loai === 'van_ban') { const s = String(v).trim(); if (s.length > t.toi_da) return { loi: `"${t.nhan}" quá dài.` }; du_lieu[t.khoa] = s }
    else if (t.loai === 'so') { const n = Number(v); if (!Number.isFinite(n) || n < t.min || n > t.max) return { loi: `"${t.nhan}" phải từ ${t.min} đến ${t.max}.` }; du_lieu[t.khoa] = n }
    else if (t.loai === 'chon') { if (!t.lua_chon.includes(v)) return { loi: `"${t.nhan}": lựa chọn không hợp lệ.` }; du_lieu[t.khoa] = v }
  }
  if (tong > TOI_DA_TONG_ANH) return { loi: 'Tổng dung lượng ảnh quá lớn.' }
  return { du_lieu, anh: anhRa }
}

/* ── Trạng thái một nhiệm vụ của một học sinh ───────────────────────────────── */
export async function cacBaiNopCuaEm(db, maHs) {
  const { rows } = await db.query(
    `SELECT n.id, n.ma_nv, n.du_lieu, n.anh, n.thay_the_cho, n.so_goi_y, n.thoi_gian_giay, n.nhap_ho, n.thoi_diem,
            d.quyet_dinh, d.nhan_xet, d.thoi_diem AS thoi_diem_duyet
     FROM nv_nop n LEFT JOIN nv_duyet d ON d.nv_nop_id = n.id WHERE n.ma_hs = $1 ORDER BY n.id`, [maHs])
  return rows
}
const moiNhat = (rows, ma) => rows.filter((r) => r.ma_nv === ma).at(-1) ?? null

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
  const nv = NV_DANH_MUC.map((n) => {
    const b = moiNhat(rows, n.ma)
    return { ma: n.ma, trang_thai: trangThaiNv(n, b), bai_id: b?.id ?? null, ho_tro: b ? (b.so_goi_y > 0 ? 'CO_HO_TRO' : 'TU_LAM') : null, so_lan_nop: rows.filter((r) => r.ma_nv === n.ma).length, nhan_xet: b?.nhan_xet ?? null, thoi_gian_giay: b?.thoi_gian_giay ?? null }
  })
  return { nv, khao_sat: ks, muc_ho_tro: muc, nhom: h?.nhom ?? null, lop_id: h?.lop_id ?? null, goi_y_bat: h?.che_do !== 'DOI_CHUNG' }
}

export async function chiTietNv(db, user, ma) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  const rows = await cacBaiNopCuaEm(db, user.hoc_sinh_id)
  const b = moiNhat(rows, ma)
  const td = await tienDoCuaEm(db, user.hoc_sinh_id)
  const luot = await moLuotLam(db, user.hoc_sinh_id, ma, b)
  const sk = await suKienCuaNv(db, user.hoc_sinh_id, ma, luot)
  const batDau = sk.find((x) => x.loai === 'BAT_DAU')?.thoi_diem ?? null
  const nguong = nguongGoiYPhut(n, td.muc_ho_tro.muc)
  let nhomChung = null
  if (n.nhom && td.nhom) {
    const { rows: [g] } = await db.query(
      `SELECT x.du_lieu, x.anh FROM nv_nop x JOIN hoc_sinh h ON h.ma = x.ma_hs
       WHERE h.lop_id = $1 AND h.nhom = $2 AND x.ma_hs <> $3 AND x.ma_nv = $4 ORDER BY x.id DESC LIMIT 1`, [td.lop_id, td.nhom, user.hoc_sinh_id, ma])
    if (g) nhomChung = { du_lieu: g.du_lieu, anh: g.anh }
  }
  return { code: 200, data: {
    nv: n, trang_thai: trangThaiNv(n, b), bai_nop: b, nhom: td.nhom, nhom_chung: nhomChung,
    goi_y: { bat: td.goi_y_bat, muc: td.muc_ho_tro.muc, sau_phut: nguong, da_xin: sk.filter((x) => x.loai === 'XIN_GOI_Y').length, bat_dau: batDau, toi_da: n.goi_y.length },
  } }
}

const CAN_KHAO_SAT = { code: 412, data: { message: 'Em hãy làm khảo sát ngắn trước khi bắt đầu nhiệm vụ.', ma: 'CAN_KHAO_SAT' } }

export async function batDauNv(db, user, ma) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  if (!(await khaoSatMoiNhat(db, user.hoc_sinh_id))) return CAN_KHAO_SAT
  const rows = await cacBaiNopCuaEm(db, user.hoc_sinh_id)
  const luot = await moLuotLam(db, user.hoc_sinh_id, ma, moiNhat(rows, ma))
  const sk = await suKienCuaNv(db, user.hoc_sinh_id, ma, luot)
  if (!sk.some((x) => x.loai === 'BAT_DAU')) await db.query(`INSERT INTO nv_su_kien (ma_hs, ma_nv, loai) VALUES ($1,$2,'BAT_DAU')`, [user.hoc_sinh_id, ma])
  return { code: 200, data: { ok: true } }
}

export async function xinGoiY(db, user, ma, input) {
  const n = NV_THEO_MA.get(ma)
  if (!n) return { code: 404, data: { message: 'Không có nhiệm vụ này.' } }
  if (!(await khaoSatMoiNhat(db, user.hoc_sinh_id))) return CAN_KHAO_SAT
  if (input?.da_thu !== true) return { code: 409, data: { message: 'Em hãy tự thử một lượt trước, rồi mới mở gợi ý.', ma: 'CHUA_THU' } }
  const rows = await cacBaiNopCuaEm(db, user.hoc_sinh_id)
  const b = moiNhat(rows, ma)
  const td = await tienDoCuaEm(db, user.hoc_sinh_id)
  if (!td.goi_y_bat) return { code: 403, data: { message: 'Lớp này không dùng gợi ý của hệ thống.', ma: 'LOP_DOI_CHUNG' } }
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
  const k = kiemBaiNop(n, input)
  if (k.loi) return { code: 400, data: { message: k.loi } }
  const maGui = typeof input.ma_gui === 'string' && /^[\w-]{6,60}$/.test(input.ma_gui) ? input.ma_gui : null
  const rows = await cacBaiNopCuaEm(pool, user.hoc_sinh_id)
  const cu = moiNhat(rows, ma)
  if (cu && n.can_gv_duyet && cu.quyet_dinh === 'DA_DUYET') return { code: 409, data: { message: 'Nhiệm vụ này đã được cô duyệt; liên hệ cô nếu cần sửa.' } }
  if (cu && n.can_gv_duyet && !cu.quyet_dinh) return { code: 409, data: { message: 'Bài của em đang chờ cô duyệt.' } }
  const luot = await moLuotLam(pool, user.hoc_sinh_id, ma, cu)
  const sk = await suKienCuaNv(pool, user.hoc_sinh_id, ma, luot)
  const batDau = sk.find((x) => x.loai === 'BAT_DAU')
  const giay = batDau ? Math.max(0, Math.round((Date.now() - new Date(batDau.thoi_diem).getTime()) / 1000)) : null
  const soGoiY = sk.filter((x) => x.loai === 'XIN_GOI_Y').length
  try {
    const { rows: [r] } = await pool.query(
      `INSERT INTO nv_nop (ma_hs, ma_nv, du_lieu, anh, thay_the_cho, so_goi_y, thoi_gian_giay, ma_gui) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, thoi_diem`,
      [user.hoc_sinh_id, ma, k.du_lieu, JSON.stringify(k.anh), cu?.id ?? null, soGoiY, giay, maGui])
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
  return { nv: NV_DANH_MUC.map((n) => ({ ma: n.ma, ten: n.ten, can_gv_duyet: n.can_gv_duyet })), hoc_sinh: hs }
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
  return { hoc_sinh: h, tien_do: td, bai: NV_DANH_MUC.map((n) => ({ ma: n.ma, bai_nop: moiNhat(rows, n.ma) })).filter((x) => x.bai_nop) }
}

export async function datNhom(db, user, input) {
  const ma = String(input?.ma_hs ?? ''), nhom = input?.nhom === null || input?.nhom === '' ? null : String(input?.nhom ?? '').trim()
  if (nhom !== null && (nhom.length < 1 || nhom.length > 20)) return { code: 400, data: { message: 'Tên nhóm dài 1–20 ký tự.' } }
  const { rowCount } = await db.query('UPDATE hoc_sinh SET nhom = $1 WHERE ma = $2 AND lop_id = $3', [nhom, ma, user.lop_id])
  return rowCount ? { code: 200, data: { ok: true } } : { code: 404, data: { message: 'Không tìm thấy học sinh trong lớp.' } }
}
