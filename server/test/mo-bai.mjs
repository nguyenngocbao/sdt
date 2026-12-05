/* Kiểm giáo viên mở từng bài cho lớp (G17) với PostgreSQL thật: node server/test/mo-bai.mjs */
import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('mở bài theo lớp: học sinh chỉ thấy bài đã mở (G17)', async ({ request, login, db, khaoSat }) => {
  const hs = await login('duc.tran@sdt.local'), hsB = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  await khaoSat(hs); await khaoSat(hsB)
  const thay = async (c) => (await request('/api/nv/cua-toi', c)).data.nv.map((x) => x.ma)
  const danhMuc = async (c) => (await request('/api/nv/danh-muc', c)).data.nv.map((n) => n.ma)
  const moBai = (ma, mo, c = gv) => request('/api/gv/mo-bai', c, { ma_nv: ma, mo })
  const gvXem = async () => (await request('/api/gv/mo-bai', gv)).data

  // Chưa mở bài nào: học sinh không thấy gì, mọi đường vào nhiệm vụ trả 404 (không lộ lộ trình).
  assert.deepEqual(await thay(hs), []); assert.deepEqual(await danhMuc(hs), [])
  const cuaToi = (await request('/api/nv/cua-toi', hs)).data
  assert.equal(cuaToi.chang, undefined, 'không gửi danh sách chặng cho học sinh')
  for (const [path, payload] of [['/api/nv/NV01', undefined], ['/api/nv/NV01/bat-dau', {}], ['/api/nv/NV01/goi-y', {}], ['/api/nv/NV01/nop', { du_lieu: {} }]]) {
    assert.equal((await request(path, hs, payload)).response.status, 404, path)
  }
  assert.equal((await request('/api/tong-quan/cua-toi', hs)).data.tien_do.tong, 0)
  assert.equal((await danhMuc(gv)).length, 13, 'giáo viên vẫn nhận đủ danh mục')
  let x = await gvXem()
  assert.equal(x.so_dang_mo, 0); assert.equal(x.tiep, 'NV01')
  console.log('PASS: chưa mở bài nào thì học sinh không thấy nhiệm vụ nào; API trả 404; giáo viên vẫn thấy đủ.')

  // Quyền và dữ liệu vào.
  assert.equal((await moBai('NV01', true, hs)).response.status, 403)
  assert.equal((await moBai('NV99', true)).response.status, 400)
  assert.equal((await request('/api/gv/mo-bai', gv, { ma_nv: 'NV01' })).response.status, 400, 'thiếu trạng thái')

  // Mở NV01: cả lớp thấy NV01 và chỉ NV01.
  const m1 = await moBai('NV01', true)
  assert.equal(m1.response.status, 201); assert.equal(m1.data.da_co, false)
  assert.equal((await moBai('NV01', true)).data.da_co, true, 'bấm lại không ghi thêm')
  assert.deepEqual(await thay(hs), ['NV01']); assert.deepEqual(await danhMuc(hsB), ['NV01'])
  assert.equal((await request('/api/nv/NV01', hs)).response.status, 200)
  assert.equal((await request('/api/nv/NV02', hs)).response.status, 404, 'NV02 chưa mở')
  assert.equal((await request('/api/tong-quan/cua-toi', hs)).data.tien_do.tong, 1)
  x = await gvXem()
  const nv01 = x.bai.find((b) => b.ma === 'NV01')
  assert.equal(nv01.mo, true); assert.equal(nv01.so_thay, nv01.so_hs); assert.equal(x.tiep, 'NV02')
  assert.equal((await request('/api/gv/nv/tien-do', gv)).data.nv.find((n) => n.ma === 'NV01').mo, true)
  console.log('PASS: mở NV01 thì cả lớp chỉ thấy NV01; bấm lại không trùng; bài tiếp theo là NV02.')

  // Mở bài thuộc chặng chưa mở: chưa ai thấy (vẫn giữ luật chốt chặng).
  assert.equal((await moBai('NV05', true)).response.status, 201)
  assert.ok(!(await thay(hs)).includes('NV05'))
  assert.equal((await gvXem()).bai.find((b) => b.ma === 'NV05').so_thay, 0)
  console.log('PASS: bài đã mở nhưng chặng chưa mở cho em thì em vẫn chưa thấy.')

  // Đóng bài: em đã bắt đầu vẫn thấy và làm tiếp; em chưa bắt đầu không thấy nữa.
  assert.equal((await request('/api/nv/NV01/bat-dau', hs, {})).response.status, 200)
  const d1 = await moBai('NV01', false)
  assert.equal(d1.response.status, 201); assert.equal(d1.data.mo, false)
  assert.deepEqual(await thay(hs), ['NV01'], 'đã bắt đầu thì vẫn thấy')
  assert.deepEqual(await thay(hsB), [], 'chưa bắt đầu thì không thấy nữa')
  assert.equal((await request('/api/nv/NV01', hsB)).response.status, 404)
  assert.equal((await gvXem()).bai.find((b) => b.ma === 'NV01').mo, false)
  assert.equal((await moBai('NV01', true)).response.status, 201, 'mở lại được')
  assert.deepEqual(await thay(hsB), ['NV01'])
  console.log('PASS: đóng bài thì em chưa bắt đầu không thấy nữa, em đã bắt đầu vẫn làm tiếp; mở lại được.')

  // Chỉ-thêm và nhật ký.
  const truoc = (await db.query('SELECT count(*)::int AS n FROM mo_bai')).rows[0].n
  await db.query('UPDATE mo_bai SET mo = false'); await db.query('DELETE FROM mo_bai')
  assert.equal((await db.query('SELECT count(*)::int AS n FROM mo_bai')).rows[0].n, truoc, 'mo_bai là chỉ-thêm')
  assert.deepEqual(await thay(hsB), ['NV01'])
  const nk = (await db.query("SELECT hanh_dong, count(*)::int AS n FROM nhat_ky_kiem_toan WHERE hanh_dong IN ('MO_BAI','DONG_BAI') GROUP BY hanh_dong ORDER BY hanh_dong")).rows
  assert.deepEqual(nk, [{ hanh_dong: 'DONG_BAI', n: 1 }, { hanh_dong: 'MO_BAI', n: 3 }])
  console.log('PASS: mo_bai chỉ-thêm; nhật ký ghi mở/đóng bài.')
}, {}, { moTatCa: false })
