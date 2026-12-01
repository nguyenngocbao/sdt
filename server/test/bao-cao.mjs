import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('báo cáo tự làm / có hỗ trợ (G4)', async ({ request, login, nop }) => {
  const hs = await login('duc.tran@sdt.local'), gv = await login('giaovien@sdt.local')
  const bc = async () => (await request('/api/ho-so/cua-toi', hs)).data.bao_cao
  const b0 = await bc()
  assert.deepEqual([b0.tong, b0.da_nop, b0.tu_lam, b0.co_ho_tro], [7, 0, 0, 0])

  await nop(hs, 'E1', { minh_chung_vien_dan: 1 })
  const e4 = await nop(hs, 'E4', { minh_chung_vien_dan: 1 })
  let b = await bc()
  assert.deepEqual([b.da_nop, b.tu_lam, b.co_ho_tro], [2, 2, 0], 'chưa có gợi ý nào tới em → cả hai tự làm')

  const cho = (await request('/api/gv/hang-cho', gv)).data.the.find((t) => String(t.phieu_id) === String(e4.id))
  await request(`/api/gv/duyet/${cho.id}`, gv, { quyet_dinh: 'GUI' })
  b = await bc()
  assert.deepEqual([b.tu_lam, b.co_ho_tro], [2, 0], 'gợi ý tới sau bài, chưa đổi bản đã nộp')

  await nop(hs, 'E4', { minh_chung_vien_dan: 2, thay_the_cho: e4.id })
  b = await bc()
  assert.equal(b.da_nop, 2, 'nộp lại không tăng số phiếu: đơn vị là loại phiếu')
  assert.deepEqual([b.tu_lam, b.co_ho_tro, b.theo_nguon.luat], [1, 1, 1])
  assert.ok(b.tu_lam + b.co_ho_tro === b.da_nop, 'tự làm + có hỗ trợ = đã nộp, không có phần thứ ba')
  assert.equal(JSON.stringify(b).includes('ai_lam'), false)
  console.log('PASS: đếm theo loại phiếu mới nhất; hỗ trợ chỉ tính khi gợi ý đến trước bản nộp.')

  const lop = (await request('/api/gv/bao-cao-lop', gv)).data
  assert.ok(lop.tong_lop.phieu_da_nop >= 2 && lop.tong_lop.tu_lam + lop.tong_lop.co_ho_tro === lop.tong_lop.phieu_da_nop)
  assert.equal((await request('/api/gv/bao-cao-lop', hs)).response.status, 403)
  console.log('PASS: báo cáo lớp khớp tổng; học sinh không xem được báo cáo lớp.')
})
