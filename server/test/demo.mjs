import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'
import { chayDemo, diaChiChoPhep } from '../../scripts/demo-3-hoc-sinh.mjs'

assert.ok(diaChiChoPhep('http://localhost:3000')); assert.ok(diaChiChoPhep('https://stg-sdt.trankimphuong.id.vn'))
assert.ok(!diaChiChoPhep('https://sdt.trankimphuong.id.vn'), 'bản thật bị từ chối')
console.log('PASS: chỉ cho chạy ở localhost hoặc stg.')

await chayKiemThu('demo 3 học sinh (G9)', async ({ request, login, db, apiPort }) => {
  await chayDemo(`http://127.0.0.1:${apiPort}`, () => {})
  const hs = await login('duc.tran@sdt.local')
  const ho = (await request('/api/ho-so/cua-toi', hs)).data
  assert.equal(ho.bao_cao.da_nop, 1)
  assert.equal((await request('/api/lo-trinh/cua-toi', hs)).data.lo_trinh.muc.length >= 1, true)
  assert.ok(Number((await db.query('SELECT count(*) FROM quyet_dinh_goi_y')).rows[0].count) >= 2)
  assert.ok(Number((await db.query('SELECT count(*) FROM danh_gia')).rows[0].count) === 3)
  console.log('PASS: kịch bản demo chạy hết trên API thật, có dữ liệu ở mọi màn.')
})
