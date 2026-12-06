/* Kiểm "việc cần làm" của giáo viên (G19) và dữ liệu timeline ở /api/gv/mo-bai, với PostgreSQL thật: node server/test/viec-can-lam.mjs */
import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('việc cần làm của giáo viên và timeline lộ trình bài (G19)', async ({ request, login, db, nop, khaoSat }) => {
  const hs = await login('duc.tran@sdt.local'), gv = await login('giaovien@sdt.local')
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  await khaoSat(hs)
  const viec = async () => { const r = await request('/api/gv/viec-can-lam', gv); assert.equal(r.response.status, 200, JSON.stringify(r.data)); return r.data }
  const chotCua = (v, c) => v.chot.find((x) => x.chot === c)

  assert.equal((await request('/api/gv/viec-can-lam', hs)).response.status, 403)
  let v = await viec()
  assert.equal(v.lop.id, '10A1'); assert.ok(v.si_so > 0)
  assert.deepEqual(v.cho_duyet, []); assert.deepEqual(v.cho_cham, [])
  assert.equal(v.bai_mo.so_dang_mo, 13); assert.equal(v.bai_mo.tong, 13); assert.equal(v.bai_mo.tiep, null)
  assert.equal(v.ap_dung_chot, true); assert.deepEqual(v.chot.map((c) => c.chot), ['NHANH', 'C1', 'C2', 'C3', 'CUOI'])
  assert.deepEqual(v.chot.map((c) => c.nv_moc), ['NV02', 'NV04', 'NV06', 'NV09', 'NV12'])
  assert.ok(v.chot.every((c) => c.so_toi_luc === 0 && c.so_da_chot === 0))
  console.log('PASS: chỉ giáo viên xem; lớp mới không có việc tồn; mốc chốt theo nhiệm vụ cuối của chặng.')

  // Nộp NV01, NV02: hai chỉ báo chờ chấm; chốt nhanh tới lúc với em này.
  const n1 = await nop(hs, 'NV01'); await nop(hs, 'NV02')
  v = await viec()
  assert.deepEqual(v.cho_cham.filter((c) => c.ma_hs === ma).map((c) => c.chi_bao).sort(), ['A2.3', 'B1.2'])
  assert.equal(chotCua(v, 'NHANH').so_toi_luc, 1); assert.equal(chotCua(v, 'C1').so_toi_luc, 0)
  // Chấm A2.3 thì ra khỏi hàng chờ chấm.
  assert.equal((await request('/api/gv/danh-gia', gv, { bai_id: n1.id, chi_bao: 'A2.3', muc: 3, li_do: 'Căn cứ trong bài.', rubric_ban: 'BMM_v0.0-demo' })).response.status, 201)
  v = await viec()
  assert.deepEqual(v.cho_cham.filter((c) => c.ma_hs === ma).map((c) => c.chi_bao), ['B1.2'])
  // Chốt nhanh em này thì hết tới lúc, đã chốt 1.
  assert.equal((await request('/api/gv/chot', gv, { chot: 'NHANH', quyet_dinh: [{ ma_hs: ma, nhanh: 'CHUAN', li_do: 'Thử.' }] })).response.status, 201)
  v = await viec()
  assert.equal(chotCua(v, 'NHANH').so_toi_luc, 0); assert.equal(chotCua(v, 'NHANH').so_da_chot, 1)
  console.log('PASS: bài nộp sinh chỉ báo chờ chấm, chấm xong thì hết; chốt nhanh tới lúc sau NV02 và hết khi đã chốt.')

  // Bài cần duyệt nằm trong cho_duyet, khớp hàng chờ duyệt.
  assert.equal((await request('/api/gv/chot/mo-chang', gv, { chang: 2 })).response.status, 201)
  await nop(hs, 'NV05'); await nop(hs, 'NV06')
  v = await viec()
  const hang = (await request('/api/gv/nv/hang-cho', gv)).data.hang
  assert.deepEqual(v.cho_duyet.map((b) => b.id), hang.map((b) => String(b.id)))
  assert.ok(v.cho_duyet.some((b) => b.ma_hs === ma && b.ma_nv === 'NV06' && b.nop_lai === false))
  assert.equal(v.cho_duyet[0].du_lieu, undefined, 'không gửi nội dung bài trong số đếm')
  assert.deepEqual(v.chang_da_mo, [2])
  console.log('PASS: bài chờ duyệt khớp hàng chờ duyệt, không kèm nội dung bài.')

  // Timeline: /api/gv/mo-bai có chặng của từng bài, trạng thái mở chặng và tóm tắt chốt.
  const mb = (await request('/api/gv/mo-bai', gv)).data
  assert.equal(mb.bai.find((b) => b.ma === 'NV05').chang, 2)
  assert.deepEqual(mb.chang.map((c) => [c.so, c.chot, c.mo_ca_lop]), [[1, 'C1', true], [2, 'C2', true], [3, 'C3', false], [4, 'CUOI', false]])
  assert.equal(mb.chang[1].so_em_mo, mb.si_so, 'mở chặng 2 cho cả lớp thì mọi em vào được')
  assert.equal(mb.chang[2].so_em_mo, 0)
  assert.equal(mb.ap_dung_chot, true); assert.equal(mb.chot.find((c) => c.chot === 'NHANH').so_da_chot, 1)
  console.log('PASS: dữ liệu timeline có chặng, số em đã vào chặng và tóm tắt chốt.')

  // Lớp đối chứng: không có chốt trong việc cần làm.
  await db.query("UPDATE lop_hoc SET che_do = 'DOI_CHUNG' WHERE id = '10A1'")
  v = await viec()
  assert.equal(v.ap_dung_chot, false); assert.deepEqual(v.chot, [])
  assert.equal((await request('/api/gv/mo-bai', gv)).data.ap_dung_chot, false)
  console.log('PASS: lớp đối chứng không có mục chốt.')
})
