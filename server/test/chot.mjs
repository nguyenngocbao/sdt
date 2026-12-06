/* Kiểm API chốt chặng (G14) với PostgreSQL thật: node server/test/chot.mjs */
import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('chốt chặng, điểm và quyết định nhánh (G14)', async ({ request, login, db, nop, khaoSat }) => {
  const hs = await login('duc.tran@sdt.local'), hsKhac = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  await khaoSat(hs); await khaoSat(hsKhac)
  const cuaEm = (d) => d.hoc_sinh.find((x) => x.ma === ma)
  const chot = (c) => request(`/api/gv/chot?chot=${c}`, gv)
  const ghi = (c, qd) => request('/api/gv/chot', gv, { chot: c, quyet_dinh: qd })

  assert.equal((await request('/api/gv/chot?chot=C1', hs)).response.status, 403)
  assert.equal((await chot('ZZ')).response.status, 400)
  console.log('PASS: chỉ giáo viên xem chốt; chốt sai bị chặn.')

  // Chốt nhanh: tự kiểm NV02 lần đầu (mốc) sai 2/3, giả thuyết bản đầu, tự tin 5/5
  await db.query("INSERT INTO nv_moc (ma_hs, ma_nv, man, du_lieu) VALUES ($1,'NV02',5,$2)", [ma, { tk1: 'Độ võng', tk2: 'Loại giấy', tk3: 'Giữ cùng giấy, nhịp, cách đặt tải' }])
  await db.query("INSERT INTO nv_moc (ma_hs, ma_nv, man, du_lieu) VALUES ($1,'NV01',3,$2)", [ma, { gia_thuyet: 'Mẫu B dùng nhiều giấy hơn.', tu_tin_truoc: 5 }])
  let e = cuaEm((await chot('NHANH')).data)
  assert.deepEqual(e.chot_nhanh.tu_kiem, { so_dung: 1, tong: 3 })
  assert.equal(e.chot_nhanh.gia_thuyet, 'Mẫu B dùng nhiều giấy hơn.')
  assert.equal(e.goi_y.nhanh, 'CUNG_CO'); assert.equal(e.goi_y.co, 'CHAC_MA_SAI')
  assert.equal((await request('/api/gv/chot/nhan-gia-thuyet', gv, { ma_hs: ma, loai: 'XYZ' })).response.status, 400)
  assert.equal((await request('/api/gv/chot/nhan-gia-thuyet', hs, { ma_hs: ma, loai: 'HINH_DANG' })).response.status, 403)
  const nhan = await request('/api/gv/chot/nhan-gia-thuyet', gv, { ma_hs: ma, loai: 'LUONG_GIAY' })
  assert.equal(nhan.response.status, 201); assert.equal(nhan.data.goi_y.nhanh, 'CUNG_CO')
  assert.equal(cuaEm((await chot('NHANH')).data).chot_nhanh.loai_gia_thuyet, 'LUONG_GIAY')
  console.log('PASS: chốt nhanh từ tự kiểm lần đầu, nhãn giả thuyết, cờ "chắc mà sai".')

  const r1 = await ghi('NHANH', [{ ma_hs: ma, nhanh: 'CHUAN' }])
  assert.equal(r1.response.status, 400); assert.match(r1.data.loi[0].message, /lí do/)
  assert.equal((await ghi('NHANH', [{ ma_hs: 'HS_KHONG_CO', nhanh: 'CHUAN', li_do: 'x' }])).response.status, 400)
  assert.equal((await ghi('NHANH', [{ ma_hs: ma, nhanh: 'ZZ' }])).response.status, 400)
  const r2 = await ghi('NHANH', [{ ma_hs: ma, nhanh: 'CHUAN', li_do: 'Em trả lời miệng tốt trong giờ.' }])
  assert.equal(r2.response.status, 201, JSON.stringify(r2.data)); assert.equal(r2.data.so_ghi, 1)
  assert.equal((await ghi('NHANH', [{ ma_hs: ma, nhanh: 'CHUAN', li_do: 'Em trả lời miệng tốt trong giờ.' }])).data.so_giu_nguyen, 1, 'bấm lại không ghi trùng')
  e = cuaEm((await chot('NHANH')).data)
  assert.equal(e.quyet_dinh.nhanh_gv, 'CHUAN'); assert.equal(e.quyet_dinh.nhanh_goi_y, 'CUNG_CO')
  console.log('PASS: khác gợi ý phải có lí do; ghi lại không trùng; lưu cả gợi ý lẫn quyết định.')

  // Chặng 1: chấm A2.3 = 4, B1.2 = 4, B1.3 = 3, đều tự làm → gợi ý Mở rộng, 11 × 10/48 = 2,29
  const cham = (bai_id, chi_bao, muc) => request('/api/gv/danh-gia', gv, { bai_id, chi_bao, muc, li_do: 'Căn cứ trong bài.', rubric_ban: 'BMM_v0.0-demo' })
  const n1 = await nop(hs, 'NV01'), n2 = await nop(hs, 'NV02'), n3 = await nop(hs, 'NV03')
  assert.equal(cuaEm((await chot('C1')).data).goi_y.nhanh, null, 'chưa chấm thì chưa gợi ý')
  await cham(n1.id, 'A2.3', 4); await cham(n2.id, 'B1.2', 4)
  e = cuaEm((await chot('C1')).data)
  assert.equal(e.goi_y.nhanh, 'CHUAN', 'chấm thiếu thì chưa lên Mở rộng'); assert.equal(e.goi_y.du_du_lieu, false)
  await cham(n3.id, 'B1.3', 3)
  e = cuaEm((await chot('C1')).data)
  assert.equal(e.goi_y.nhanh, 'MO_RONG'); assert.equal(e.chang.diem, 2.29); assert.equal(e.chang.toi_da, 2.5); assert.equal(e.luy_ke, 2.29)
  const dc = (await request(`/api/gv/cham/${ma}`, gv)).data
  assert.equal(dc.diem.chang[0].diem, 2.29); assert.equal(dc.diem.diem_chu_de, null)
  console.log('PASS: điểm chặng từ mức M (2,29/2,5) hiện ở màn chấm; gợi ý Mở rộng khi đủ điều kiện.')

  // Học sinh chỉ thấy điểm chặng đã chốt, không thấy tên nhánh
  let tq = (await request('/api/tong-quan/cua-toi', hs)).data
  assert.deepEqual(tq.diem.chang, [], 'chưa chốt chặng nào')
  assert.equal((await ghi('C1', [{ ma_hs: ma, nhanh: 'MO_RONG' }])).response.status, 201)
  tq = (await request('/api/tong-quan/cua-toi', hs)).data
  assert.equal(tq.diem.chang.length, 1); assert.equal(tq.diem.chang[0].diem, 2.29); assert.equal(tq.diem.luy_ke, 2.29)
  assert.ok(!/MO_RONG|CUNG_CO|nhanh/.test(JSON.stringify(tq.diem)), 'không lộ tên nhánh cho học sinh')
  assert.deepEqual((await request('/api/tong-quan/cua-toi', hsKhac)).data.diem.chang, [], 'cách ly học sinh')
  console.log('PASS: học sinh thấy điểm chặng sau khi chốt, không thấy tên nhánh.')

  // Xuất dữ liệu
  const x1 = await request('/api/gv/xuat?bang=quyet-dinh-nhanh&lop=10A1', gv)
  assert.equal(x1.response.status, 200); assert.match(x1.data, /chot,nhanh_goi_y,nhanh_gv,khac_goi_y/); assert.match(x1.data, /NHANH,CUNG_CO,CHUAN,true/)
  const x2 = await request('/api/gv/xuat?bang=diem-chang&lop=10A1', gv)
  assert.equal(x2.response.status, 200); assert.match(x2.data, new RegExp(`${ma},THUC_NGHIEM,3,2.29`))
  assert.equal((await request('/api/gv/xuat?bang=nhan-gia-thuyet&lop=10A1', gv)).response.status, 200)
  console.log('PASS: xuất CSV quyết định nhánh, điểm chặng, nhãn giả thuyết.')

  // Mở chặng: từng em khi giáo viên chốt em đó, hoặc cả lớp khi giáo viên bấm nút; máy chủ chặn chặng chưa mở
  const td = (c) => request('/api/nv/cua-toi', c)
  const thay = async (c) => (await td(c)).data.nv.map((x) => x.ma)
  let t = (await td(hs)).data
  assert.equal(t.chang, undefined, 'học sinh không nhận danh sách chặng (G17)')
  assert.ok((await thay(hs)).includes('NV05')); assert.ok(!(await thay(hs)).includes('NV07'))
  assert.equal(t.nv.find((x) => x.ma === 'NV05').chua_mo_chang, false)
  assert.equal((await request('/api/nv/NV05/bat-dau', hsKhac, {})).response.status, 404, 'chặng chưa mở: em không thấy nhiệm vụ')
  assert.equal((await request('/api/nv/NV05/bat-dau', hs, {})).response.status, 200, 'em đã được chốt thì chặng 2 mở cho riêng em')
  assert.equal((await request('/api/nv/NV07/bat-dau', hs, {})).response.status, 404, 'chặng 3 chưa mở dù chặng 2 mở')
  assert.ok(!(await thay(hsKhac)).includes('NV05'), 'em khác chưa được chốt thì chưa mở')
  console.log('PASS: chốt em nào thì mở chặng sau cho riêng em đó; máy chủ chặn chặng chưa mở.')

  await db.query("UPDATE lop_hoc SET che_do = 'DOI_CHUNG' WHERE id = '10A1'")
  assert.ok(!(await thay(hs)).includes('NV06'), 'lớp đối chứng không mở theo quyết định chốt')
  assert.ok((await thay(hs)).includes('NV05'), 'nhiệm vụ em đã bắt đầu vẫn thấy')
  assert.equal((await request('/api/gv/chot/mo-chang', hs, { chang: 2 })).response.status, 403)
  assert.equal((await request('/api/gv/chot/mo-chang', gv, { chang: 1 })).response.status, 400, 'chặng 1 luôn mở')
  assert.equal((await request('/api/gv/chot/mo-chang', gv, { chang: 5 })).response.status, 400)
  const m2 = await request('/api/gv/chot/mo-chang', gv, { chang: 2 })
  assert.equal(m2.response.status, 201); assert.equal(m2.data.da_mo, false)
  assert.equal((await request('/api/gv/chot/mo-chang', gv, { chang: 2 })).data.da_mo, true, 'bấm lại không tạo thêm')
  assert.ok((await thay(hs)).includes('NV06')); assert.ok((await thay(hsKhac)).includes('NV05'), 'cả lớp, kể cả lớp đối chứng')
  assert.deepEqual((await chot('C1')).data.chang_da_mo, [2])
  assert.equal((await db.query('SELECT count(*)::int AS n FROM mo_chang')).rows[0].n, 1)
  await db.query('UPDATE mo_chang SET chang = 3'); await db.query('DELETE FROM mo_chang')
  assert.equal((await db.query("SELECT count(*)::int AS n FROM mo_chang WHERE chang = 2")).rows[0].n, 1, 'mở chặng là chỉ-thêm')
  await db.query("UPDATE lop_hoc SET che_do = 'THUC_NGHIEM' WHERE id = '10A1'")
  console.log('PASS: nút mở chặng cho cả lớp (cả lớp đối chứng); chỉ giáo viên; bấm lại không trùng; chỉ-thêm.')

  // Lớp đối chứng: không có chốt
  await db.query("UPDATE lop_hoc SET che_do = 'DOI_CHUNG' WHERE id = '10A1'")
  assert.equal((await chot('C1')).data.ap_dung, false)
  assert.equal((await ghi('C1', [{ ma_hs: ma, nhanh: 'CHUAN', li_do: 'x' }])).response.status, 409)
  await db.query("UPDATE lop_hoc SET che_do = 'THUC_NGHIEM' WHERE id = '10A1'")
  console.log('PASS: lớp đối chứng không ghi được chốt.')

  await db.query('DELETE FROM quyet_dinh_nhanh'); await db.query('UPDATE quyet_dinh_nhanh SET nhanh_gv = $1', ['CUNG_CO'])
  assert.equal((await db.query("SELECT count(*)::int AS n FROM quyet_dinh_nhanh WHERE nhanh_gv = 'CUNG_CO'")).rows[0].n, 0)
  assert.equal((await db.query('SELECT count(*)::int AS n FROM quyet_dinh_nhanh')).rows[0].n, 2)
  await assert.rejects(db.query("INSERT INTO quyet_dinh_nhanh (ma_hs, chot, nhanh_goi_y, nhanh_gv, luat_phien_ban, gv) VALUES ($1,'C2','CHUAN','MO_RONG','v','GV01')", [ma]), 'khác gợi ý mà không lí do bị DB chặn')
  console.log('PASS: quyết định chỉ-thêm; DB chặn khác gợi ý mà không có lí do.')
})
