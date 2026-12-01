/* N5.2: giải thích ở E5 có nối được thay đổi với nguyên nhân và số liệu của E4 không?
 * Luật không đọc được ý câu chữ nên giao cho AI hẹp. AI chỉ được trả một câu hỏi mở; câu đó qua bộ lọc rồi vào hàng chờ giáo viên như mọi gợi ý khác. */
import { PROMPT_PHIEN_BAN, cauHinhAi, docKetQua, goiMoHinh, kiemCauHoi } from './ai.mjs'

const HE_THONG = `Bạn hỗ trợ giáo viên Công nghệ lớp 10 trong bài cầu giấy chịu lực. Em học sinh vừa nộp phiếu cải tiến (E5) kèm lời giải thích.
Nhiệm vụ DUY NHẤT: xét lời giải thích của em có nối được "điều em thay đổi" với "nguyên nhân hỏng em đã ghi ở lần thử trước" hay không.
- Nếu đã nối được, trả {"can_goi_y": false}.
- Nếu chưa, trả {"can_goi_y": true, "cau_hoi": "...", "trich_dan": "...", "do_chac_chan": 0..1}.
Quy tắc cho cau_hoi: đúng MỘT câu hỏi mở bằng tiếng Việt, kết thúc bằng dấu "?", dưới 300 ký tự, xưng "em". KHÔNG đưa đáp án, KHÔNG ra lệnh, KHÔNG đánh giá đúng sai, KHÔNG nêu con số tải. trich_dan là đoạn ngắn em đã viết mà câu hỏi bám vào.
Chỉ trả JSON, không thêm chữ nào khác.`

async function viDuMau(db) {
  const { rows } = await db.query(`SELECT bai_lam_tom_tat, cau_hoi_duyet FROM vi_du_mau WHERE nhanh = 'N5.2' AND dang_dung ORDER BY id DESC LIMIT 3`)
  return rows.map((r, i) => `Ví dụ ${i + 1}\nBài của em: ${r.bai_lam_tom_tat}\nCâu hỏi thầy cô đã duyệt: ${r.cau_hoi_duyet}`).join('\n\n')
}

const cat = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

/** Gọi sau khi phiếu đã commit. Không ném lỗi ra ngoài: AI hỏng không được làm hỏng việc nộp bài. */
export async function taoGoiYAi(pool, phieuId, env = process.env) {
  const cfg = cauHinhAi(env)
  if (!cfg) return { bo_qua: 'AI chưa bật' }
  const t0 = Date.now()
  let phieu
  try {
    ;({ rows: [phieu] } = await pool.query('SELECT * FROM phieu WHERE id = $1', [phieuId]))
    if (!phieu || phieu.loai !== 'E5' || phieu.nhap_ho) return { bo_qua: 'không phải E5 do em nộp' }
    if (!(await lopChoPhepAi(pool, phieu.ma_hs))) return { bo_qua: 'lớp không dùng AI' }
    const { rows: daCo } = await pool.query(`SELECT 1 FROM ai_lan_goi WHERE phieu_id = $1 LIMIT 1`, [phieuId])
    if (daCo.length) return { bo_qua: 'đã gọi cho phiếu này' }
    const giaiThich = cat(phieu.noi_dung?.giai_thich, 1200)
    if (!giaiThich) return { bo_qua: 'không có lời giải thích' }
    const { rows: [e4] } = await pool.query(`SELECT * FROM phieu WHERE ma_hs = $1 AND loai = 'E4' AND id < $2 ORDER BY id DESC LIMIT 1`, [phieu.ma_hs, phieuId])
    if (!e4) return { bo_qua: 'chưa có E4' }
    const nguoiDung = [
      await viDuMau(pool),
      `Nguyên nhân hạn chế em ghi ở E4: ${cat(e4.noi_dung?.nguyen_nhan_han_che, 600) || '(để trống)'}`,
      `Em nhắm vào nguyên nhân: ${cat(phieu.noi_dung?.nham_vao_nguyen_nhan, 300)}`,
      `Thay đổi em làm: ${cat([...(phieu.noi_dung?.thay_doi ?? []), phieu.noi_dung?.thay_doi_chu].filter(Boolean).join('; '), 400)}`,
      `Lời giải thích của em: ${giaiThich}`,
    ].filter(Boolean).join('\n\n')
    const ghi = (ket_qua, chi_tiet, goi_y_id = null) => pool.query(
      `INSERT INTO ai_lan_goi (phieu_id, ma_hs, nhanh, nha_cung_cap, model, prompt_phien_ban, ket_qua, chi_tiet, thoi_gian_ms, goi_y_id) VALUES ($1,$2,'N5.2',$3,$4,$5,$6,$7,$8,$9)`,
      [phieuId, phieu.ma_hs, cfg.nha_cung_cap, cfg.model, PROMPT_PHIEN_BAN, ket_qua, chi_tiet, Date.now() - t0, goi_y_id])
    let kq
    try { kq = docKetQua(await goiMoHinh(cfg, HE_THONG, nguoiDung)) } catch (e) { await ghi('LOI', cat(e.message, 200)); return { loi: e.message } }
    if (kq.loi) { await ghi('LOI', kq.loi); return { loi: kq.loi } }
    if (!kq.can_goi_y) { await ghi('KHONG_CAN', null); return { khong_can: true } }
    const kiem = kiemCauHoi(kq.cau_hoi)
    const canCu = kq.trich_dan || giaiThich.slice(0, 200)
    const { rows: [g] } = await pool.query(
      `INSERT INTO goi_y (ma_hs, phieu_id, nhanh, can_cu, noi_dung, nguon, model, prompt_phien_ban, do_chac_chan, bi_loc, trang_thai) VALUES ($1,$2,'N5.2',$3,$4,'AI',$5,$6,$7,$8,$9) RETURNING id`,
      [phieu.ma_hs, phieuId, canCu, kiem.ok ? kq.cau_hoi.trim() : cat(kq.cau_hoi, 300), cfg.model, PROMPT_PHIEN_BAN, kq.do_chac_chan, !kiem.ok, kiem.ok ? 'CHO' : 'BO'])
    await ghi(kiem.ok ? 'GOI_Y' : 'BI_LOC', kiem.ok ? null : kiem.ly_do, g.id)
    return { goi_y_id: g.id, bi_loc: !kiem.ok }
  } catch (e) {
    console.error('Gợi ý AI lỗi:', e.message)
    return { loi: e.message }
  }
}

/** Lớp đối chứng không bao giờ gọi AI. */
export async function lopChoPhepAi(db, maHs) {
  const { rows: [l] } = await db.query('SELECT l.che_do FROM hoc_sinh h JOIN lop_hoc l ON l.id = h.lop_id WHERE h.ma = $1', [maHs])
  return l?.che_do !== 'DOI_CHUNG'
}
