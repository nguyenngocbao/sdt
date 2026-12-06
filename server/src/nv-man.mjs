/* Danh mục 12 nhiệm vụ (13 mã, NV11 tách a/b) chia thành từng màn theo nguyên mẫu "HS – Nguyên mẫu NV".
 * Đây là nguồn duy nhất: giao diện học sinh dựng màn từ `man`, máy chủ kiểm bài nộp từ `truong` (gom từ `man`).
 *
 * Khối trong một màn: truong (ô nhập) · chu · nhac · hinh · video · xem (xem lại dữ liệu đã lưu) · goi_mo · ai · tu_kiem · ket_qua_tu_kiem ·
 * chot · ban_hoc · gop_y_nhan · tai_lop · so_sanh_lan · tong_hop · de_xuat · phan_hoi_gv.
 * Màn có `khoa: true`: khi bấm nút, máy chủ lưu một mốc không sửa được (giữ bản đầu trước khi mở phần sau). */

export const HOP_PHAN_NV = { A: 'Xác định vấn đề', B: 'Nghiên cứu & giải pháp', C: 'Lựa chọn & chế tạo', D: 'Kiểm thử & cải tiến' }

/* ── Ô nhập ─────────────────────────────────────────────────────────────── */
const o = (loai) => (khoa, nhan, extra = {}) => ({ k: 'truong', khoa, nhan, loai, ...extra })
const vb = (khoa, nhan, extra = {}) => o('van_ban')(khoa, nhan, { toi_da: 1500, ...extra })
const ngan = (khoa, nhan, extra = {}) => vb(khoa, nhan, { toi_da: 300, dong: 1, ...extra })
const so = (khoa, nhan, min, max, extra = {}) => o('so')(khoa, nhan, { min, max, ...extra })
const chon = (khoa, nhan, lua_chon, extra = {}) => o('chon')(khoa, nhan, { lua_chon, ...extra })
const tich = (khoa, nhan, extra = {}) => chon(khoa, nhan, ['Có'], { kieu: 'tich', ...extra })
const anh = (khoa, nhan, extra = {}) => o('anh')(khoa, nhan, extra)
const bang = (khoa, nhan, cot, extra = {}) => o('bang')(khoa, nhan, { cot, toi_da_dong: 20, ...extra })
const tuTin = (khoa, nhan, extra = {}) => so(khoa, nhan, 1, 5, { kieu: 'thang', ...extra })
/** Gán nhãn nhóm cho các ô liền nhau: giao diện gom thành một thẻ có tiêu đề và đếm ô (không đổi dữ liệu em nhập). */
const nhom = (ten, ...ds) => ds.map((d) => ({ ...d, nhom: ten }))

/* ── Khối hiển thị ──────────────────────────────────────────────────────── */
const chu = (nd) => ({ k: 'chu', nd })
const nhac = (nd, tone = 'xanh') => ({ k: 'nhac', nd, tone })
const hinh = (...ten) => ({ k: 'hinh', ten })
/** Video do cô cung cấp. `nguon` là đường dẫn tới tệp video (thay tệp là đổi video); null thì hiện khung chờ. */
const video = (nguon, mo_ta) => ({ k: 'video', nguon, mo_ta })
const xem = (nhan, ma, khoa) => ({ k: 'xem', nhan, ma, khoa })
const ai = (nhan) => ({ k: 'ai', nhan })
const k = (loai, extra = {}) => ({ k: loai, ...extra })

const m = (buoc, tieu_de, nut, khoi, extra = {}) => ({ buoc, tieu_de, nut, khoi, ...extra })
const nopMan = (buoc, tieu_de, nut, khoi = [], extra = {}) => m(buoc, tieu_de, nut, [...khoi, k('tong_hop')], { nop: true, ...extra })

const GIOI_HAN = 'Nhịp 30 cm · không trụ giữa · tối đa 8 tờ A4 và 60 cm băng keo cho mỗi cầu.'
const MUC_RUBRIC = ['Chưa đạt', 'Đạt một phần', 'Đạt', 'Đạt tốt']
/* Rubric BẢN NHÁP — giáo viên cần thay bằng rubric chính thức trước khi dạy. */
export const RUBRIC_NV09 = [
  ['rb_nhip', 'Đúng giới hạn thiết kế (nhịp, trụ, vật liệu)'], ['rb_chiu_tai', 'Khả năng chịu tải theo số liệu thử'],
  ['rb_on_dinh', 'Độ ổn định và mối nối'], ['rb_bang_chung', 'Giải thích có bằng chứng'],
]
const rubric = (tien_to, kem = {}) => RUBRIC_NV09.map(([kh, nhan]) => chon(`${tien_to}_${kh}`, nhan, MUC_RUBRIC, { kieu: 'muc', ...kem }))

const THACH_THUC = ['A. Khắc phục một điểm yếu', 'B. Tăng khả năng chịu tải', 'C. Kết hợp, điều chỉnh kết cấu', 'D. Tối ưu vật liệu và thẩm mĩ']
export { THACH_THUC }

/* ── Tự kiểm (đáp án chỉ ở máy chủ). Câu hỏi NV04 là BẢN NHÁP, giáo viên cần rà soát. ── */
export const CAU_TU_KIEM = {
  NV02: [
    { khoa: 'tk1', cau: 'Tải trọng là gì?', lua_chon: ['Lực tác dụng lên cầu', 'Độ võng', 'Hình dạng'], dung: 0, goi_y: 'Đâu là tác động đặt lên cầu, đâu là sự thay đổi của cầu?' },
    { khoa: 'tk2', cau: 'Dấu hiệu biến dạng là gì?', lua_chon: ['Võng, gập, lệch', 'Loại giấy', 'Khối lượng tải'], dung: 0, goi_y: 'Sau khi đặt vật nặng, em nhìn thấy điều gì thay đổi trên mặt cầu?' },
    { khoa: 'tk3', cau: 'So sánh hai hình dạng cần làm gì?', lua_chon: ['Giữ cùng giấy, nhịp, cách đặt tải', 'Đổi mọi điều kiện', 'Chỉ nhìn hình'], dung: 0, goi_y: 'Nếu hai mẫu khác cả nhịp lẫn hình dạng, em biết khác biệt đến từ đâu không?' },
  ],
  NV04: [
    { khoa: 'tk1', cau: 'Tải trọng tác dụng lên cầu là gì?', lua_chon: ['Lực của vật đặt lên cầu', 'Độ võng của mặt cầu', 'Hình dạng của mặt cầu'], dung: 0, goi_y: 'Phân biệt lực tác dụng với sự thay đổi hình dạng.' },
    { khoa: 'tk2', cau: 'Hiện tượng nào là biến dạng?', lua_chon: ['Mặt cầu bị võng', 'Quả nặng 200 g', 'Tờ giấy khổ A4'], dung: 0, goi_y: 'Biến dạng là điều nhìn thấy thay đổi ở cầu khi chịu tải.' },
    { khoa: 'tk3', cau: 'Cùng một tờ giấy, mẫu nào thường cứng hơn?', lua_chon: ['Giấy gấp nếp', 'Giấy phẳng', 'Như nhau'], dung: 0, goi_y: 'Xem nếp gấp làm chiều cao tiết diện thay đổi thế nào.' },
    { khoa: 'tk4', cau: 'Muốn so sánh công bằng hai mẫu, cần giữ nguyên gì?', lua_chon: ['Lượng giấy, nhịp, cách đặt tải', 'Chỉ màu giấy', 'Không cần giữ gì'], dung: 0, goi_y: 'Chỉ để một yếu tố khác nhau giữa hai mẫu.' },
    { khoa: 'tk5', cau: 'Đặt tải lệch khỏi giữa nhịp thì sao?', lua_chon: ['Kết quả không còn so sánh trực tiếp được', 'Không ảnh hưởng gì', 'Cầu tự khỏe hơn'], dung: 0, goi_y: 'Vị trí đặt tải có phải một điều kiện thử không?' },
  ],
}
const tuKiem = (ma) => CAU_TU_KIEM[ma].map((c) => chon(c.khoa, c.cau, c.lua_chon, { kieu: 'radio', tu_kiem: true }))

/* ── 12 nhiệm vụ ────────────────────────────────────────────────────────── */
export const NV_MAN = [
  { ma: 'NV01', ten: 'Thử thách cây cầu 30 cm', vong: 1, noi_lam: 'Ở nhà', hop_phan: 'A', phut: 15, can_gv_duyet: false, ai: 'Gợi mở sau khi em đã viết giả thuyết',
    mo_ta: 'Xem video thử thách, dự đoán, quan sát, viết giả thuyết rồi điều chỉnh theo gợi mở.', buoc: ['Xem video', 'Dự đoán', 'Quan sát', 'Giả thuyết', 'Nộp'],
    goi_y: ['Hãy đếm lại các giới hạn đề bài đã cho về chiều dài, trụ đỡ và vật liệu.', 'Dự đoán của em dựa trên điều gì em đã thấy hoặc đã biết?'],
    man: [
      m(0, 'Xem video thử thách', 'Sang dự đoán', [video('/video/nv01-thu-thach.mp4', 'Video giới thiệu thử thách cây cầu 30 cm'), nhac('Em xem video trước. Sau đó em sẽ đoán mẫu nào chịu tải tốt hơn, nên hãy chú ý hình dạng của hai mẫu.')]),
      m(1, 'Em chọn mẫu nào chịu tải tốt hơn?', 'Lưu & xem kết quả', [hinh('phang', 'gap'), chon('du_doan_mau', 'Em chọn', ['A – Mẫu phẳng', 'B – Mẫu gấp nếp'], { kieu: 'radio' }), vb('du_doan_li_do', 'Vì sao?', { goi: 'Nhập lí do dự đoán của em…' })], { khoa: true, chan: 'Kết quả mở sau khi lưu' }),
      m(2, 'Quan sát và xác định vấn đề', 'Lưu & tiếp tục', [hinh('phang_tai', 'gap_tai'), xem('Dự đoán ban đầu của em', null, ['du_doan_mau', 'du_doan_li_do']),
        ...nhom('Em quan sát', ngan('qs_a', 'Mẫu A (phẳng) xảy ra hiện tượng gì?'), ngan('qs_b', 'Mẫu B (gấp nếp) xảy ra hiện tượng gì?'), ngan('doi_chieu', 'So với dự đoán, em thấy đúng hoặc khác ở đâu?')),
        ...nhom('Vấn đề thiết kế', vb('van_de', 'Vấn đề thiết kế là gì?'), ngan('rb_nhip', 'Ràng buộc về nhịp cầu'), ngan('rb_tru', 'Ràng buộc về trụ giữa'), ngan('rb_vat_lieu', 'Ràng buộc về vật liệu'))], { khoa: true }),
      m(3, 'Vì sao hai mẫu chịu tải khác nhau?', 'Lưu & nhận gợi mở', [vb('gia_thuyet', 'Cách giải thích ban đầu của em'), tuTin('tu_tin_truoc', 'Em tự tin đến mức nào?')], { khoa: true, chan: 'Hệ thống giữ bản đầu để em xem lại.' }),
      m(3, 'Em muốn giữ hay sửa cách giải thích?', 'Lưu & xem lại bài', [xem('Bản đầu', null, ['gia_thuyet']), k('goi_mo'),
        chon('giu_sua', 'Em chọn', ['Giữ cách giải thích ban đầu', 'Sửa (viết lại) cách giải thích'], { kieu: 'radio' }),
        vb('gia_thuyet_sau', 'Cách giải thích sau khi sửa', { neu: { khoa: 'giu_sua', bang: 'Sửa (viết lại) cách giải thích' } }),
        ngan('li_do_giu_sua', 'Vì sao em giữ hoặc sửa?'), tuTin('tu_tin_sau', 'Sau gợi mở, em tự tin ở mức nào?'), ai('Cần gợi ý khác?')]),
      nopMan(4, 'Xem lại và nộp', 'Nộp bài'),
    ] },

  { ma: 'NV02', ten: 'Giải mã: vì sao cùng lượng giấy, chịu tải khác nhau?', vong: 1, noi_lam: 'Ở nhà', hop_phan: 'B', phut: 20, can_gv_duyet: false, ai: 'Gợi mở theo câu tự kiểm còn nhầm',
    mo_ta: 'Xem hình, ghi hai kiến thức, hai dự đoán, một câu hỏi và tự kiểm 3 câu.', buoc: ['Xem hình', 'Trả lời', 'Nộp bài'],
    goi_y: ['Hãy so sánh tờ giấy phẳng với tờ giấy gấp nếp: chỗ nào bị uốn nhiều nhất?', 'Em thử nêu một ví dụ ngoài đời có hình dạng giúp vật cứng hơn.'],
    man: [
      m(0, 'Xem hình, nối tiếp NV1', 'Tiếp tục', [xem('Giả thuyết em đã nộp ở NV1', 'NV01', ['gia_thuyet', 'gia_thuyet_sau']), hinh('phang', 'phang_tai'), hinh('phang_mau', 'gap_mau', 'ong_mau', 'hop_mau'), nhac('Cùng loại giấy, lượng giấy, nhịp; chỉ khác hình dạng.')]),
      m(1, 'Ghi hai kiến thức', 'Lưu & tiếp tục', [vb('kt_bien_dang', '1. Tải trọng có thể làm giấy biến dạng thế nào?'), vb('kt_hinh_dang', '2. Cùng lượng giấy, hình dạng ảnh hưởng khả năng chịu tải ra sao?')]),
      m(1, 'Dự đoán thứ nhất', 'Tiếp tục', [hinh('phang', 'gap'), vb('du_doan_1', 'Dự đoán về chịu tải hoặc biến dạng, kèm lí do', { goi: 'Em dự đoán… vì…' }), nhac('Đây là suy nghĩ cần kiểm chứng, chưa phải kết quả thử.', 'vang')]),
      m(1, 'Dự đoán thứ hai', 'Tiếp tục', [hinh('ong', 'hop'), vb('du_doan_2', 'Dự đoán về chịu tải hoặc biến dạng, kèm lí do', { goi: 'Em dự đoán… vì…' })]),
      m(1, 'Một câu hỏi của em', 'Lưu & tự kiểm', [vb('cau_hoi', 'Điều em chưa hiểu hoặc muốn kiểm chứng là gì?')]),
      m(1, 'Tự kiểm 3 câu', 'Lưu & xem phản hồi', tuKiem('NV02'), { khoa: true, chan: 'Câu trả lời đầu được giữ lại.' }),
      m(1, 'Gợi mở và tự sửa', 'Lưu phần sửa', [k('ket_qua_tu_kiem'), hinh('phang_tai', 'gap_tai'), vb('sua_tu_kiem', 'Sửa hoặc bổ sung câu cần xem lại', { tuy_chon: true })]),
      nopMan(2, 'Kiểm tra và nộp', 'Nộp bài & tự kiểm'),
    ] },

  { ma: 'NV03', ten: 'Đi tìm bằng chứng cho dự đoán', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'B', phut: 45, can_gv_duyet: false, ai: 'Chỉ hỏi khi em dừng lâu hoặc em bấm', dung_lau: true,
    mo_ta: 'Đối chiếu dự đoán, phân tích bằng chứng, điều chỉnh theo phần giáo viên chốt, vẽ sơ đồ.', buoc: ['Đối chiếu', 'Phân tích', 'Xem chốt', 'Nộp'],
    goi_y: ['Chi tiết nào trong hình cho thấy khả năng chịu tải? Em đang dựa vào bằng chứng nào?', 'Kết luận của em có hiện tượng nào làm bằng chứng không?'],
    man: [
      m(0, 'Đối chiếu dự đoán', 'Lưu & phân tích', [k('hai_du_doan'), xem('Dự đoán của em ở NV1 (chỉ xem)', 'NV01', ['du_doan_mau', 'du_doan_li_do']), vb('y_kien_dau', 'Em giải thích thế nào?')], { khoa: true, phut: '0–7 phút' }),
      m(1, 'Phân tích bằng chứng', 'Hoàn tất phân tích', [hinh('phang_mau', 'gap_mau', 'ong_mau', 'hop_mau'), xem('PHT01 từ NV2', 'NV02', ['kt_bien_dang', 'kt_hinh_dang', 'du_doan_1', 'du_doan_2']),
        vb('bang_chung', 'Bằng chứng em quan sát'), vb('giai_thich', 'Giải thích của em'), ngan('can_lam_ro', 'Điều còn cần làm rõ', { goi: 'Có thể ghi “Chưa có”' })], { khoa: true, phut: '7–20 phút', ai: true }),
      m(2, 'Xem phần giáo viên chốt', 'Lưu điều chỉnh', [k('chot'), xem('PHT01 từ NV2', 'NV02', ['kt_bien_dang', 'kt_hinh_dang']), vb('dieu_chinh', 'Sau khi đối chiếu, em giữ hoặc sửa điều gì? Vì sao?')], { can_chot: true, phut: '20–35 phút', ai: true }),
      m(2, 'Sơ đồ và kết luận của em', 'Xem lại bài', [anh('so_do', 'Sơ đồ: hai điểm tựa, mũi tên tải, vùng dự đoán biến dạng', { ve: true }), vb('ket_luan', 'Kết luận: tải trọng, hình dạng và khả năng chịu tải liên quan thế nào?'),
        nhac('Kiểm tra: đã có 2 điểm tựa, mũi tên tải đúng chỗ đặt, vùng em dự đoán biến dạng?', 'tim')], { phut: '35–45 phút', ai: true }),
      nopMan(3, 'Xem lại và nộp', 'Nộp bài'),
    ] },

  { ma: 'NV04', ten: 'Một phút giải thích, một bước chuẩn bị', vong: 1, noi_lam: 'Ở nhà', hop_phan: 'B', phut: 20, can_gv_duyet: false, ai: 'Chỉ hỗ trợ sau khi em gửi bài lần đầu',
    mo_ta: 'Tự kiểm 5 câu, viết lời giải thích, xem phản hồi và hoàn thiện.', buoc: ['Tự kiểm', 'Giải thích', 'Hoàn thiện'],
    goi_y: ['Nghĩ tới cách tải truyền qua các nếp gấp thay vì dồn vào một chỗ.'],
    man: [
      m(0, 'Sẵn sàng ôn nhanh nhé?', 'Bắt đầu', [hinh('phang', 'gap'), chu('Trả lời 5 câu ngắn, rồi viết lời giải thích của em.'), xem('Bài học trước (NV3)', 'NV03', ['ket_luan'])]),
      ...CAU_TU_KIEM.NV04.map((c, i) => m(0, `Tự kiểm · Câu ${i + 1}/5`, 'Tiếp tục', [tuKiem('NV04')[i]])),
      m(1, 'Giải thích theo cách của em', 'Gửi bài & xem phản hồi', [hinh('phang', 'gap'), vb('van_dung', 'Vì sao cùng một tờ A4, giấy gấp nếp chịu tải khác giấy phẳng?', { goi: 'Viết 3–4 câu giải thích…' }),
        tich('da_ro', 'Em đã rõ, không còn phân vân', { tuy_chon: true }), ngan('phan_van', 'Một điều em còn phân vân', { neu: { khoa: 'da_ro', khac: 'Có' } })], { khoa: true, chan: 'Gợi ý chỉ mở sau khi em gửi.' }),
      m(2, 'Xem lại đúng chỗ em cần', 'Xem câu cần sửa', [k('ket_qua_tu_kiem'), hinh('phang_tai', 'gap_tai'), ai('Gợi ý cho lời giải thích')]),
      m(2, 'Bổ sung một chút, rõ hơn rồi', 'Xem lại', [xem('Bài lần đầu', null, ['van_dung']), chon('giu_sua', 'Em chọn', ['Giữ nguyên bài làm', 'Sửa bài'], { kieu: 'radio' }),
        vb('van_dung_sau', 'Lời giải thích sau khi sửa', { neu: { khoa: 'giu_sua', bang: 'Sửa bài' } }), ngan('li_do_sua', 'Vì sao em sửa?', { neu: { khoa: 'giu_sua', bang: 'Sửa bài' } })]),
      nopMan(2, 'Nộp bài hoàn chỉnh', 'Nộp bài hoàn chỉnh'),
    ] },

  { ma: 'NV05', ten: 'Hai phương án, một lựa chọn có lí do', vong: 1, noi_lam: 'Ở nhà', hop_phan: 'B', phut: 20, can_gv_duyet: false, ai: 'Từ phương án B, khi em bấm', dung_lau: true,
    mo_ta: 'Phác thảo hai phương án, so sánh và chọn một.', buoc: ['Phác thảo', 'So sánh', 'Nộp bài'],
    goi_y: ['Hai phương án của em khác nhau ở phần chịu lực nào?', 'Bộ phận nào khiến em dự đoán cầu sẽ chắc hơn?', 'Dự đoán nào của em cần được kiểm tra khi thử tải?'],
    man: [
      m(0, 'Em sẽ thiết kế cây cầu nào?', 'Bắt đầu', [hinh('gian'), chu('Phác thảo 2 phương án khác nhau, chọn 1 phương án và giải thích.'), nhac(GIOI_HAN), xem('Kiến thức đã học (NV3)', 'NV03', ['ket_luan'])]),
      m(0, 'Phác thảo phương án A', 'Sang phương án B', [anh('anh_a', 'Ảnh bản phác thảo phương án A'), nhac('Ghi trên hình: phần chịu lực, mối nối, điểm dễ hỏng.'), so('giay_a', 'Giấy dự kiến (tờ)', 0, 20, { canh_bao_tren: 8 }), so('keo_a', 'Băng keo dự kiến (cm)', 0, 200, { canh_bao_tren: 60 })]),
      m(0, 'Thêm một phương án khác', 'So sánh hai phương án', [anh('anh_b', 'Ảnh bản phác thảo phương án B'), nhac('Thay đổi kết cấu hoặc cách bố trí phần chịu lực so với A.'), so('giay_b', 'Giấy dự kiến (tờ)', 0, 20, { canh_bao_tren: 8 }), so('keo_b', 'Băng keo dự kiến (cm)', 0, 200, { canh_bao_tren: 60 }), ai('Xin một câu gợi mở')]),
      m(1, 'Đặt hai ý tưởng cạnh nhau', 'Chọn phương án', [xem('Hai bản phác thảo', null, ['anh_a', 'anh_b', 'giay_a', 'keo_a', 'giay_b', 'keo_b']), tich('dat_nhip', 'Cả hai phương án vượt nhịp 30 cm và không có trụ giữa'),
        vb('ss_a', 'Phương án A: ưu điểm và hạn chế dự kiến'), vb('ss_b', 'Phương án B: ưu điểm và hạn chế dự kiến'), nhac('Em tự nhận xét; chưa có kết quả thử tải.', 'vang')]),
      m(2, 'Em ưu tiên phương án nào?', 'Xem lại & nộp', [chon('uu_tien', 'Phương án ưu tiên', ['A', 'B'], { kieu: 'radio' }), vb('li_do_chon', 'Vì sao em chọn?', { goi: 'Dựa vào kết cấu và khả năng chịu lực dự kiến…' }), vb('can_kiem_chung', 'Em cần thử để kiểm chứng điều gì?'), ai('Gợi ý để em xem lại lí do')]),
      nopMan(2, 'Hai ý tưởng, một lựa chọn', 'Nộp bài'),
    ] },

  { ma: 'NV06', ten: 'Hội đồng thiết kế: phương án nào đáng thử?', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'C', phut: 45, can_gv_duyet: true, ai: 'Gợi ý cách đặt câu hỏi và theo góp ý nhận được', dung_lau: true,
    mo_ta: 'Hoàn thiện bản vẽ, góp ý cho bạn, sửa theo góp ý và gửi cô duyệt.', buoc: ['Xem bài 5', 'Phản biện', 'Hoàn thiện'],
    goi_y: ['Em hãy xem cách nối các bộ phận đã được thể hiện rõ chưa.', 'Em muốn giữ hay thay đổi mối nối đó? Căn cứ của em là gì?'],
    man: [
      m(0, 'Tiếp tục ý tưởng từ NV5', 'Mở lại bài 5', [chu('Em đã có hai bản phác thảo và một phương án ưu tiên.'), nhac(GIOI_HAN)]),
      m(0, 'Xem lại lựa chọn của em', 'Hoàn thiện bản vẽ', [xem('Bài NV5 của em', 'NV05', ['anh_a', 'anh_b', 'uu_tien', 'li_do_chon', 'can_kiem_chung']), chon('chon_pa', 'Phương án em dùng', ['A', 'B'], { kieu: 'radio' }), vb('ly_do_ca_nhan', 'Lí do chọn kết cấu')], { phut: '5–10 phút' }),
      m(0, 'Bản vẽ của em – Lần 1', 'Lưu lần 1 & gửi góp ý', [anh('ban_ve_1', 'Bản vẽ lần 1 (ghi kích thước, phần chịu lực, mối nối)'), so('to_giay', 'Giấy dự kiến (tờ)', 0, 20, { canh_bao_tren: 8 }), so('bang_keo_cm', 'Băng keo dự kiến (cm)', 0, 200, { canh_bao_tren: 60 }), vb('cach_che_tao', 'Cách chế tạo dự kiến (ghi mỗi bước một dòng)')], { khoa: true, phut: '10–18 phút' }),
      m(1, 'Góp ý cho một bạn', 'Gửi 2 góp ý', [k('ban_hoc', { o: [['1', 'Câu hỏi / góp ý 1'], ['2', 'Câu hỏi / góp ý 2']] }), ai('Gợi ý cách đặt câu hỏi')], { gui_gop_y: true, phut: '18–28 phút' }),
      m(1, 'Nhận góp ý, sửa nếu cần', 'Lưu lần 2', [k('gop_y_nhan'), vb('giu_hay_sua', 'Em giữ hay sửa? Vì sao?'), anh('ban_ve_2', 'Bản vẽ lần 2 (nếu giữ nguyên, tải lại ảnh cũ)'), ai('Xin gợi ý cho chỗ đang vướng')], { phut: '28–35 phút' }),
      m(2, 'Trình bày và bảo vệ ý tưởng', 'Xem lại bài nộp', [xem('Dùng màn này khi trình bày', null, ['ban_ve_1', 'ban_ve_2', 'ly_do_ca_nhan', 'giu_hay_sua'])], { phut: '35–43 phút' }),
      nopMan(2, 'Kiểm tra và gửi duyệt', 'Nộp bài & gửi cô duyệt', [nhac('Dấu tích chỉ xác nhận đã có sản phẩm, chưa phải thiết kế được duyệt.', 'vang')]),
    ] },

  { ma: 'NV07', ten: 'Xưởng cầu giấy: làm theo bản vẽ', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'C', phut: 45, can_gv_duyet: true, can_truoc: 'NV06', ai: 'Chỉ khi em bấm (không nhắc vì ít thao tác)',
    mo_ta: 'Chế tạo theo bản vẽ đã duyệt, ghi nhật kí, tự kiểm và nhờ cô kiểm tra.', buoc: ['Chuẩn bị', 'Chế tạo', 'Kiểm tra'],
    goi_y: ['Mối nối đang bung ở vị trí nào so với bản vẽ?', 'Chỗ nào khác bản vẽ? Em đã ghi lại vì sao chưa?'],
    man: [
      m(0, 'Mở bản vẽ đã duyệt', 'Chuẩn bị chế tạo', [xem('Bản vẽ NV6 đã được duyệt', 'NV06', ['ban_ve_2', 'to_giay', 'bang_keo_cm']), nhac('Cần: 8 tờ A4, 60 cm băng keo, kéo, thước.'), tich('da_kiem_tra', 'Đã kiểm tra vật liệu và chỗ làm')], { phut: '0–5 phút' }),
      m(1, 'Làm theo thứ tự của em', 'Bắt đầu chế tạo', [xem('Trình tự em đã ghi ở NV6', 'NV06', ['cach_che_tao'])], { phut: '5–10 phút' }),
      m(1, 'Em làm cầu, hệ thống giữ bản vẽ', 'Em đã làm xong', [xem('Xem bản vẽ NV6', 'NV06', ['ban_ve_2']), anh('anh_cong_doan', 'Ảnh công đoạn', { toi_da_anh: 3 }), vb('thay_doi', 'Có thay đổi so với bản vẽ? Thay đổi gì, vì sao?', { tuy_chon: true }), ai('Cần gợi ý?')], { phut: '10–35 phút' }),
      m(2, 'Kiểm tra khi chưa đặt tải', 'Tiếp tục', [so('giay_thuc', 'Giấy đã dùng (tờ)', 0, 20, { canh_bao_tren: 8 }), so('keo_thuc', 'Băng keo đã dùng (cm)', 0, 200, { canh_bao_tren: 60 }),
        tich('tk_nhip', 'Nhịp 30 cm, không có trụ giữa'), tich('tk_moi_noi', 'Mối nối và hình dạng đúng bản vẽ'), tich('tk_on_dinh', 'Cầu ổn định trên hai điểm tựa khi chưa đặt tải'), nhac('Đây là em tự kiểm. Chưa đặt vật nặng lên cầu.', 'vang')], { phut: '35–42 phút' }),
      m(2, 'Lưu sản phẩm lần đầu', 'Xem lại', [anh('anh_toan_cau', 'Ảnh toàn cầu trên hai điểm tựa cách 30 cm'), anh('anh_moi_noi', 'Ảnh cận cảnh mối nối')], { phut: '42–45 phút' }),
      nopMan(2, 'Nhờ giáo viên kiểm tra', 'Nộp bài & nhờ cô kiểm tra'),
    ] },

  { ma: 'NV08', ten: 'Phòng thử tải: bằng chứng nói gì?', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'D', phut: 45, can_gv_duyet: false, can_truoc: 'NV07', ai: 'Chỉ ở bước phân tích, khi em bấm',
    mo_ta: 'Dự đoán trước, ghi từng mức tải, phân tích bằng chứng.', buoc: ['Dự đoán', 'Thử tải', 'Phân tích'],
    goi_y: ['Ảnh hoặc mức tải nào cho thấy mối nối bắt đầu bong?', 'Số em dự đoán khác kết quả bao nhiêu? Điều gì làm khác?'],
    man: [
      m(0, 'Sẵn sàng thử cầu phiên bản 1', 'Ghi dự đoán', [xem('Sản phẩm NV7', 'NV07', ['anh_toan_cau']), nhac('Đặt cầu trên hai điểm tựa cách 30 cm, tải đặt chính giữa. Tăng tải theo mức cô quy định.'), nhac('Không dùng tay đỡ cầu. Dừng ngay khi mất an toàn.', 'do')], { phut: '0–8 phút' }),
      m(0, 'Trước khi thử, em dự đoán…', 'Lưu dự đoán & thử tải', [so('du_doan_g', 'Tải cầu giữ ổn định được (g)', 0, 20000), ngan('du_doan_cho_hong', 'Chỗ dễ biến dạng hoặc hư hỏng'), vb('du_doan_vi_sao', 'Vì sao em nghĩ vậy?')], { khoa: true, phut: '8–12 phút' }),
      m(1, 'Ghi từng mức tải', 'Kết thúc thử tải', [bang('cac_muc', 'Các mức đã ghi', [
        { khoa: 'tai', nhan: 'Tải (g)', loai: 'so', max: 20000 }, { khoa: 'giay', nhan: 'Giữ (giây)', loai: 'so', max: 600 },
        { khoa: 'hien_tuong', nhan: 'Hiện tượng', loai: 'chon', lua_chon: ['Ổn định', 'Võng', 'Lệch', 'Bong mối nối', 'Khác'] },
        { khoa: 'du_gio', nhan: 'Đủ thời gian?', loai: 'chon', lua_chon: ['Có', 'Không'] }, { khoa: 'ghi_chu', nhan: 'Ghi chú', loai: 'van_ban', tuy_chon: true }])], { phut: '12–32 phút' }),
      m(2, 'Bằng chứng cho thấy điều gì?', 'Tiếp tục', [xem('Dự đoán ban đầu', null, ['du_doan_g', 'du_doan_cho_hong']), xem('Số liệu thực tế', null, ['cac_muc']), vb('hien_tuong', 'Hiện tượng em thấy (ở vị trí nào)'), vb('nguyen_nhan', 'Nguyên nhân em dự đoán'), ngan('bang_chung', 'Bằng chứng: mức tải, ảnh hoặc video nào?'), ai('Gợi ý để em xem lại bằng chứng')], { phut: '32–42 phút' }),
      m(2, 'Em muốn cải tiến điều gì?', 'Xem lại & nộp', [vb('cai_tien', 'Một hướng cải tiến, gắn với chỗ yếu hoặc nguyên nhân'), anh('anh_truoc', 'Ảnh trước khi thử tải'), anh('anh_sau', 'Ảnh sau khi thử tải'), nhac('Chỉ đề xuất, chưa sửa cầu trong nhiệm vụ này.', 'vang')], { phut: '32–42 phút' }),
      nopMan(2, 'Lưu kết quả thử tải lần 1', 'Nộp bài'),
    ] },

  { ma: 'NV09', ten: 'Hội chẩn kết cấu và đánh giá vòng 1', vong: 1, noi_lam: 'Trên lớp', hop_phan: 'D', phut: 25, can_gv_duyet: false, ai: 'Chỉ khi em bấm, ở bước phản hồi và đề xuất',
    mo_ta: 'Tự đánh giá, đánh giá bạn, phản hồi nhận xét và chọn một cải tiến.', buoc: ['Bằng chứng', 'Đánh giá', 'Chọn cải tiến'],
    goi_y: ['Ảnh hoặc mức tải nào hỗ trợ ý kiến của em?', 'Thay đổi này tác động vào nguyên nhân em đã xác định như thế nào?'],
    man: [
      m(0, 'Xem lại bằng chứng NV8', 'Bắt đầu tự đánh giá', [xem('Hồ sơ NV8', 'NV08', ['anh_sau', 'cac_muc', 'hien_tuong', 'nguyen_nhan']), nhac('Chưa sửa cầu trong nhiệm vụ này.', 'vang')], { phut: '0–4 phút' }),
      m(1, 'Tự đánh giá cầu của em', 'Lưu tự đánh giá', [...nhom('Tự đánh giá', ...rubric('tu')), ...nhom('Nhận xét của em', vb('van_de_noi_bat', 'Vấn đề nổi bật'), vb('nguyen_nhan_du_kien', 'Nguyên nhân dự kiến và bằng chứng'), ngan('y_tuong', 'Ý tưởng cải tiến ban đầu', { tuy_chon: true }))], { khoa: true, phut: '4–10 phút' }),
      m(1, 'Đánh giá bài của một bạn', 'Gửi đánh giá cho bạn', [k('ban_hoc', { o: [['uu_diem', 'Một ưu điểm'], ['han_che', 'Một hạn chế, kèm bằng chứng'], ['cau_hoi', 'Một câu hỏi phản biện']], rubric: true })], { gui_gop_y: true, phut: '10–15 phút' }),
      m(1, 'Xem bạn nhận xét gì', 'Lưu phản hồi', [k('gop_y_nhan'), chon('dong_thuan', 'Em đồng ý với nhận xét không?', ['Đồng thuận', 'Chưa đồng thuận', 'Chưa có nhận xét'], { kieu: 'radio' }), vb('phan_hoi', 'Vì sao? Dựa vào bằng chứng nào?'), ai('Gợi ý để em đối chiếu bằng chứng')], { phut: '15–19 phút' }),
      m(2, 'Chọn một cải tiến ưu tiên', 'Xem lại hồ sơ', [xem('Căn cứ của em', null, ['van_de_noi_bat', 'nguyen_nhan_du_kien', 'y_tuong']), vb('dieu_chinh_gi', 'Em sẽ điều chỉnh gì?'), vb('vi_sao_uu_tien', 'Vì sao ưu tiên cách đó?'), vb('mong_doi', 'Mong đợi thay đổi nào khi thử lại?'), nhac(GIOI_HAN), ai('Gợi ý để làm rõ lập luận')], { phut: '19–23 phút' }),
      nopMan(2, 'Gửi hồ sơ đánh giá vòng 1', 'Nộp bài'),
    ] },

  { ma: 'NV10', ten: 'Chọn thử thách thích ứng vòng 2', vong: 2, noi_lam: 'Trên lớp', hop_phan: 'D', phut: 20, can_gv_duyet: true, ai: 'Gợi ý nhiệm vụ theo hồ sơ riêng; làm rõ mục tiêu khi em bấm',
    mo_ta: 'Xem lại hồ sơ, nhận gợi ý, tự chọn thử thách, lập kế hoạch và gửi cô.', buoc: ['Xem hồ sơ', 'Chọn thử thách', 'Gửi duyệt'],
    goi_y: ['Dấu hiệu nào cho biết mục tiêu của em đã đạt?', 'Mục tiêu của em có đo được bằng số (gam, số tờ giấy) không?'],
    man: [
      m(0, 'Điểm nào em muốn cải thiện?', 'Xem gợi ý phù hợp', [xem('Kết quả thử tải (NV8)', 'NV08', ['anh_sau', 'cac_muc', 'hien_tuong']), xem('Đề xuất cải tiến (NV9)', 'NV09', ['van_de_noi_bat', 'dieu_chinh_gi'])], { phut: '0–3 phút' }),
      m(1, 'Hệ thống gợi ý, em quyết định', 'Xem yêu cầu nhiệm vụ', [k('de_xuat'), chon('chon_nv', 'Nhiệm vụ em chọn', THACH_THUC, { kieu: 'the' })], { phut: '3–6 phút' }),
      m(1, 'Em chọn nhiệm vụ nào?', 'Lập kế hoạch ngắn', [vb('vi_sao_chon', 'Vì sao em chọn?'), vb('van_de', 'Vấn đề cần cải tiến'), vb('bang_chung', 'Bằng chứng từ vòng 1'), chon('muc_ho_tro_can', 'Mức hỗ trợ em cần', ['Tự thực hiện', 'Nhận câu hỏi gợi mở', 'Trao đổi với giáo viên'], { kieu: 'radio' })], { phut: '6–9 phút' }),
      m(2, 'Kế hoạch cải tiến của em', 'Xem lại & gửi duyệt', [vb('muc_tieu', 'Mục tiêu cụ thể'), vb('cach_lam', 'Cách thực hiện (các bước chính)'), vb('cach_kiem_chung', 'Cách kiểm chứng (đo hoặc quan sát gì, cùng điều kiện lần 1)'), ngan('can_them', 'Vật liệu, thời gian, hỗ trợ cần thiết', { tuy_chon: true }), ai('Gợi ý để làm rõ mục tiêu')], { phut: '9–17 phút' }),
      nopMan(2, 'Gửi cô xem kế hoạch', 'Gửi giáo viên phê duyệt', [], { phut: '17–20 phút' }),
    ] },

  { ma: 'NV11A', ten: 'Bản vẽ cải tiến (trước khi chế tạo)', vong: 2, noi_lam: 'Ở nhà', hop_phan: 'D', phut: 20, can_gv_duyet: true, can_truoc: 'NV10', ai: 'Khi em bấm', dung_lau: true,
    mo_ta: 'Hoàn thiện bản vẽ phiên bản 2 và gửi cô duyệt.', buoc: ['Chuẩn bị', 'Bản vẽ'],
    goi_y: ['Mỗi thay đổi có gắn với một nguyên nhân hỏng ở vòng 1 không?'],
    man: [
      m(0, 'Tiếp tục nhiệm vụ đã duyệt', 'Chuẩn bị bản vẽ cải tiến', [xem('Kế hoạch cá nhân (NV10)', 'NV10', ['chon_nv', 'muc_tieu', 'cach_kiem_chung']), xem('Hồ sơ thử lần 1 (NV8)', 'NV08', ['anh_sau', 'cac_muc'])]),
      m(1, 'Bản vẽ cải tiến của em', 'Xem lại & gửi duyệt', [xem('Bản vẽ trước cải tiến', 'NV06', ['ban_ve_2']), anh('ban_ve', 'Ảnh bản vẽ mới'), vb('thay_doi', 'Giữ nguyên gì? Thay đổi gì, vì sao?'), nhac(GIOI_HAN), ai('Xin một câu gợi mở')]),
      nopMan(1, 'Gửi bản vẽ cho cô duyệt', 'Gửi bản vẽ cho cô duyệt'),
    ] },

  { ma: 'NV11B', ten: 'Chế tạo và thử lại vòng 2', vong: 2, noi_lam: 'Ở nhà', hop_phan: 'D', phut: 60, can_gv_duyet: false, can_truoc: 'NV11A', ai: 'Ở bước đối chiếu kết quả',
    mo_ta: 'Chế tạo theo bản vẽ đã duyệt, thử tải lần 2 cùng điều kiện, quyết định bước tiếp.', buoc: ['Chế tạo', 'Thử lại', 'Hoàn thiện'],
    goi_y: ['Ảnh nào cho thấy mối nối đã thay đổi?', 'Dữ liệu nào hỗ trợ nhận xét cầu ổn định hơn?'],
    man: [
      m(0, 'Chế tạo theo bản vẽ mới', 'Tiếp tục', [xem('Bản vẽ đã duyệt', 'NV11A', ['ban_ve']), so('giay_thuc', 'Giấy đã dùng (tờ)', 0, 20, { canh_bao_tren: 8 }), so('keo_thuc', 'Băng keo đã dùng (cm)', 0, 200, { canh_bao_tren: 60 }), anh('anh_che_tao', 'Ảnh công đoạn', { toi_da_anh: 3 }), vb('kho_khan', 'Khó khăn / thay đổi và lí do', { tuy_chon: true }), nhac('Nếu đổi kết cấu, hãy nhờ cô kiểm tra lại trước khi làm tiếp.', 'vang')]),
      m(1, 'Kiểm tra điều kiện thử lần 2', 'Bắt đầu ghi lần 2', [nhac('Cùng khoảng cách tựa, vị trí đặt tải, mức tăng tải, thời gian giữ như lần 1.'), chon('dieu_kien', 'Điều kiện lần 2 so với lần 1', ['Tương đương lần 1', 'Có khác biệt'], { kieu: 'radio' }), vb('khac_biet', 'Khác ở đâu?', { neu: { khoa: 'dieu_kien', bang: 'Có khác biệt' } }), tich('co_kiem_tra', 'Cô đã kiểm tra trực tiếp trước khi thử')]),
      m(1, 'Ghi kết quả thử tải lần 2', 'Kết thúc thử', [bang('cac_muc', 'Các mức đã ghi', [
        { khoa: 'tai', nhan: 'Tải (g)', loai: 'so', max: 20000 }, { khoa: 'giay', nhan: 'Giữ (giây)', loai: 'so', max: 600 },
        { khoa: 'hien_tuong', nhan: 'Hiện tượng', loai: 'chon', lua_chon: ['Ổn định', 'Võng', 'Lệch', 'Bong mối nối', 'Khác'] },
        { khoa: 'du_gio', nhan: 'Đủ thời gian?', loai: 'chon', lua_chon: ['Có', 'Không'] }, { khoa: 'ghi_chu', nhan: 'Vị trí hỏng / ghi chú', loai: 'van_ban', tuy_chon: true }]), anh('anh_thu', 'Ảnh thử tải lần 2', { toi_da_anh: 2 })]),
      m(2, 'Kết quả có đạt mục tiêu?', 'Ghi quyết định của em', [xem('Mục tiêu em đã chọn', 'NV10', ['chon_nv', 'muc_tieu']), k('so_sanh_lan'), vb('minh_chung_con_thieu', 'Minh chứng nào còn thiếu hoặc vấn đề cần xem lại?'), ai('Câu hỏi gợi mở theo hồ sơ của em')]),
      m(2, 'Em quyết định bước tiếp theo', 'Hoàn thiện hồ sơ', [chon('quyet_dinh', 'Em chọn', ['Giữ nguyên', 'Điều chỉnh', 'Thử lại khi được phép'], { kieu: 'radio' }), vb('vi_sao_quyet_dinh', 'Vì sao? Dựa vào bằng chứng nào?'), anh('ban_ve_moi', 'Bản vẽ mới (nếu có)', { tuy_chon: true })]),
      nopMan(2, 'Nộp hồ sơ cải tiến', 'Nộp bài'),
    ] },

  { ma: 'NV12', ten: 'Báo cáo: điều gì thực sự làm cầu khỏe hơn?', vong: 2, noi_lam: 'Ở nhà', hop_phan: 'D', phut: 30, can_gv_duyet: false, ai: 'Kiểm tra căn cứ khi em bấm', dung_lau: true,
    mo_ta: 'So sánh hai lần thử, viết báo cáo, góp ý và hoàn thiện.', buoc: ['So sánh', 'Báo cáo', 'Hoàn thiện'],
    goi_y: ['Dữ liệu nào hỗ trợ kết luận này?', 'Hai lần thử có khác điều kiện không?'],
    man: [
      m(0, 'Hai lần thử, một hồ sơ', 'Mở bảng so sánh', [xem('Lần 1 (NV8)', 'NV08', ['anh_truoc', 'anh_sau']), xem('Lần 2 (NV11b)', 'NV11B', ['anh_thu'])]),
      m(0, 'So sánh trước và sau', 'Viết nhận xét', [k('so_sanh_lan'), chon('dieu_kien', 'Điều kiện thử hai lần', ['Tương đương', 'Có khác biệt'], { kieu: 'radio' }), vb('khac_biet', 'Khác ở đâu?', { neu: { khoa: 'dieu_kien', bang: 'Có khác biệt' } })]),
      m(1, 'Điều chỉnh nào đáng chú ý nhất?', 'Tạo bản nháp báo cáo', [vb('thay_doi_gi', 'Em đã thay đổi gì, vì sao cho rằng có tác dụng?'), vb('bang_chung', 'Kết quả, bằng chứng nào hỗ trợ nhận xét?'), vb('gioi_han', 'Kết luận còn giới hạn gì?'), ai('Gợi ý để em kiểm tra căn cứ')], { khoa: true }),
      m(1, 'Xem báo cáo và tự đánh giá', 'Gửi bạn góp ý', [xem('Bản nháp báo cáo', null, ['thay_doi_gi', 'bang_chung', 'gioi_han']), ...nhom('Tự đánh giá', ...rubric('tu')), ...nhom('Điều em rút ra', ngan('hoc_duoc', 'Em học được…'), ngan('han_che', 'Một hạn chế…'), ngan('huong_tiep', 'Hướng tiếp theo…'), anh('tep_bao_cao', 'Ảnh báo cáo làm bằng công cụ khác (nếu có)', { toi_da_anh: 2, tuy_chon: true }))]),
      m(2, 'Nhận xét báo cáo của bạn', 'Gửi nhận xét', [k('ban_hoc', { o: [['hop_li', 'Giải pháp có hợp lí không? Vì sao?'], ['minh_chung', 'Minh chứng đủ chưa?'], ['khop', 'Kết luận có khớp dữ liệu không?']] })], { gui_gop_y: true }),
      m(2, 'Đọc góp ý, hoàn thiện báo cáo', 'Lưu bản hoàn thiện', [k('gop_y_nhan'), k('phan_hoi_gv'), vb('tiep_nhan', 'Em tiếp nhận hay chưa tiếp nhận góp ý nào? Vì sao?'), vb('ket_luan_cuoi', 'Yếu tố nào giúp cầu khỏe hơn? Bằng chứng nào cho thấy điều đó?')]),
      nopMan(2, 'Nộp báo cáo NV12', 'Nộp bài'),
    ] },
]

/** Mọi ô nhập của một nhiệm vụ, theo thứ tự xuất hiện. */
export const truongCua = (nv) => nv.man.flatMap((man) => man.khoi.filter((b) => b.k === 'truong'))
