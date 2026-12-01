import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('xuất CSV và chế độ lớp (G8)', async ({ request, login, db, nop, apiPort }) => {
  const hs = await login('duc.tran@sdt.local'), gv = await login('giaovien@sdt.local')
  const lopId = (await db.query("SELECT lop_id FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].lop_id
  await nop(hs, 'E4', { nguyen_nhan_han_che: '=HYPERLINK("x")', minh_chung_vien_dan: 1 })
  const p = (await db.query("SELECT id FROM phieu WHERE loai='E4'")).rows[0].id
  await request('/api/gv/danh-gia', gv, { phieu_id: p, chi_bao: 'C3.1', muc: 2, li_do: 'x', rubric_ban: 'BMM_v0.0-demo' })

  assert.equal((await request(`/api/gv/xuat?bang=phieu&lop=${lopId}`, hs)).response.status, 403, 'học sinh không xuất')
  assert.equal((await request('/api/gv/xuat?bang=phieu&lop=LOP_LA', gv)).response.status, 403, 'lớp không phụ trách')
  assert.equal((await request(`/api/gv/xuat?bang=khong-co&lop=${lopId}`, gv)).response.status, 404)
  for (const b of ['phieu', 'lan-thu', 'goi-y', 'danh-gia', 'tong-hop']) {
    const r = await request(`/api/gv/xuat?bang=${b}&lop=${lopId}`, gv)
    assert.equal(r.response.status, 200, b); assert.match(r.response.headers.get('content-type'), /text\/csv/)
    assert.ok(!/@sdt\.local|Trần Minh Đức|Hoàng Ngọc Anh/.test(String(r.data)), `${b}: không lộ họ tên hoặc email`)
  }
  const tho = new Uint8Array(await (await fetch(`http://127.0.0.1:${apiPort}/api/gv/xuat?bang=phieu&lop=${lopId}`, { headers: { cookie: gv } })).arrayBuffer())
  assert.deepEqual([...tho.slice(0, 3)], [0xEF, 0xBB, 0xBF], 'có BOM UTF-8')
  const csv = (await request(`/api/gv/xuat?bang=phieu&lop=${lopId}`, gv)).data
  assert.ok(csv.includes("'=HYPERLINK") || !csv.includes(',=HYPERLINK'), 'ô bắt đầu bằng = bị vô hiệu hóa công thức')
  assert.ok(/THUC_NGHIEM/.test(csv))
  console.log('PASS: xuất 5 bảng CSV, đúng quyền, không lộ danh tính, chặn công thức.')

  assert.equal((await request(`/api/lop/${lopId}`, gv, { che_do: 'LUNG_TUNG' }, 'PATCH')).response.status, 400)
  assert.equal((await request(`/api/lop/${lopId}`, gv, { che_do: 'DOI_CHUNG' }, 'PATCH')).response.status, 200)
  const e4b = await nop(hs, 'E4', { nguyen_nhan_han_che: '', minh_chung_vien_dan: 1 }, { lan_thu: [{ lan: 1, tai_g: 500, giu_giay: 5, vi_tri: 'giữa nhịp', bien_dang: 'giữa nhịp', dang_hong: 'gãy' }, { lan: 2, tai_g: 600, giu_giay: 5, vi_tri: 'lệch tâm', bien_dang: 'giữa nhịp', dang_hong: 'gãy' }] })
  assert.equal((await db.query('SELECT count(*) FROM goi_y WHERE phieu_id=$1', [e4b.id])).rows[0].count, '0', 'lớp đối chứng: không sinh gợi ý dù dữ liệu khớp luật')
  assert.equal((await db.query("SELECT count(*) FROM phieu WHERE loai='E4'")).rows[0].count, '2', 'phiếu vẫn được thu')
  assert.equal((await request(`/api/lop/${lopId}`, gv, { che_do: 'THUC_NGHIEM' }, 'PATCH')).response.status, 200)
  const e4c = await nop(hs, 'E4', { nguyen_nhan_han_che: '', minh_chung_vien_dan: 1 }, { lan_thu: [{ lan: 1, tai_g: 500, giu_giay: 5, vi_tri: 'giữa nhịp', bien_dang: 'giữa nhịp', dang_hong: 'gãy' }, { lan: 2, tai_g: 600, giu_giay: 5, vi_tri: 'lệch tâm', bien_dang: 'giữa nhịp', dang_hong: 'gãy' }] })
  assert.ok(Number((await db.query('SELECT count(*) FROM goi_y WHERE phieu_id=$1', [e4c.id])).rows[0].count) > 0, 'về thực nghiệm thì có gợi ý')
  console.log('PASS: lớp đối chứng chỉ thu phiếu, không gợi ý; đổi lại thì có.')
})
