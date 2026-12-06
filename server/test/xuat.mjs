import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

await chayKiemThu('xuất CSV và lớp đối chứng (G8)', async ({ request, login, db, nop, khaoSat, apiPort }) => {
  const hs = await login('duc.tran@sdt.local'), gv = await login('giaovien@sdt.local')
  const lopId = (await db.query("SELECT lop_id FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].lop_id
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  await khaoSat(hs)
  const n = await nop(hs, 'NV01', { van_de: '=HYPERLINK("x")' })
  await request('/api/gv/danh-gia', gv, { bai_id: n.id, chi_bao: 'A2.3', muc: 2, li_do: 'x', rubric_ban: 'BMM_v0.0-demo' })

  assert.equal((await request(`/api/gv/xuat?bang=bai-nop&lop=${lopId}`, hs)).response.status, 403, 'học sinh không xuất')
  assert.equal((await request('/api/gv/xuat?bang=bai-nop&lop=LOP_LA', gv)).response.status, 403, 'lớp không phụ trách')
  assert.equal((await request(`/api/gv/xuat?bang=khong-co&lop=${lopId}`, gv)).response.status, 404)
  for (const b of ['bai-nop', 'su-kien', 'duyet', 'danh-gia', 'khao-sat', 'tong-hop']) {
    const r = await request(`/api/gv/xuat?bang=${b}&lop=${lopId}`, gv)
    assert.equal(r.response.status, 200, b); assert.match(r.response.headers.get('content-type'), /text\/csv/)
    assert.ok(!/@sdt\.local|Trần Minh Đức|Hoàng Ngọc Anh/.test(String(r.data)), `${b}: không lộ họ tên hoặc email`)
  }
  const tho = new Uint8Array(await (await fetch(`http://127.0.0.1:${apiPort}/api/gv/xuat?bang=bai-nop&lop=${lopId}`, { headers: { cookie: gv } })).arrayBuffer())
  assert.deepEqual([...tho.slice(0, 3)], [0xEF, 0xBB, 0xBF], 'có BOM UTF-8')
  const csv = (await request(`/api/gv/xuat?bang=bai-nop&lop=${lopId}`, gv)).data
  assert.ok(!/(^|,)"?=/m.test(csv), 'ô bắt đầu bằng = bị vô hiệu hóa công thức')
  console.log('PASS: xuất 6 bảng CSV, đúng quyền, không lộ danh tính, chặn công thức.')

  assert.equal((await request(`/api/lop/${lopId}`, gv, { che_do: 'LUNG_TUNG' }, 'PATCH')).response.status, 400)
  assert.equal((await request(`/api/lop/${lopId}`, gv, { che_do: 'DOI_CHUNG' }, 'PATCH')).response.status, 200)
  await db.query("INSERT INTO nv_su_kien (ma_hs, ma_nv, loai, thoi_diem) VALUES ($1,'NV04','BAT_DAU', now() - interval '2 hours')", [ma])
  const g = await request('/api/nv/NV04/goi-y', hs, { da_thu: true })
  assert.equal(g.response.status, 403, 'lớp đối chứng không có gợi ý'); assert.equal(g.data.ma, 'LOP_DOI_CHUNG')
  assert.equal((await request('/api/nv/cua-toi', hs)).data.goi_y_bat, false)
  await request('/api/nv/NV02/moc', hs, { man: 2, du_lieu: { tk1: 'Độ võng', tk2: 'Loại giấy', tk3: 'Chỉ nhìn hình' } })
  const dc = (await request('/api/nv/NV02', hs)).data
  assert.ok(dc.tu_kiem.cau.every((c) => c.goi_y === null), 'đối chứng không nhận gợi mở tự kiểm'); assert.equal(dc.goi_mo, null)
    assert.equal((await request(`/api/lop/${lopId}`, gv, { che_do: 'THUC_NGHIEM' }, 'PATCH')).response.status, 200)
  await request('/api/nv/NV04/nhap', hs, { man: 0, du_lieu: { tk1: 'Độ võng của mặt cầu' }, anh: {} }, 'PUT')
  assert.equal((await request('/api/nv/NV04/goi-y', hs, {})).response.status, 200, 'về thực nghiệm thì có gợi ý')
  console.log('PASS: lớp đối chứng chỉ thu bài, không gợi ý; đổi lại thì có.')
})
