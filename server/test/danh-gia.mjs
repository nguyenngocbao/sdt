import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('chấm chỉ báo và hồ sơ (G3)', async ({ request, login, db, nop }) => {
  const hs = await login('duc.tran@sdt.local'), hsKhac = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  const hoSo = async (cookie) => (await request('/api/ho-so/cua-toi', cookie)).data.chi_bao
  const o = (ds, cb) => ds.find((x) => x.chi_bao === cb)
  const cham = (b) => request('/api/gv/danh-gia', gv, { rubric_ban: 'BMM_v0.0-demo', li_do: 'Em nêu đúng hai yêu cầu có số đo.', ...b })

  assert.equal((await request('/api/ho-so/cua-toi', null)).response.status, 401)
  assert.equal((await request('/api/ho-so/cua-toi', gv)).response.status, 403, 'giáo viên không có hồ sơ của riêng mình')
  assert.equal(o(await hoSo(hs), 'A2.3').trang_thai, 'CHUA_CO_CO_HOI')

  const e1 = await nop(hs, 'E1', { minh_chung_vien_dan: 1 })
  assert.equal(o(await hoSo(hs), 'A2.3').trang_thai, 'CHO_GV')
  assert.equal(o(await hoSo(hs), 'B1.2').trang_thai, 'CHUA_CO_CO_HOI', 'chưa tới chặng E2')

  assert.equal((await cham({ phieu_id: e1.id, chi_bao: 'ZZ', muc: 3 })).response.status, 400)
  assert.equal((await cham({ phieu_id: e1.id, chi_bao: 'A2.3', muc: 5 })).response.status, 400)
  assert.equal((await cham({ phieu_id: e1.id, chi_bao: 'A2.3', muc: 3, li_do: '  ' })).response.status, 400, 'bắt buộc có lí do')
  assert.equal((await cham({ phieu_id: e1.id, chi_bao: 'B1.2', muc: 3 })).response.status, 400, 'chỉ báo B không chấm trên phiếu E1')
  assert.equal((await request('/api/gv/danh-gia', hs, { phieu_id: e1.id, chi_bao: 'A2.3', muc: 4, li_do: 'x', rubric_ban: 'v' })).response.status, 403, 'học sinh không tự chấm')
  console.log('PASS: chặn chấm sai chỉ báo, sai mức, thiếu lí do, sai quyền.')

  const k1 = await cham({ phieu_id: e1.id, chi_bao: 'A2.3', muc: 3 })
  assert.equal(k1.response.status, 201, JSON.stringify(k1.data))
  assert.equal(k1.data.danh_gia.boi_canh, 'DOC_LAP', 'chưa có gợi ý nào trước phiếu → độc lập')
  const a23 = o(await hoSo(hs), 'A2.3')
  assert.equal(a23.trang_thai, 'DOC_LAP'); assert.equal(a23.muc, 3)
  console.log('PASS: chấm lần đầu không gợi ý → DOC_LAP.')

  // E4 lần 1 → có gợi ý luật → GV gửi → em nộp lại E4 → chấm bản mới = CO_HO_TRO_LUAT
  const e4 = await nop(hs, 'E4', { minh_chung_vien_dan: 1 })
  const cho = (await request('/api/gv/hang-cho', gv)).data.the.find((t) => String(t.phieu_id) === String(e4.id))
  await request(`/api/gv/duyet/${cho.id}`, gv, { quyet_dinh: 'GUI' })
  assert.equal((await cham({ phieu_id: e4.id, chi_bao: 'C3.1', muc: 2 })).data.danh_gia.boi_canh, 'DOC_LAP', 'gợi ý đến sau bài, chưa ảnh hưởng bản này')
  const e4b = await nop(hs, 'E4', { minh_chung_vien_dan: 2, thay_the_cho: e4.id })
  assert.equal((await cham({ phieu_id: e4.id, chi_bao: 'D1.2', muc: 2 })).response.status, 409, 'chấm trên bản cũ bị chặn')
  assert.equal(o(await hoSo(hs), 'C3.1').trang_thai, 'CHO_GV', 'nộp lại → chờ chấm lại')
  assert.equal(o(await hoSo(hs), 'C3.1').muc_ban_cu, 2)
  const k2 = await cham({ phieu_id: e4b.id, chi_bao: 'C3.1', muc: 3 })
  assert.equal(k2.data.danh_gia.boi_canh, 'CO_HO_TRO_LUAT')
  assert.equal(o(await hoSo(hs), 'C3.1').trang_thai, 'CO_HO_TRO')
  console.log('PASS: bản nộp sau gợi ý được ghi CO_HO_TRO_LUAT; nộp lại thì chờ chấm lại.')

  assert.equal((await request(`/api/gv/cham/${'HS_KHONG_CO'}`, gv)).response.status, 404)
  const lop = (await request('/api/gv/lop', gv)).data.hoc_sinh
  const ma = lop.find((h) => h.ho_ten.includes('Đức'))?.ma ?? (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  const d = (await request(`/api/gv/cham/${ma}`, gv)).data
  assert.ok(d.phieu.length >= 3 && d.goi_y.length >= 1 && d.goi_y[0].quyet_dinh === null)
  assert.equal((await request(`/api/gv/cham/${ma}`, hsKhac)).response.status, 403)
  console.log('PASS: màn chấm có phiếu, gợi ý đã gửi và quyết định của em.')

  await db.query("UPDATE danh_gia SET muc = 1"); await db.query('DELETE FROM danh_gia')
  assert.ok(Number((await db.query('SELECT count(*) FROM danh_gia')).rows[0].count) >= 3, 'danh_gia append-only')
  console.log('PASS: danh_gia append-only.')
})
