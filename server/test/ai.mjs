import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { setTimeout as delay } from 'node:timers/promises'
import { chayKiemThu } from './khung.mjs'
import { cauHinhAi, docKetQua, kiemCauHoi } from '../src/ai.mjs'

// Thuần: bộ lọc và đọc lược đồ
assert.equal(cauHinhAi({}), null, 'không có khóa thì tắt')
assert.equal(cauHinhAi({ AI_NHA_CUNG_CAP: 'khac', AI_API_KEY: 'x' }), null)
assert.ok(kiemCauHoi('Em nghĩ vì sao chỗ gia cố lại làm cầu chịu được nhiều hơn?').ok)
for (const xau of ['Em nên thêm băng keo vào giữa nhịp cho chắc?', 'Hãy giải thích rõ hơn lí do em chọn cách này?', 'Cầu em chịu được 800 g, vì sao như vậy?', 'Em giải thích chưa rõ.', 'Vì sao? Và vì sao nữa?'])
  assert.equal(kiemCauHoi(xau).ok, false, xau)
assert.equal(docKetQua('không phải json').loi, 'không phải JSON')
assert.equal(docKetQua('{"can_goi_y":false}').can_goi_y, false)
console.log('PASS: bộ lọc câu hỏi và đọc lược đồ AI.')

let cau = 'Em nghĩ phần em gia cố giúp chỗ gãy chịu lực khác đi như thế nào?', soGoi = 0, mode = 'ok'
const gia = createServer((req, res) => {
  soGoi++
  let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
    assert.match(req.headers.authorization ?? '', /^Bearer khoa-thu$/)
    if (mode === 'loi') { res.writeHead(500); return res.end('{}') }
    const noi = mode === 'khong' ? { can_goi_y: false } : { can_goi_y: true, cau_hoi: cau, trich_dan: 'em gia cố giữa nhịp', do_chac_chan: 0.7 }
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(noi) } }] }))
  })
})
await new Promise((r) => gia.listen(0, '127.0.0.1', r))
const cong = gia.address().port

await chayKiemThu('AI hẹp N5.2 (G6)', async ({ request, login, db, nop }) => {
  const hs = await login('duc.tran@sdt.local'), gv = await login('giaovien@sdt.local')
  const cho = async (dk) => { for (let i = 0; i < 60; i++) { const r = await dk(); if (r) return r; await delay(100) } return null }
  const lanGoi = async () => (await db.query('SELECT * FROM ai_lan_goi ORDER BY id')).rows
  await nop(hs, 'E2', { cho_doan_yeu: 'giữa nhịp', du_doan_tai_g: 600 })
  await nop(hs, 'E4', { nguyen_nhan_han_che: 'Giữa nhịp bị lõm', minh_chung_vien_dan: 1 })
  const e5 = (extra = {}) => nop(hs, 'E5', { nham_vao_nguyen_nhan: 'Giữa nhịp bị lõm', thay_doi: ['thêm gân'], giai_thich: 'Vì em thấy thêm vào thì chắc hơn.', du_doan_tai_moi_g: 700, ...extra })

  const p1 = await e5()
  await delay(300)
  assert.equal((await lanGoi()).length, 0, 'AI tắt: không gọi')
  assert.equal(soGoi, 0)
  console.log('PASS: không có khóa thì không gọi AI.')
  void p1
}, {})

await chayKiemThu('AI hẹp N5.2 bật (G6)', async ({ request, login, db, nop }) => {
  const hs = await login('duc.tran@sdt.local'), gv = await login('giaovien@sdt.local')
  const cho = async (dk) => { for (let i = 0; i < 80; i++) { const r = await dk(); if (r) return r; await new Promise((x) => setTimeout(x, 100)) } return null }
  const lanGoi = async () => (await db.query('SELECT * FROM ai_lan_goi ORDER BY id')).rows
  await nop(hs, 'E2', { cho_doan_yeu: 'giữa nhịp', du_doan_tai_g: 600 })
  await nop(hs, 'E4', { nguyen_nhan_han_che: 'Giữa nhịp bị lõm', minh_chung_vien_dan: 1 })
  const e5 = (extra = {}) => nop(hs, 'E5', { nham_vao_nguyen_nhan: 'Giữa nhịp bị lõm', thay_doi: ['thêm gân'], giai_thich: 'Vì em thấy thêm vào thì chắc hơn.', du_doan_tai_moi_g: 700, ...extra })

  const p = await e5()
  const l1 = await cho(async () => (await lanGoi())[0])
  assert.ok(l1, 'AI đã được gọi'); assert.equal(l1.ket_qua, 'GOI_Y')
  const g = (await db.query("SELECT * FROM goi_y WHERE nguon='AI'")).rows[0]
  assert.equal(g.nhanh, 'N5.2'); assert.equal(g.trang_thai, 'CHO'); assert.equal(g.bi_loc, false); assert.equal(g.model, 'mo-hinh-thu')
  const hang = (await request('/api/gv/hang-cho', gv)).data.the.filter((t) => String(t.phieu_id) === String(p.id))
  assert.ok(hang.some((t) => t.nhanh === 'N5.2'), 'gợi ý AI vào hàng chờ giáo viên')
  assert.equal((await request('/api/goi-y/cua-toi', hs)).data.goi_y.filter((x) => x.nhanh === 'N5.2').length, 0, 'em chưa thấy khi thầy cô chưa duyệt')
  console.log('PASS: AI đề xuất, vào hàng chờ, học sinh chưa thấy.')

  cau = 'Em nên thêm băng keo vào giữa nhịp?'
  const p2 = await e5({ giai_thich: 'Em thêm gân vì nghĩ chắc.' })
  await cho(async () => (await lanGoi()).length >= 2)
  const l2 = (await lanGoi())[1]
  assert.equal(l2.ket_qua, 'BI_LOC')
  assert.equal((await db.query("SELECT trang_thai, bi_loc FROM goi_y WHERE phieu_id=$1 AND nguon='AI'", [p2.id])).rows[0].trang_thai, 'BO')
  assert.ok(!(await request('/api/gv/hang-cho', gv)).data.the.some((t) => String(t.phieu_id) === String(p2.id) && t.nhanh === 'N5.2'), 'câu bị lọc không tới giáo viên')
  console.log('PASS: câu vi phạm bị lọc, ghi nhật ký, không tới giáo viên.')

  mode = 'loi'; const p3 = await e5({ giai_thich: 'Lần ba.' })
  await cho(async () => (await lanGoi()).length >= 3)
  assert.equal((await lanGoi())[2].ket_qua, 'LOI')
  assert.equal((await request('/api/gv/hang-cho', gv)).response.status, 200); void p3
  mode = 'khong'; await e5({ giai_thich: 'Lần bốn.' }); await cho(async () => (await lanGoi()).length >= 4)
  assert.equal((await lanGoi())[3].ket_qua, 'KHONG_CAN')
  console.log('PASS: AI lỗi hoặc không cần gợi ý thì chỉ ghi nhật ký, việc nộp bài không bị ảnh hưởng.')
  assert.equal(soGoi, 4)
  await db.query('UPDATE ai_lan_goi SET ket_qua=\'GOI_Y\''); await db.query('DELETE FROM ai_lan_goi')
  assert.equal((await lanGoi()).length, 4); console.log('PASS: ai_lan_goi append-only.')
}, { AI_NHA_CUNG_CAP: 'openai', AI_API_KEY: 'khoa-thu', AI_MODEL: 'mo-hinh-thu', AI_BASE_URL: `http://127.0.0.1:${cong}` })
gia.close()
