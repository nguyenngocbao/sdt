#!/usr/bin/env node
/* G9 — Chạy thử cả hành trình với 3 học sinh mẫu qua API thật, để thấy hệ thống có dữ liệu mà xem.
 *   BASE_URL=https://stg-sdt.trankimphuong.id.vn node scripts/demo-3-hoc-sinh.mjs
 * Chỉ chạy trên localhost hoặc địa chỉ có "stg" trong tên máy. Cần TAO_TAI_KHOAN_MAU=true ở máy chủ (tài khoản mẫu có sẵn).
 * Dữ liệu ghi vào là append-only nên KHÔNG xóa được; chỉ chạy trên môi trường thử, một lần cho mỗi CSDL. */
const MAT_KHAU = 'Demo@123'

export function diaChiChoPhep(url) {
  const h = new URL(url).hostname
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || /(^|[.-])stg([.-]|$)/.test(h)
}

export async function chayDemo(base, ghi = console.log) {
  const goi = async (path, cookie, payload, method) => {
    const r = await fetch(base + path, { method: method ?? (payload === undefined ? 'GET' : 'POST'), headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) }, ...(payload === undefined ? {} : { body: JSON.stringify(payload) }) })
    const t = await r.text(); let d = t; try { d = JSON.parse(t) } catch { /* chữ thường */ }
    return { status: r.status, data: d, headers: r.headers }
  }
  const dangNhap = async (email) => { const r = await goi('/api/auth/login', null, { email, mat_khau: MAT_KHAU }); if (r.status !== 200) throw new Error(`Đăng nhập ${email} thất bại (${r.status}). Máy chủ đã bật TAO_TAI_KHOAN_MAU chưa?`); return r.headers.get('set-cookie').split(';')[0] }
  const chac = (r, nhan) => { if (r.status >= 300) throw new Error(`${nhan}: ${r.status} ${JSON.stringify(r.data)}`); return r.data }
  const CHANG = { P0: 0, E1: 1, E2: 2, E3: 3, E4: 4, E5: 5, P1: 6 }
  const nop = async (ck, loai, noi_dung, lan_thu = [], thay_the_cho) => chac(await goi('/api/phieu', ck, { loai, chang: CHANG[loai], noi_dung, lan_thu, ...(thay_the_cho ? { thay_the_cho } : {}) }), `Nộp ${loai}`)
  const lan = (n, tai, vt, hong = 'gãy gập') => ({ lan: n, tai_g: tai, giu_giay: 5, vi_tri: vt, bien_dang: 'giữa nhịp', dang_hong: hong })
  const gv = await dangNhap('giaovien@sdt.local')
  const nguoi = { duc: await dangNhap('duc.tran@sdt.local'), anh: await dangNhap('anh.nguyen@sdt.local'), tran: await dangNhap('baotran.lam@sdt.local') }

  // Ba em, ba cách dùng hệ thống.
  //  Đức: thử ba chỗ khác nhau → hệ thống nhắc thử cùng điều kiện; em dùng gợi ý, làm lại E4.
  //  Ánh: làm gần như độc lập, ghi nguyên nhân rõ, ít gợi ý.
  //  Trân: nhận gợi ý nhưng chọn "Không dùng" kèm lí do.
  const e4 = {}
  e4.duc = await nop(nguoi.duc, 'E4', { nguyen_nhan_han_che: '', minh_chung_vien_dan: 1 }, [lan(1, 500, 'giữa nhịp'), lan(2, 620, 'lệch tâm'), lan(3, 560, 'mép điểm tựa')])
  e4.anh = await nop(nguoi.anh, 'E4', { nguyen_nhan_han_che: 'Giữa nhịp bị lõm vì giấy mỏng', minh_chung_vien_dan: 1 }, [lan(1, 700, 'giữa nhịp'), lan(2, 720, 'giữa nhịp')])
  e4.tran = await nop(nguoi.tran, 'E4', { nguyen_nhan_han_che: '', minh_chung_vien_dan: 1 }, [lan(1, 480, 'giữa nhịp'), lan(2, 500, 'giữa nhịp')])
  ghi('Đã nộp E4 cho 3 em.')

  const cho = chac(await goi('/api/gv/hang-cho', gv), 'Hàng chờ').the
  for (const t of cho.filter((x) => Object.values(e4).some((p) => String(p.id) === String(x.phieu_id)))) chac(await goi(`/api/gv/duyet/${t.id}`, gv, { quyet_dinh: 'GUI' }), 'Duyệt gợi ý')
  ghi(`Thầy cô duyệt ${cho.length} gợi ý.`)

  for (const [ck, ten] of [[nguoi.duc, 'Đức'], [nguoi.tran, 'Trân']]) {
    for (const g of chac(await goi('/api/goi-y/cua-toi', ck), 'Gợi ý của em').goi_y) {
      const lua = ten === 'Đức' ? { lua_chon: 'DUNG', ly_do_nhanh: 'PHU_HOP_DU_LIEU' } : { lua_chon: 'KHONG_DUNG', ly_do_nhanh: 'CHUA_DU_MINH_CHUNG', ly_do: 'Em chưa thấy số liệu nào cho thấy điều này.' }
      chac(await goi(`/api/goi-y/${g.id}/quyet-dinh`, ck, { ...lua, ma_gui: `demo-${ten}-${g.id}` }), 'Quyết định')
    }
  }
  ghi('Đức dùng gợi ý, Trân chọn không dùng kèm lí do.')

  const duc2 = await nop(nguoi.duc, 'E4', { nguyen_nhan_han_che: 'Ba lần thử khác chỗ đặt tải nên chưa so được', minh_chung_vien_dan: 1 }, [lan(1, 600, 'giữa nhịp'), lan(2, 620, 'giữa nhịp')], e4.duc.id)
  const cham = async (ck, e, cb, muc, li) => chac(await goi('/api/gv/danh-gia', gv, { phieu_id: e.id, chi_bao: cb, muc, li_do: li, rubric_ban: 'BMM_v0.0-demo' }), `Chấm ${cb}`)
  await cham(nguoi.duc, duc2, 'C3.1', 2, 'Làm lại sau khi nhận gợi ý, đã đồng đều điều kiện thử.')
  await cham(nguoi.anh, e4.anh, 'D2.3', 4, 'Chỉ đúng chỗ hỏng, nêu nguyên nhân và cách kiểm.')
  await cham(nguoi.tran, e4.tran, 'D2.3', 1, 'Chưa nêu nguyên nhân.')
  ghi('Đã chấm mẫu 3 chỉ báo.')

  for (const ma of [['HS0812', 'Đức'], ['HS0847', 'Trân']]) {
    const r = await goi(`/api/gv/lo-trinh/${ma[0]}`, gv, {})
    if (r.status === 201) { chac(await goi(`/api/gv/lo-trinh/${r.data.lo_trinh.id}/xac-nhan`, gv, { bo: [] }), 'Xác nhận lộ trình'); ghi(`Lộ trình cho ${ma[1]} đã gửi.`) }
  }
  ghi('Xong. Mở Hồ sơ của em (đăng nhập Đức hoặc Trân) và Chấm (đăng nhập giáo viên) để xem.')
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file://').href) {
  const base = (process.env.BASE_URL ?? '').replace(/\/+$/, '')
  if (!base) { console.error('Thiếu BASE_URL, ví dụ: BASE_URL=http://localhost:3000'); process.exit(1) }
  if (!diaChiChoPhep(base)) { console.error(`Từ chối: ${base} không phải localhost hay môi trường stg. Dữ liệu ghi vào không xóa được.`); process.exit(1) }
  chayDemo(base).catch((e) => { console.error(e.message); process.exit(1) })
}
