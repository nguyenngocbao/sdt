import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
// G24: 5 câu, đáp án là chỉ số 0–3 (điểm ngầm 1/3/5/7).
const KS_IDS = ['q12', 'q20', 'q21', 'q10', 'q23']
const KS_TU_HIEU_QUA = ['q12', 'q20', 'q21']
const KS_THAP = Object.fromEntries(KS_IDS.map((k) => [k, KS_TU_HIEU_QUA.includes(k) ? 0 : 1]))
const KS_CAO = Object.fromEntries(KS_IDS.map((k) => [k, 3]))

await chayKiemThu('12 nhiệm vụ, khảo sát, duyệt giáo viên (G10)', async ({ request, login, db, mau }) => {
  const hs = await login('duc.tran@sdt.local'), hsB = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  const maB = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='anh.nguyen@sdt.local'")).rows[0].ma

  const dm = await request('/api/nv/danh-muc', gv)
  assert.equal(dm.data.nv.length, 13, 'NV01–NV10, NV11A, NV11B, NV12')
  assert.deepEqual(dm.data.nv.filter((n) => n.can_gv_duyet).map((n) => n.ma), ['NV06', 'NV07', 'NV10', 'NV11A'])
  assert.ok(dm.data.nv.every((n) => n.man.length >= 3 && n.buoc.length >= 2), 'mỗi NV có các màn và thanh bước')
  assert.equal((await request('/api/nv/cua-toi', gv)).response.status, 403, 'giáo viên không có tiến độ học sinh')
  console.log('PASS: danh mục 13 mã NV; 4 nhiệm vụ cần giáo viên duyệt; GV không gọi được cổng học sinh.')

  // Khảo sát (bắt buộc trước khi làm nhiệm vụ)
  assert.equal((await request('/api/nv/NV01/nop', hsB, { du_lieu: { van_de: 'a', dieu_kien: 'b', gia_thuyet: 'c', tu_tin_truoc: 3 } })).response.status, 412)
  assert.equal((await request('/api/nv/NV01/bat-dau', hsB, {})).data.ma, 'CAN_KHAO_SAT')
  assert.equal((await request('/api/khao-sat', hs, { tra_loi: { q12: 2 } })).response.status, 400)
  assert.equal((await request('/api/khao-sat', hs, { tra_loi: { ...KS_THAP, q12: 9 } })).response.status, 400)
  assert.equal((await request('/api/khao-sat', hs, { tra_loi: { ...KS_THAP, q12: '2' } })).response.status, 400, 'chỉ số phải là số nguyên')
  const ks1 = await request('/api/khao-sat', hs, { tra_loi: KS_THAP })
  assert.equal(ks1.response.status, 201); assert.equal(ks1.data.muc_ho_tro_ban_dau, 'NHIEU'); assert.equal(ks1.data.diem.tu_hieu_qua, 1); assert.equal(ks1.data.diem.gia_tri, 3); assert.equal(ks1.data.diem.muc_tieu_noi_tai, undefined)
  assert.equal((await request('/api/nv/cua-toi', hs)).data.muc_ho_tro.muc, 'NHIEU')
  assert.equal((await request('/api/khao-sat', hs, { tra_loi: KS_CAO })).data.muc_ho_tro_ban_dau, 'IT', 'làm lại thì bản mới nhất được dùng')
  assert.equal((await request('/api/nv/cua-toi', hs)).data.muc_ho_tro.muc, 'IT')
  await request('/api/khao-sat', hs, { tra_loi: KS_THAP })
  console.log('PASS: khảo sát 5 câu (đáp án riêng, điểm ngầm 1/3/5/7) tính đúng thang con; tự hiệu quả thấp → mức hỗ trợ NHIEU; làm lại lấy bản mới nhất.')

  // NV01: mốc giữ bản đầu, gợi mở riêng, nháp tự lưu
  const m01 = await mau(hs, 'NV01')
  assert.equal((await request('/api/nv/NV01/nhap', hs, { man: 1, du_lieu: { qs_a: 'đang gõ' }, anh: {} }, 'PUT')).response.status, 200)
  assert.equal((await request('/api/nv/NV01', hs)).data.nhap.du_lieu.qs_a, 'đang gõ')
  assert.equal((await request('/api/nv/NV01/moc', hs, { man: 2, du_lieu: {} })).response.status, 400, 'mốc phải đủ ô của màn')
  assert.equal((await request('/api/nv/NV01/moc', hs, { man: 2, du_lieu: { gia_thuyet: 'Do hình dạng gấp nếp', tu_tin_truoc: 5 } })).response.status, 201)
  assert.equal((await request('/api/nv/NV01/moc', hs, { man: 2, du_lieu: { gia_thuyet: 'đổi ý', tu_tin_truoc: 1 } })).data.moc.du_lieu.gia_thuyet, 'Do hình dạng gấp nếp', 'bản đầu không bị ghi đè')
  assert.equal((await request('/api/nv/NV01', hs)).data.goi_mo.cau, 'Hai mẫu có dùng cùng lượng giấy không?')
  const nv01 = { du_lieu: { ...m01.du_lieu, gia_thuyet: 'đổi ý' }, anh: {}, ma_gui: 'gui-nv01-0001' }
  assert.equal((await request('/api/nv/NV01/nop', hs, { ...nv01, du_lieu: { ...nv01.du_lieu, tu_tin_sau: 9 } })).response.status, 400)
  assert.equal((await request('/api/nv/NV01/nop', hs, { ...nv01, du_lieu: { van_de: 'x' } })).response.status, 400)
  assert.equal((await request('/api/nv/NV01/nop', hs, { ...nv01, du_lieu: { ...nv01.du_lieu, giu_sua: 'Sửa (viết lại) cách giải thích', gia_thuyet_sau: '' } })).response.status, 400, 'chọn sửa thì phải viết bản sửa')
  const n1 = await request('/api/nv/NV01/nop', hs, nv01)
  assert.equal(n1.response.status, 201, JSON.stringify(n1.data)); assert.equal(n1.data.ho_tro, 'TU_LAM')
  assert.equal((await db.query("SELECT du_lieu->>'gia_thuyet' AS g FROM nv_nop WHERE ma_hs=$1 AND ma_nv='NV01'", [ma])).rows[0].g, 'Do hình dạng gấp nếp', 'bài nộp giữ giả thuyết đầu')
  assert.equal((await request('/api/nv/NV01', hs)).data.nhap, null, 'nộp xong thì xoá nháp')
  assert.equal((await request('/api/nv/NV01/nop', hs, nv01)).data.trung, true, 'gửi trùng không tạo bản thứ hai')
  assert.equal((await db.query("SELECT count(*) FROM nv_nop WHERE ma_hs=$1 AND ma_nv='NV01'", [ma])).rows[0].count, '1')
  await request('/api/nv/NV01', hs)
  const xemGm = (await db.query("SELECT ma_nv FROM nv_su_kien WHERE ma_hs=$1 AND loai='XEM_GOI_MO'", [ma])).rows
  assert.deepEqual(xemGm.map((x) => x.ma_nv), ['NV01'], 'gợi mở được ghi đúng một lần, không tính là xin gợi ý')
  console.log('PASS: nháp tự lưu; mốc giữ bản đầu; gợi mở theo đúng chỗ còn thiếu; nộp NV01 là "tự làm"; không nhân đôi.')

  // NV02 tự kiểm: phản hồi chỉ có sau khi lưu mốc, không lộ đáp án
  const tk = { tk1: 'Độ võng', tk2: 'Võng, gập, lệch', tk3: 'Giữ cùng giấy, nhịp, cách đặt tải' }
  assert.equal((await request('/api/nv/NV02', hs)).data.tu_kiem, null)
  assert.ok(!JSON.stringify(dm.data).includes('"dung"'), 'danh mục không chứa đáp án')
  assert.equal((await request('/api/nv/NV02/moc', hs, { man: 5, du_lieu: tk })).response.status, 201)
  const kq = (await request('/api/nv/NV02', hs)).data.tu_kiem
  assert.equal(kq.so_dung, 2); assert.equal(kq.cau[0].dung, false); assert.ok(kq.cau[0].goi_y)
  console.log('PASS: tự kiểm chấm ở máy chủ sau khi lưu câu trả lời đầu.')

  // Thứ tự lựa chọn: cố định theo em, đủ lựa chọn, đáp án đúng không luôn đứng đầu
  const thuTu = async (c) => Object.fromEntries((await Promise.all(['NV02', 'NV04'].map(async (m) => (await request(`/api/nv/${m}`, c)).data.nv.truong.filter((t) => t.tu_kiem).map((t) => [`${m}.${t.khoa}`, t.lua_chon])))).flat())
  const t1 = await thuTu(hs)
  assert.equal(Object.keys(t1).length, 8)
  assert.deepEqual(await thuTu(hs), t1, 'tải lại không đổi thứ tự')
  const goc = Object.fromEntries(dm.data.nv.flatMap((n) => n.truong.filter((t) => t.tu_kiem).map((t) => [`${n.ma}.${t.khoa}`, t.lua_chon])))
  for (const [k, v] of Object.entries(t1)) assert.deepEqual([...v].sort(), [...goc[k]].sort(), k)
  assert.ok(Object.entries(t1).some(([k, v]) => v[0] !== goc[k][0]), 'đáp án không luôn đứng đầu')
  const nv02 = (await request('/api/nv/NV02', hs)).data.nv
  const oMan = nv02.man.flatMap((m) => m.khoi).filter((b) => b.tu_kiem)
  assert.deepEqual(oMan.map((b) => b.lua_chon), ['tk1', 'tk2', 'tk3'].map((k) => t1[`NV02.${k}`]), 'màn và danh sách ô cùng thứ tự')
  console.log('PASS: lựa chọn tự kiểm được xáo, cố định theo từng em, chấm không đổi.')

  // Chặng 2 chưa mở thì máy chủ chặn; cô mở cho cả lớp thì làm được (khoá chặng được kiểm kĩ ở test chot.mjs)
  const khoaC2 = await request('/api/nv/NV05/bat-dau', hs, {})
  assert.equal(khoaC2.response.status, 404, 'chặng chưa mở: em không thấy nhiệm vụ (G17)')
  assert.equal((await request('/api/gv/chot/mo-chang', hs, { chang: 2 })).response.status, 403, 'học sinh không mở chặng được')
  assert.equal((await request('/api/gv/chot/mo-chang', gv, { chang: 2 })).response.status, 201)
  // Gợi ý theo thời gian + phải tự thử trước
  assert.equal((await request('/api/nv/NV05/goi-y', hs, { da_thu: true })).data.ma, 'CHUA_THU', 'chưa lưu gì thì cờ da_thu không có tác dụng')
  await request('/api/nv/NV05/nhap', hs, { man: 0, du_lieu: { giay_b: '' }, anh: { anh_b: [] } }, 'PUT')
  assert.equal((await request('/api/nv/NV05/goi-y', hs, {})).data.ma, 'CHUA_THU', 'nháp rỗng chưa phải là đã thử')
  await request('/api/nv/NV05/nhap', hs, { man: 0, du_lieu: { giay_b: 4 }, anh: {} }, 'PUT')
  assert.equal((await request('/api/nv/NV05/goi-y', hs, {})).data.ma, 'CHUA_DEN_LUC')
  await request('/api/nv/NV02/bat-dau', hs, {})
  const som = await request('/api/nv/NV02/goi-y', hs, { da_thu: true })
  assert.equal(som.response.status, 409); assert.equal(som.data.ma, 'CHUA_DEN_LUC')
  const ct = (await request('/api/nv/NV02', hs)).data
  assert.equal(ct.goi_y.muc, 'NHIEU'); assert.equal(ct.goi_y.sau_phut, Math.round(20 * 0.45 * 0.6 * 10) / 10)
  await db.query("INSERT INTO nv_su_kien (ma_hs, ma_nv, loai, thoi_diem) VALUES ($1,'NV03','BAT_DAU', now() - interval '2 hours')", [ma])
  await request('/api/nv/NV03/nhap', hs, { man: 0, du_lieu: { y_kien_dau: 'Em thử giải thích' }, anh: {} }, 'PUT')
  const gy = await request('/api/nv/NV03/goi-y', hs, {})
  assert.equal(gy.response.status, 200); assert.equal(gy.data.nguon, 'HE_THONG'); assert.equal(gy.data.thu_tu, 1)
  const m03 = await mau(hs, 'NV03')
  const nv03 = await request('/api/nv/NV03/nop', hs, m03)
  assert.equal(nv03.data.ho_tro, 'CO_HO_TRO', 'đã xin gợi ý trước khi nộp → có hỗ trợ')
  assert.equal((await request('/api/nv/NV03/nop', hs, { du_lieu: m03.du_lieu, anh: { so_do: ['data:text/html;base64,AAAA'] } })).response.status, 400)
  console.log('PASS: gợi ý chỉ mở sau khi đã thử và đủ thời gian (ngưỡng theo mức); nộp sau gợi ý được ghi "có hỗ trợ".')

  // Duyệt giáo viên NV06
  const nv06 = { ...(await mau(hs, 'NV06')), ma_gui: 'gui-nv06-0001' }
  assert.equal((await request('/api/nv/NV07/nop', hs, await mau(hs, 'NV07'))).response.status, 404, 'chưa duyệt NV06 thì chưa thấy NV07')
  const a = await request('/api/nv/NV06/nop', hs, nv06)
  assert.equal(a.response.status, 201)
  assert.equal((await request('/api/nv/cua-toi', hs)).data.nv.find((x) => x.ma === 'NV06').trang_thai, 'CHO_DUYET')
  assert.equal((await request('/api/nv/NV06/nop', hs, { ...nv06, ma_gui: 'gui-nv06-0002' })).response.status, 409, 'đang chờ duyệt')
  const hc = (await request('/api/gv/nv/hang-cho', gv)).data.hang
  assert.ok(hc.some((x) => x.id === a.data.id), 'GV thấy trong hàng chờ')
  assert.equal((await request(`/api/gv/nv/${a.data.id}/duyet`, hs, { quyet_dinh: 'DA_DUYET' })).response.status, 403)
  assert.equal((await request(`/api/gv/nv/${a.data.id}/duyet`, gv, { quyet_dinh: 'CAN_SUA' })).response.status, 400, 'yêu cầu sửa phải có nhận xét')
  assert.equal((await request(`/api/gv/nv/${a.data.id}/duyet`, gv, { quyet_dinh: 'CAN_SUA', nhan_xet: 'Bản vẽ chưa ghi kích thước nhịp.' })).response.status, 201)
  assert.equal((await request(`/api/gv/nv/${a.data.id}/duyet`, gv, { quyet_dinh: 'DA_DUYET' })).response.status, 409, 'mỗi bài duyệt một lần')
  const sau = (await request('/api/nv/cua-toi', hs)).data
  assert.equal(sau.nv.find((x) => x.ma === 'NV06').trang_thai, 'CAN_SUA'); assert.match(sau.nv.find((x) => x.ma === 'NV06').nhan_xet, /nhịp/)
  assert.equal(sau.muc_ho_tro.muc, 'NHIEU', 'đã ở mức cao nhất')
  assert.equal((await request('/api/nv/NV06/goi-y', hs, { da_thu: true })).response.status, 200, 'cần sửa thì được gợi ý ngay')
  const b = await request('/api/nv/NV06/nop', hs, { ...nv06, ma_gui: 'gui-nv06-0003' })
  assert.equal(b.response.status, 201)
  assert.equal((await request('/api/gv/nv/hang-cho', gv)).data.hang.filter((x) => x.ma_hs === ma && x.ma_nv === 'NV06').map((x) => x.id).join(), String(b.data.id), 'chỉ bản mới nhất chờ duyệt')
  assert.equal((await request(`/api/gv/nv/${b.data.id}/duyet`, gv, { quyet_dinh: 'DA_DUYET' })).response.status, 201)
  assert.equal((await request('/api/nv/cua-toi', hs)).data.nv.find((x) => x.ma === 'NV06').trang_thai, 'DA_DUYET')
  assert.equal((await request('/api/nv/NV06/nop', hs, { ...nv06, ma_gui: 'gui-nv06-0004' })).response.status, 409, 'đã duyệt thì khoá')
  console.log('PASS: luồng duyệt NV06 (chờ → cần sửa có nhận xét → nộp lại → duyệt → khoá); mỗi bài duyệt một lần.')

  // Chế tạo → cô kiểm tra → mới được thử tải
  assert.equal((await request('/api/nv/NV07/nop', hs, await mau(hs, 'NV07'))).response.status, 404, 'chặng 3 chưa mở')
  assert.equal((await request('/api/gv/chot/mo-chang', gv, { chang: 3 })).response.status, 201)
  assert.equal((await request('/api/nv/NV07/nop', hs, await mau(hs, 'NV07'))).response.status, 201)
  assert.equal((await request('/api/nv/NV08/bat-dau', hs, {})).response.status, 404, 'chưa duyệt NV07 thì chưa thấy NV08')
  console.log('PASS: NV07 mở sau khi duyệt NV06; NV08 mở sau khi cô kiểm tra sản phẩm.')

  // Góp ý bạn học (ẩn danh) và phần cô công bố
  await request('/api/khao-sat', hsB, { tra_loi: KS_CAO })
  const bh = await request('/api/nv/NV06/gop-y', hsB)
  assert.equal(bh.response.status, 200); assert.ok(bh.data.san_pham, 'B thấy sản phẩm của một bạn'); assert.ok(!JSON.stringify(bh.data).includes(ma), 'không lộ mã bạn')
  assert.equal((await request('/api/nv/NV06/gop-y', hsB, { noi_dung: { 1: 'Mối nối giữa nhịp chắc chưa?' } })).response.status, 400, 'cần đủ 2 góp ý')
  assert.equal((await request('/api/nv/NV06/gop-y', hsB, { noi_dung: { 1: 'Mối nối giữa nhịp chắc chưa?', 2: 'Thêm nếp ở mặt cầu.' } })).response.status, 201)
  assert.equal((await request('/api/nv/NV06', hs)).data.gop_y.length, 1)
  assert.equal((await request('/api/gv/cong-bo', hs, { ket_luan: 'x' })).response.status, 403)
  assert.equal((await request('/api/gv/cong-bo', gv, { ket_luan: 'Hình dạng làm đổi khả năng chịu tải.', du_doan: [{ mau: 'B', li_do: 'Có nếp gấp' }] })).response.status, 201)
  assert.match((await request('/api/nv/NV03', hs)).data.cong_bo.ket_luan, /Hình dạng/)
  assert.ok((await request('/api/gv/cong-bo', gv)).data.du_doan.some((x) => x.ma_hs === ma))
  console.log('PASS: góp ý bạn ẩn danh; giáo viên công bố phần chốt NV03 cho lớp.')

  // Tổng quan
  const tq = (await request('/api/tong-quan/cua-toi', hs)).data
  assert.equal(tq.truc.length, 4)
  assert.equal(tq.tien_do.tong, (await request('/api/nv/cua-toi', hs)).data.nv.length, 'chỉ đếm nhiệm vụ em thấy (G17)'); assert.ok(tq.tien_do.tong < 13)
  assert.equal(tq.tien_do.da_nop, 4, 'NV01, NV03, NV06, NV07')
  assert.equal(tq.truc.find((t) => t.ma === 'B').ti_le_ai, 100, 'trục B: NV03 có AI hỗ trợ')
  assert.equal(tq.truc.find((t) => t.ma === 'A').ti_le_ai, 0)
  assert.ok(tq.canh_bao.some((c) => c.loai === 'TU_TIN_LECH') || tq.canh_bao.length > 0)
  assert.deepEqual([tq.ho_tro.tu_lam, tq.ho_tro.co_ho_tro], [2, 2]); assert.equal(tq.ho_tro.ti_le_ho_tro, 50)
  assert.ok(tq.canh_bao.some((c) => c.loai === 'BO_SOT' && c.ma_nv === 'NV02'), 'NV02 bỏ sót')
  assert.ok(tq.truc.find((t) => t.ma === 'C').tien_do === 1)
  assert.equal(tq.truc.find((t) => t.ma === 'D').muc_gv, null, 'chưa chấm thì không vẽ mức')
  console.log('PASS: tổng quan có 4 trục, tỉ lệ có hỗ trợ đúng, cảnh báo bỏ sót.')

  // Giáo viên
  const td = (await request('/api/gv/nv/tien-do', gv)).data
  const dong = td.hoc_sinh.find((h) => h.ma === ma)
  assert.equal(dong.nv.length, 13)
  const ctGv = (await request(`/api/gv/nv/hoc-sinh/${ma}`, gv)).data
  assert.equal(ctGv.bai.length, 4); assert.ok(ctGv.tong_quan.truc)
  assert.equal((await request(`/api/gv/nv/hoc-sinh/${ma}`, hs)).response.status, 403)
  console.log('PASS: GV xem được bảng tiến độ lớp và chi tiết từng em.')

  // Góp ý bạn lấy bài nộp mới nhất (NV08 → khối góp ý của NV09)
  const nopNv08 = async (ghi, gui) => {
    const m = await mau(hs, 'NV08')
    await db.query("INSERT INTO nv_nop (ma_hs, ma_nv, du_lieu, anh, ma_gui) VALUES ($1,'NV08',$2,'[]',$3)", [ma, { ...m.du_lieu, hien_tuong: ghi }, gui])
  }
  await nopNv08('bản cũ', 'gy-nv08-0001'); await nopNv08('bản mới', 'gy-nv08-0002')
  assert.equal((await request('/api/nv/NV09/gop-y', hsB)).data.san_pham.du_lieu.hien_tuong, 'bản mới')
  console.log('PASS: góp ý bạn lấy bài nộp mới nhất.')

  await db.query("UPDATE nv_nop SET ma_nv='NV12'"); await db.query('DELETE FROM nv_duyet'); await db.query('DELETE FROM khao_sat_dau_vao')
  assert.equal((await db.query("SELECT count(*) FROM nv_nop WHERE ma_nv='NV12'")).rows[0].count, '0')
  assert.ok(Number((await db.query('SELECT count(*) FROM nv_duyet')).rows[0].count) >= 2 && Number((await db.query('SELECT count(*) FROM khao_sat_dau_vao')).rows[0].count) >= 3)
  console.log('PASS: bài nộp, duyệt, khảo sát là chỉ-thêm.')
})
