import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('lộ trình cá nhân (G5)', async ({ request, login, db, nop }) => {
  const hs = await login('duc.tran@sdt.local'), hsKhac = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma

  assert.equal((await request(`/api/gv/lo-trinh/${ma}`, gv, {})).response.status, 422, 'chưa chấm gì thì chưa đề xuất được')
  const e1 = await nop(hs, 'E1', { minh_chung_vien_dan: 1 })
  assert.equal((await request('/api/gv/danh-gia', gv, { phieu_id: e1.id, chi_bao: 'A2.3', muc: 1, li_do: 'Còn dùng từ "chắc".', rubric_ban: 'BMM_v0.0-demo' })).response.status, 201)
  const e4 = await nop(hs, 'E4', { minh_chung_vien_dan: 1 })
  assert.equal((await request('/api/gv/danh-gia', gv, { phieu_id: e4.id, chi_bao: 'D1.2', muc: 4, li_do: 'Đủ.', rubric_ban: 'BMM_v0.0-demo' })).response.status, 201)
  assert.equal((await request('/api/gv/danh-gia', gv, { phieu_id: e4.id, chi_bao: 'C3.1', muc: 2, li_do: 'Lệch bản vẽ.', rubric_ban: 'BMM_v0.0-demo' })).response.status, 201)

  const sinh = await request(`/api/gv/lo-trinh/${ma}`, gv, {})
  assert.equal(sinh.response.status, 201, JSON.stringify(sinh.data))
  const ids = sinh.data.lo_trinh.muc.map((m) => m.nhiem_vu_id)
  assert.deepEqual(ids, ['A23-1', 'C31-1'], 'mức thấp trước; chỉ báo M4 không sinh nhiệm vụ')
  assert.equal((await request('/api/lo-trinh/cua-toi', hs)).data.lo_trinh, null, 'học sinh chưa thấy bản nháp')
  assert.equal((await request('/api/lo-trinh/bai-lam', hs, { nhiem_vu_id: 'A23-1', noi_dung: 'x' })).response.status, 404, 'chưa xác nhận thì chưa nộp được')
  console.log('PASS: luật sinh đúng chỉ báo, đúng thứ tự; bản nháp ẩn với học sinh.')

  assert.equal((await request(`/api/gv/lo-trinh/${sinh.data.lo_trinh.id}/xac-nhan`, hs, {})).response.status, 403)
  assert.equal((await request(`/api/gv/lo-trinh/${sinh.data.lo_trinh.id}/xac-nhan`, gv, { bo: ids })).response.status, 400, 'không được bỏ hết')
  const xn = await request(`/api/gv/lo-trinh/${sinh.data.lo_trinh.id}/xac-nhan`, gv, { bo: ['C31-1'] })
  assert.equal(xn.response.status, 201)
  assert.equal((await request(`/api/gv/lo-trinh/${sinh.data.lo_trinh.id}/xac-nhan`, gv, {})).response.status, 409, 'xác nhận hai lần')
  const cua = (await request('/api/lo-trinh/cua-toi', hs)).data.lo_trinh
  assert.deepEqual(cua.muc.map((m) => m.nhiem_vu_id), ['A23-1'], JSON.stringify(cua))
  console.log('PASS: giáo viên bỏ bớt rồi xác nhận; học sinh chỉ thấy bản đã xác nhận.')

  const b = { nhiem_vu_id: 'A23-1', noi_dung: 'Chịu ít nhất 500 g trong 5 giây.', ma_gui: 'bl-0000001' }
  assert.equal((await request('/api/lo-trinh/bai-lam', hs, { ...b, nhiem_vu_id: 'C31-1' })).response.status, 404, 'nhiệm vụ đã bị bỏ')
  assert.equal((await request('/api/lo-trinh/bai-lam', hs, { ...b, noi_dung: '  ' })).response.status, 400)
  assert.equal((await request('/api/lo-trinh/bai-lam', hsKhac, b)).response.status, 404, 'em khác chưa có lộ trình')
  const hai = await Promise.all([request('/api/lo-trinh/bai-lam', hs, b), request('/api/lo-trinh/bai-lam', hs, b)])
  assert.deepEqual(hai.map((r) => r.response.status).sort(), [200, 201], JSON.stringify(hai.map((r) => r.data)))
  const sau = (await request('/api/lo-trinh/cua-toi', hs)).data.lo_trinh
  assert.equal(sau.muc[0].bai_lam.length, 1)
  assert.equal((await request(`/api/gv/lo-trinh/${ma}`, gv)).data.da_xac_nhan.muc[0].bai_lam.length, 1, 'giáo viên thấy bài làm')
  console.log('PASS: nộp bài lộ trình không trùng; giáo viên xem được.')

  await db.query("UPDATE lo_trinh SET trang_thai='NHAP'"); await db.query('DELETE FROM bai_lam_lo_trinh')
  assert.equal((await db.query("SELECT count(*) FROM lo_trinh WHERE trang_thai='DA_XAC_NHAN'")).rows[0].count, '1')
  assert.equal((await db.query('SELECT count(*) FROM bai_lam_lo_trinh')).rows[0].count, '1')
  console.log('PASS: lộ trình và bài làm append-only.')
})
