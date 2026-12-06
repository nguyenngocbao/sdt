/* Kiểm dữ liệu luồng giáo viên theo lớp (G20): trang chủ, danh sách em theo bài, bảng học sinh. node server/test/lop-gv.mjs */
import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('trang chủ, bài theo lớp, bảng học sinh (G20)', async ({ request, login, db, nop, khaoSat }) => {
  const hs = await login('duc.tran@sdt.local'), gv = await login('giaovien@sdt.local')
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  await khaoSat(hs)
  for (const path of ['/api/gv/trang-chu', '/api/gv/hoc-sinh-lop', '/api/gv/bai/NV01']) assert.equal((await request(path, hs)).response.status, 403, path)
  assert.equal((await request('/api/gv/bai/NV99', gv)).response.status, 404)

  // Trang chủ: lớp 10A1, chưa có việc.
  let tc = (await request('/api/gv/trang-chu', gv)).data
  const l = tc.lop.find((x) => x.id === '10A1')
  assert.ok(l && l.si_so > 0); assert.equal(l.so_bai_mo, 13); assert.equal(l.bai_dang_hoc.ma, 'NV12'); assert.equal(l.so_viec, 0)
  assert.deepEqual(tc.viec.filter((v) => v.lop_id === '10A1'), [])
  console.log('PASS: trang chủ liệt kê lớp, bài đang học, chưa có việc.')

  // Em nộp NV01: bài NV01 có em cần chấm, đứng đầu danh sách; trang chủ có việc CHAM.
  const n1 = await nop(hs, 'NV01'); await nop(hs, 'NV02')
  let b = (await request('/api/gv/bai/NV01', gv)).data
  assert.equal(b.bai.ma, 'NV01'); assert.equal(b.bai.chang, 1); assert.equal(b.bai.mo, true); assert.deepEqual(b.bai.chi_bao, ['A2.3'])
  assert.equal(b.hoc_sinh[0].ma, ma); assert.equal(b.hoc_sinh[0].can_co, 'CHAM'); assert.equal(b.hoc_sinh[0].trang_thai, 'DA_NOP')
  assert.ok(b.hoc_sinh.slice(1).every((h) => h.can_co === null && h.trang_thai === 'CHUA_NOP'))
  tc = (await request('/api/gv/trang-chu', gv)).data
  const viec = tc.viec.filter((v) => v.lop_id === '10A1')
  assert.deepEqual(viec.map((v) => v.loai), ['KET_QUA_PHAN', 'CHAM'], 'kết quả phần (chốt nhanh) trước chấm')
  assert.equal(viec[1].so, 2); assert.deepEqual(viec[1].ma_nv.sort(), ['NV01', 'NV02'])
  // Chấm xong thì hết cần cô.
  assert.equal((await request('/api/gv/danh-gia', gv, { bai_id: n1.id, chi_bao: 'A2.3', muc: 3, li_do: 'Căn cứ.', rubric_ban: 'BMM_v0.0-demo' })).response.status, 201)
  b = (await request('/api/gv/bai/NV01', gv)).data
  assert.equal(b.hoc_sinh.find((h) => h.ma === ma).can_co, null); assert.equal(b.hoc_sinh.find((h) => h.ma === ma).cham[0].muc, 3)
  console.log('PASS: danh sách em theo bài: cần chấm lên đầu, chấm xong thì hết; trang chủ xếp việc theo mức gấp.')

  // Bài cần duyệt: NV06 chờ duyệt có nop_id, việc DUYET đứng đầu trang chủ.
  assert.equal((await request('/api/gv/chot/mo-chang', gv, { chang: 2 })).response.status, 201)
  await nop(hs, 'NV05'); const n6 = await nop(hs, 'NV06')
  b = (await request('/api/gv/bai/NV06', gv)).data
  const e6 = b.hoc_sinh.find((h) => h.ma === ma)
  assert.equal(e6.can_co, 'DUYET'); assert.equal(e6.nop_id, String(n6.id)); assert.equal(b.bai.can_gv_duyet, true)
  tc = (await request('/api/gv/trang-chu', gv)).data
  assert.equal(tc.viec[0].loai, 'DUYET'); assert.equal(tc.viec[0].ma_nv, 'NV06')
  console.log('PASS: bài chờ duyệt có mã bài nộp để duyệt, đứng đầu việc cần làm.')

  // Bảng học sinh: số bài đã làm, điểm phần 1, việc cô cần làm.
  const bh = (await request('/api/gv/hoc-sinh-lop', gv)).data
  const e = bh.hoc_sinh.find((h) => h.ma === ma)
  assert.equal(bh.tong_bai, 13); assert.equal(e.da_lam, 4); assert.equal(e.diem.chang[0].so_da_cham, 1)
  assert.deepEqual(e.duyet, ['NV06']); assert.ok(e.cham.some((c) => c.chi_bao === 'B1.2'))
  console.log('PASS: bảng học sinh có số bài đã làm, điểm từng phần, bài chờ duyệt và chỉ báo chờ chấm.')

  // Lớp chưa mở bài nào: việc MO_BAI (bài đầu tiên).
  await db.query("INSERT INTO lop_hoc (id, ten, nam_hoc) VALUES ('10Z9', 'Lớp thử', '2025–2026')")
  await db.query("INSERT INTO giao_vien_lop (giao_vien_id, lop_id) SELECT id, '10Z9' FROM nguoi_dung WHERE email = 'giaovien@sdt.local'")
  tc = (await request('/api/gv/trang-chu', gv)).data
  assert.deepEqual(tc.viec.filter((v) => v.lop_id === '10Z9').map((v) => v.loai), ['THEM_HOC_SINH'], 'lớp chưa có em thì nhắc thêm học sinh')
  assert.equal(tc.lop.find((x) => x.id === '10Z9').bai_dang_hoc, null)
  console.log('PASS: lớp mới chưa có em thì việc là thêm học sinh.')
})
