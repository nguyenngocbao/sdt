import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('chấm chỉ báo trên bài nộp NV, tổng quan và lộ trình (G3/G5)', async ({ request, login, db, nop, khaoSat }) => {
  const hs = await login('duc.tran@sdt.local'), hsKhac = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  await khaoSat(hs)
  const o = (ds, cb) => ds.find((x) => x.chi_bao === cb)
  const hoSo = async () => (await request('/api/ho-so/cua-toi', hs)).data.chi_bao
  const cham = (b) => request('/api/gv/danh-gia', gv, { rubric_ban: 'BMM_v0.0-demo', li_do: 'Em nêu đúng hai yêu cầu có số đo.', ...b })

  assert.equal((await request('/api/ho-so/cua-toi', null)).response.status, 401)
  assert.equal((await request('/api/ho-so/cua-toi', gv)).response.status, 403)
  assert.equal(o(await hoSo(), 'A2.3').trang_thai, 'CHUA_CO_CO_HOI')

  const n1 = await nop(hs, 'NV01')
  assert.equal(o(await hoSo(), 'A2.3').trang_thai, 'CHO_GV')
  assert.equal(o(await hoSo(), 'B1.2').trang_thai, 'CHUA_CO_CO_HOI')
  assert.equal((await cham({ bai_id: n1.id, chi_bao: 'ZZ', muc: 3 })).response.status, 400)
  assert.equal((await cham({ bai_id: n1.id, chi_bao: 'A2.3', muc: 5 })).response.status, 400)
  assert.equal((await cham({ bai_id: n1.id, chi_bao: 'A2.3', muc: 3, li_do: '  ' })).response.status, 400, 'bắt buộc có lí do')
  assert.equal((await cham({ bai_id: n1.id, chi_bao: 'B1.2', muc: 3 })).response.status, 400, 'chỉ báo B1.2 thuộc NV02')
  assert.equal((await request('/api/gv/danh-gia', hs, { bai_id: n1.id, chi_bao: 'A2.3', muc: 4, li_do: 'x', rubric_ban: 'v' })).response.status, 403, 'học sinh không tự chấm')
  console.log('PASS: chặn chấm sai chỉ báo, sai mức, thiếu lí do, sai quyền.')

  const k1 = await cham({ bai_id: n1.id, chi_bao: 'A2.3', muc: 1 })
  assert.equal(k1.response.status, 201, JSON.stringify(k1.data))
  assert.equal(k1.data.danh_gia.boi_canh, 'DOC_LAP')
  assert.equal(o(await hoSo(), 'A2.3').trang_thai, 'DOC_LAP')
  console.log('PASS: bài không dùng gợi ý → DOC_LAP.')

  // NV03 có gợi ý → CO_HO_TRO; nộp lại → chờ chấm lại, chấm bản cũ bị chặn
  const n3 = await nop(hs, 'NV03', {}, { hoTro: true, maHs: ma })
  assert.equal((await cham({ bai_id: n3.id, chi_bao: 'B1.3', muc: 2 })).data.danh_gia.boi_canh, 'CO_HO_TRO')
  assert.equal(o(await hoSo(), 'B1.3').trang_thai, 'CO_HO_TRO')
  const n3b = await nop(hs, 'NV03', { ket_luan: 'Bản sửa' })
  assert.equal((await cham({ bai_id: n3.id, chi_bao: 'B1.3', muc: 3 })).response.status, 409, 'chấm trên bản cũ bị chặn')
  assert.equal(o(await hoSo(), 'B1.3').trang_thai, 'CHO_GV'); assert.equal(o(await hoSo(), 'B1.3').muc_ban_cu, 2)
  assert.equal((await cham({ bai_id: n3b.id, chi_bao: 'B1.3', muc: 3 })).data.danh_gia.boi_canh, 'DOC_LAP', 'bản nộp lại không dùng gợi ý')
  console.log('PASS: bối cảnh theo từng lượt làm; nộp lại thì chờ chấm lại.')

  const d = (await request(`/api/gv/cham/${ma}`, gv)).data
  assert.ok(d.bai.length >= 3 && d.chi_bao.length === 12)
  assert.equal((await request(`/api/gv/cham/${ma}`, hsKhac)).response.status, 403)
  assert.equal((await request('/api/gv/cham/HS_KHONG_CO', gv)).response.status, 404)
  console.log('PASS: màn chấm có bài nộp và 12 chỉ báo.')

  // Lộ trình: chỉ báo mức ≤ 2 → đề xuất nhiệm vụ bổ trợ; GV xác nhận; HS nộp bài làm
  await cham({ bai_id: n3b.id, chi_bao: 'B1.3', muc: 4 })
  const sinh = await request(`/api/gv/lo-trinh/${ma}`, gv, {})
  assert.equal(sinh.response.status, 201, JSON.stringify(sinh.data))
  const ids = sinh.data.lo_trinh.muc.map((m) => m.nhiem_vu_id)
  assert.deepEqual(ids, ['A23-1'], 'chỉ A2.3 mức 1; B1.3 đã mức 4')
  assert.equal((await request('/api/lo-trinh/cua-toi', hs)).data.lo_trinh, null, 'bản nháp ẩn với học sinh')
  assert.equal((await request(`/api/gv/lo-trinh/${sinh.data.lo_trinh.id}/xac-nhan`, hs, {})).response.status, 403)
  assert.equal((await request(`/api/gv/lo-trinh/${sinh.data.lo_trinh.id}/xac-nhan`, gv, {})).response.status, 201)
  const b = { nhiem_vu_id: 'A23-1', noi_dung: 'Chịu ít nhất 500 g trong 5 giây.', ma_gui: 'bl-0000001' }
  const hai = await Promise.all([request('/api/lo-trinh/bai-lam', hs, b), request('/api/lo-trinh/bai-lam', hs, b)])
  assert.deepEqual(hai.map((r) => r.response.status).sort(), [200, 201])
  console.log('PASS: lộ trình từ chỉ báo mức thấp; GV xác nhận; nộp bài làm không trùng.')

  await db.query("UPDATE danh_gia_nv SET muc = 1"); await db.query('DELETE FROM danh_gia_nv')
  assert.ok(Number((await db.query('SELECT count(*) FROM danh_gia_nv')).rows[0].count) >= 3, 'danh_gia_nv append-only')
  console.log('PASS: danh_gia_nv append-only.')
})
