import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('quyết định gợi ý (G2)', async ({ request, login, db, nop }) => {
  const hs = await login('duc.tran@sdt.local'), hsKhac = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  const e4 = await nop(hs, 'E4', { minh_chung_vien_dan: 1 })
  const cho = (await request('/api/gv/hang-cho', gv)).data.the.find((t) => String(t.phieu_id) === String(e4.id))
  const qd = (cookie, id, b) => request(`/api/goi-y/${id}/quyet-dinh`, cookie, b)

  assert.equal((await qd(hs, cho.id, { lua_chon: 'DUNG' })).response.status, 404, 'gợi ý còn CHO chưa tới em')
  await request(`/api/gv/duyet/${cho.id}`, gv, { quyet_dinh: 'GUI' })
  assert.equal((await qd(null, cho.id, { lua_chon: 'DUNG' })).response.status, 401)
  assert.equal((await qd(gv, cho.id, { lua_chon: 'DUNG' })).response.status, 403, 'giáo viên không quyết định thay em')
  assert.equal((await qd(hsKhac, cho.id, { lua_chon: 'DUNG' })).response.status, 404, 'em khác không thấy gợi ý này')
  assert.equal((await qd(hs, cho.id, { lua_chon: 'LUNG_TUNG' })).response.status, 400)
  assert.equal((await qd(hs, cho.id, { lua_chon: 'KHONG_DUNG' })).response.status, 400, 'Không dùng bắt buộc có lí do')
  assert.equal((await qd(hs, cho.id, { lua_chon: 'DIEU_CHINH', ly_do: '   ' })).response.status, 400, 'Điều chỉnh bắt buộc có lí do')
  assert.equal((await qd(hs, cho.id, { lua_chon: 'DUNG', ly_do_nhanh: 'khong-co' })).response.status, 400)
  console.log('PASS: chặn sai quyền, sai lựa chọn, thiếu lí do bắt buộc.')

  const lanMot = { lua_chon: 'KHONG_DUNG', ly_do_nhanh: 'CHUA_DU_MINH_CHUNG', ly_do: 'Em chưa thấy số liệu nào cho thấy điều đó.', ma_gui: 'qd-0000001' }
  const hai = await Promise.all([qd(hs, cho.id, lanMot), qd(hs, cho.id, lanMot)])
  assert.deepEqual(hai.map((r) => r.response.status).sort(), [200, 201])
  assert.equal(Number((await db.query('SELECT count(*) FROM quyet_dinh_goi_y')).rows[0].count), 1)
  console.log('PASS: gửi lại cùng ma_gui không tạo dòng trùng.')

  assert.equal((await qd(hs, cho.id, { lua_chon: 'DIEU_CHINH', ly_do_nhanh: 'PHU_HOP_DU_LIEU', ly_do: 'Em đổi sang so lần thử 1 và 2.', ma_gui: 'qd-0000002' })).response.status, 201)
  const [g] = (await request('/api/goi-y/cua-toi', hs)).data.goi_y
  assert.equal(g.quyet_dinh.lua_chon, 'DIEU_CHINH')
  assert.equal(g.quyet_dinh.so_lan_doi, 1)
  const lop = (await request('/api/gv/trao-doi', gv)).data
  assert.equal(lop.muc[0].quyet_dinh.lua_chon, 'DIEU_CHINH', 'giáo viên thấy quyết định hiện hành')
  assert.equal((await db.query('SELECT count(*) FROM quyet_dinh_goi_y')).rows[0].count, '2', 'đổi ý là thêm dòng, giữ vết cũ')
  console.log('PASS: đổi ý giữ cả hai dòng; học sinh và giáo viên cùng thấy quyết định hiện hành.')

  await db.query("UPDATE quyet_dinh_goi_y SET ly_do = 'sửa'"); await db.query('DELETE FROM quyet_dinh_goi_y')
  assert.equal((await db.query('SELECT count(*) FROM quyet_dinh_goi_y')).rows[0].count, '2')
  console.log('PASS: quyet_dinh_goi_y append-only.')
})
