import assert from 'node:assert/strict'
import { chayKiemThu } from './khung.mjs'

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
const KS_IDS = ['q1','q16','q22','q24','q4','q10','q17','q23','q26','q27','q5','q6','q12','q15','q20','q21','q29','q31']
const KS_TU_HIEU_QUA = ['q5','q6','q12','q15','q20','q21','q29','q31']
const KS_THAP = Object.fromEntries(KS_IDS.map((k) => [k, KS_TU_HIEU_QUA.includes(k) ? 2 : 4]))
const KS_CAO = Object.fromEntries(KS_IDS.map((k) => [k, 6]))

await chayKiemThu('12 nhiệm vụ, khảo sát, duyệt giáo viên (G10)', async ({ request, login, db }) => {
  const hs = await login('duc.tran@sdt.local'), hsB = await login('anh.nguyen@sdt.local'), gv = await login('giaovien@sdt.local')
  const ma = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='duc.tran@sdt.local'")).rows[0].ma
  const maB = (await db.query("SELECT hoc_sinh_id AS ma FROM nguoi_dung WHERE email='anh.nguyen@sdt.local'")).rows[0].ma

  const dm = await request('/api/nv/danh-muc', hs)
  assert.equal(dm.data.nv.length, 13, 'NV01–NV10, NV11A, NV11B, NV12')
  assert.deepEqual(dm.data.nv.filter((n) => n.can_gv_duyet).map((n) => n.ma), ['NV06', 'NV10', 'NV11A'])
  assert.equal((await request('/api/nv/cua-toi', gv)).response.status, 403, 'giáo viên không có tiến độ học sinh')
  console.log('PASS: danh mục 13 mã NV; 3 nhiệm vụ cần giáo viên duyệt; GV không gọi được cổng học sinh.')

  // Khảo sát (bắt buộc trước khi làm nhiệm vụ)
  assert.equal((await request('/api/nv/NV01/nop', hsB, { du_lieu: { van_de: 'a', dieu_kien: 'b', gia_thuyet: 'c', tu_tin_truoc: 3 } })).response.status, 412)
  assert.equal((await request('/api/nv/NV01/bat-dau', hsB, {})).data.ma, 'CAN_KHAO_SAT')
  assert.equal((await request('/api/khao-sat', hs, { tra_loi: { q1: 5 } })).response.status, 400)
  assert.equal((await request('/api/khao-sat', hs, { tra_loi: { ...KS_THAP, q1: 9 } })).response.status, 400)
  const ks1 = await request('/api/khao-sat', hs, { tra_loi: KS_THAP })
  assert.equal(ks1.response.status, 201); assert.equal(ks1.data.muc_ho_tro_ban_dau, 'NHIEU'); assert.equal(ks1.data.diem.tu_hieu_qua, 2)
  assert.equal((await request('/api/nv/cua-toi', hs)).data.muc_ho_tro.muc, 'NHIEU')
  assert.equal((await request('/api/khao-sat', hs, { tra_loi: KS_CAO })).data.muc_ho_tro_ban_dau, 'IT', 'làm lại thì bản mới nhất được dùng')
  assert.equal((await request('/api/nv/cua-toi', hs)).data.muc_ho_tro.muc, 'IT')
  await request('/api/khao-sat', hs, { tra_loi: KS_THAP })
  console.log('PASS: khảo sát 18 câu tính đúng thang con; tự hiệu quả thấp → mức hỗ trợ NHIEU; làm lại lấy bản mới nhất.')

  // NV01: nộp tự làm
  const nv01 = { du_lieu: { van_de: 'Bắc cầu 30 cm', dieu_kien: 'Không trụ giữa, tối đa 8 tờ', gia_thuyet: 'Gấp nếp', tu_tin_truoc: 3 }, ma_gui: 'gui-nv01-0001' }
  assert.equal((await request('/api/nv/NV01/nop', hs, { ...nv01, du_lieu: { ...nv01.du_lieu, tu_tin_truoc: 9 } })).response.status, 400)
  assert.equal((await request('/api/nv/NV01/nop', hs, { ...nv01, du_lieu: { van_de: 'x' } })).response.status, 400)
  const n1 = await request('/api/nv/NV01/nop', hs, nv01)
  assert.equal(n1.response.status, 201, JSON.stringify(n1.data)); assert.equal(n1.data.ho_tro, 'TU_LAM')
  assert.equal((await request('/api/nv/NV01/nop', hs, nv01)).data.trung, true, 'gửi trùng không tạo bản thứ hai')
  assert.equal((await db.query("SELECT count(*) FROM nv_nop WHERE ma_hs=$1 AND ma_nv='NV01'", [ma])).rows[0].count, '1')
  console.log('PASS: kiểm tra đầu vào; nộp NV01 là "tự làm"; gửi trùng không nhân đôi.')

  // Gợi ý theo thời gian + phải tự thử trước
  assert.equal((await request('/api/nv/NV02/goi-y', hs, {})).data.ma, 'CHUA_THU')
  await request('/api/nv/NV02/bat-dau', hs, {})
  const som = await request('/api/nv/NV02/goi-y', hs, { da_thu: true })
  assert.equal(som.response.status, 409); assert.equal(som.data.ma, 'CHUA_DEN_LUC')
  const ct = (await request('/api/nv/NV02', hs)).data
  assert.equal(ct.goi_y.muc, 'NHIEU'); assert.equal(ct.goi_y.sau_phut, Math.round(25 * 0.45 * 0.6 * 10) / 10)
  await db.query("INSERT INTO nv_su_kien (ma_hs, ma_nv, loai, thoi_diem) VALUES ($1,'NV03','BAT_DAU', now() - interval '2 hours')", [ma])
  const gy = await request('/api/nv/NV03/goi-y', hs, { da_thu: true })
  assert.equal(gy.response.status, 200); assert.equal(gy.data.nguon, 'HE_THONG'); assert.equal(gy.data.thu_tu, 1)
  const nv03 = await request('/api/nv/NV03/nop', hs, { du_lieu: { ket_luan: 'Nếp gấp chia tải' }, anh: { so_do: [PNG] } })
  assert.equal(nv03.data.ho_tro, 'CO_HO_TRO', 'đã xin gợi ý trước khi nộp → có hỗ trợ')
  assert.equal((await request('/api/nv/NV03/nop', hs, { du_lieu: { ket_luan: 'x' }, anh: { so_do: ['data:text/html;base64,AAAA'] } })).response.status, 400)
  console.log('PASS: gợi ý chỉ mở sau khi đã thử và đủ thời gian (ngưỡng theo mức); nộp sau gợi ý được ghi "có hỗ trợ".')

  // Duyệt giáo viên NV06
  const nv06 = { du_lieu: { phan_bien: 'Thêm nếp', phan_cong: 'Đức cắt', ly_do_ca_nhan: 'Đạt nhịp 30 cm' }, anh: { ban_ve: [PNG] }, ma_gui: 'gui-nv06-0001' }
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

  // Nhóm
  await request('/api/khao-sat', hsB, { tra_loi: KS_CAO })
  assert.equal((await request('/api/gv/nhom', gv, { ma_hs: ma, nhom: 'N1' })).response.status, 200)
  assert.equal((await request('/api/gv/nhom', gv, { ma_hs: maB, nhom: 'N1' })).response.status, 200)
  assert.equal((await request('/api/gv/nhom', gv, { ma_hs: 'KHONG-CO', nhom: 'N1' })).response.status, 404)
  const nv07 = { du_lieu: { nhat_ki: 'Cắt, gấp, dán', to_giay: 6, bang_keo_cm: 45, dong_gop: 'Đức cắt giấy' }, anh: { anh_che_tao: [PNG] } }
  assert.equal((await request('/api/nv/NV07/nop', hs, nv07)).response.status, 201)
  const chungB = (await request('/api/nv/NV07', hsB)).data
  assert.equal(chungB.nhom, 'N1'); assert.equal(chungB.nhom_chung.du_lieu.to_giay, 6, 'bạn cùng nhóm lấy được phần chung')
  assert.equal(chungB.bai_nop, null, 'nhưng bạn B vẫn phải nộp phần của mình')
  console.log('PASS: nhóm do GV gán; bạn cùng nhóm lấy được phần chung nhưng vẫn nộp bài của riêng mình.')

  // Tổng quan
  const tq = (await request('/api/tong-quan/cua-toi', hs)).data
  assert.equal(tq.truc.length, 4); assert.equal(tq.tien_do.tong, 13)
  assert.equal(tq.tien_do.da_nop, 4, 'NV01, NV03, NV06, NV07')
  assert.deepEqual([tq.ho_tro.tu_lam, tq.ho_tro.co_ho_tro], [2, 2]); assert.equal(tq.ho_tro.ti_le_ho_tro, 50)
  assert.ok(tq.canh_bao.some((c) => c.loai === 'BO_SOT' && c.ma_nv === 'NV02'), 'NV02 bỏ sót')
  assert.ok(tq.truc.find((t) => t.ma === 'C').tien_do === 1)
  assert.equal(tq.truc.find((t) => t.ma === 'D').muc_gv, null, 'chưa chấm thì không vẽ mức')
  console.log('PASS: tổng quan có 4 trục, tỉ lệ có hỗ trợ đúng, cảnh báo bỏ sót.')

  // Giáo viên
  const td = (await request('/api/gv/nv/tien-do', gv)).data
  const dong = td.hoc_sinh.find((h) => h.ma === ma)
  assert.equal(dong.nv.length, 13); assert.equal(dong.nhom, 'N1')
  const ctGv = (await request(`/api/gv/nv/hoc-sinh/${ma}`, gv)).data
  assert.equal(ctGv.bai.length, 4); assert.ok(ctGv.tong_quan.truc)
  assert.equal((await request(`/api/gv/nv/hoc-sinh/${ma}`, hs)).response.status, 403)
  console.log('PASS: GV xem được bảng tiến độ lớp và chi tiết từng em.')

  await db.query("UPDATE nv_nop SET ma_nv='NV12'"); await db.query('DELETE FROM nv_duyet'); await db.query('DELETE FROM khao_sat_dau_vao')
  assert.equal((await db.query("SELECT count(*) FROM nv_nop WHERE ma_nv='NV12'")).rows[0].count, '0')
  assert.ok(Number((await db.query('SELECT count(*) FROM nv_duyet')).rows[0].count) >= 2 && Number((await db.query('SELECT count(*) FROM khao_sat_dau_vao')).rows[0].count) >= 3)
  console.log('PASS: bài nộp, duyệt, khảo sát là chỉ-thêm.')
})
