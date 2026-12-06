import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { Pool } from 'pg'
import { xuatCsv } from './xuat.mjs'
import { loTrinhCuaEm, nopBaiLam, sinhNhap, xacNhan } from './lo-trinh.mjs'
import { duLieuCham, ghiDanhGia, hoSoCuaHocSinh } from './danh-gia.mjs'
import { NV_DANH_MUC, HOP_PHAN_NV, TI_LE_NGUONG, HE_SO_MUC, batDauNv, chiTietEmChoGv, chiTietNv, danhMucChoEm, datNhom, duyetNv, hangChoDuyet, luuMoc, luuNhap, nopNv, nvHienChoEm, tienDoChoEm, tienDoCuaEm, tienDoLop, xinGoiY } from './nv.mjs'
import { duLieuMoBai, ghiMoBai } from './mo-bai.mjs'
import { viecCanLam } from './viec-can-lam.mjs'
import { bangHocSinh, danhSachTheoBai, trangChu } from './lop-gv.mjs'
import { congBo, duDoanCuaLop, guiGopY, xemBanHoc } from './lop-nv.mjs'
import { KHAO_SAT_CAU, KHAO_SAT_PHIEN_BAN, NGUON, THANG_CON, THANG_DIEM, nopKhaoSat } from './khao-sat.mjs'
import { tongQuan } from './tong-quan.mjs'
import { cacLopCuaToi, chonLopDangDay, dinhTuyenLop } from './lop.mjs'
import { diemCongBo, duLieuChot, ghiChot, ghiNhanGiaThuyet, moChangChoLop } from './chot.mjs'
import { tinhDiem } from './luat-chot.mjs'

const PORT = Number(process.env.PORT ?? 4000)
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://sdt:sdt@localhost:5432/sdt'
const SESSION_SECRET = process.env.SESSION_SECRET ?? 'thay-doi-secret-truoc-khi-trien-khai'
const COOKIE_NAME = 'sdt_session'
const pool = new Pool({ connectionString: DATABASE_URL })

const taiKhoanMau = [
  ['GV01', 'giaovien@sdt.local', 'Demo@123', 'Nguyễn Văn An', 'GIAO_VIEN', null, '10A1'],
  ['HS0812', 'duc.tran@sdt.local', 'Demo@123', 'Trần Minh Đức', 'HOC_SINH', 'HS0812', '10A1'],
  ['HS0815', 'anh.nguyen@sdt.local', 'Demo@123', 'Hoàng Ngọc Anh', 'HOC_SINH', 'HS0815', '10A1'],
  // Tài khoản khởi đầu trống để kiểm tra tuần tự từng hoạt động.
  ['HS0847', 'baotran.lam@sdt.local', 'Demo@123', 'Lâm Bảo Trân', 'HOC_SINH', 'HS0847', '10A1'],
  ['QT01', 'quantri@sdt.local', 'Demo@123', 'Trần Thị Mai', 'QUAN_TRI', null, '10A1'],
]

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`
}

function verifyPassword(password, value) {
  const [kind, salt, hash] = value.split('$')
  if (kind !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'hex')
  const actual = scryptSync(password, salt, 64)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

function b64(value) { return Buffer.from(value).toString('base64url') }
function sign(payload) {
  const body = b64(JSON.stringify(payload))
  const signature = createHmac('sha256', SESSION_SECRET).update(body).digest('base64url')
  return `${body}.${signature}`
}
function readSession(request) {
  const raw = request.headers.cookie?.split(';').map((x) => x.trim()).find((x) => x.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1)
  if (!raw) return null
  const [body, signature] = raw.split('.')
  if (!body || !signature) return null
  const expected = createHmac('sha256', SESSION_SECRET).update(body).digest('base64url')
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString())
    return payload.exp > Date.now() ? payload : null
  } catch { return null }
}

function cookie(token, maxAge = 60 * 60 * 12) {
  // Chỉ bật Secure khi reverse proxy thật sự phục vụ HTTPS. Docker localhost dùng HTTP.
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${process.env.COOKIE_SECURE === 'true' ? '; Secure' : ''}`
}
function publicUser(row) {
  return { id: row.id, email: row.email, ho_ten: row.ho_ten, vai_tro: row.vai_tro, hoc_sinh_id: row.hoc_sinh_id, lop_id: row.lop_id }
}
async function publicUserDayDu(user) {
  return { ...publicUser(user), cac_lop: user.cac_lop ?? (await cacLopCuaToi(pool, user)) }
}
async function body(request) {
  const chunks = []
  let tong = 0
  for await (const chunk of request) { tong += chunk.length; if (tong > 6_000_000) throw new Error('Dữ liệu gửi lên quá lớn.'); chunks.push(chunk) }
  if (!chunks.length) return {}
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new Error('JSON không hợp lệ.') }
}
function json(response, code, data, headers = {}) {
  response.writeHead(code, { 'content-type': 'application/json; charset=utf-8', ...headers })
  response.end(JSON.stringify(data))
}
async function currentUser(request) {
  const session = readSession(request)
  if (!session) return null
  const { rows } = await pool.query('SELECT * FROM nguoi_dung WHERE id = $1 AND dang_hoat_dong = true', [session.sub])
  const user = rows[0] ?? null
  if (user?.vai_tro === 'GIAO_VIEN') {
    // Giáo viên dạy nhiều lớp: lớp làm việc lấy từ header x-lop-id, chỉ nhận nếu được gán. Mọi truy vấn cũ dùng user.lop_id nên tự giới hạn theo lớp này.
    user.cac_lop = await cacLopCuaToi(pool, user)
    user.lop_id = chonLopDangDay(user.cac_lop, user, request.headers['x-lop-id'])
  }
  return user
}

/** Học sinh: chỉ ma_hs = hoc_sinh_id. Giáo viên: chỉ lop_id của mình. Quản trị: tất cả. */
async function canAccessHs(user, maHs) {
  if (!user) return false
  if (user.vai_tro === 'QUAN_TRI') return true
  if (user.vai_tro === 'HOC_SINH') return user.hoc_sinh_id === maHs
  const { rowCount } = await pool.query('SELECT 1 FROM hoc_sinh h JOIN giao_vien_lop g ON g.lop_id = h.lop_id WHERE h.ma = $1 AND g.giao_vien_id = $2', [maHs, user.id])
  return rowCount > 0
}
async function audit(user, action, object, details = {}) {
  await pool.query('INSERT INTO nhat_ky_kiem_toan (nguoi_dung_id, hanh_dong, doi_tuong, chi_tiet) VALUES ($1,$2,$3,$4)', [user?.id ?? null, action, object, details])
}
// Tài khoản mẫu (mật khẩu Demo@123) chỉ được tạo khi TAO_TAI_KHOAN_MAU=true — dùng cho staging/dev, KHÔNG bật trên bản thật.
const TAO_TAI_KHOAN_MAU = process.env.TAO_TAI_KHOAN_MAU === 'true'
async function seed() {
  if (!TAO_TAI_KHOAN_MAU) { console.log('Bỏ qua tạo tài khoản mẫu (TAO_TAI_KHOAN_MAU != true).'); return }
  console.log('CẢNH BÁO: đang tạo tài khoản mẫu Demo@123 — chỉ dùng cho staging/dev.')
  await pool.query("INSERT INTO lop_hoc (id, ten, nam_hoc) VALUES ('10A1','Lớp 10A1','2025–2026') ON CONFLICT (id) DO NOTHING")
  for (const [id, email, password, name, role, studentId, classId] of taiKhoanMau) {
    const exists = await pool.query('SELECT id FROM nguoi_dung WHERE id = $1', [id])
    if (!exists.rowCount) await pool.query(
      'INSERT INTO nguoi_dung (id,email,mat_khau_hash,ho_ten,vai_tro,hoc_sinh_id,lop_id) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [id, email, hashPassword(password), name, role, studentId, classId],
    )
    if (role === 'GIAO_VIEN') await pool.query('INSERT INTO giao_vien_lop (giao_vien_id, lop_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [id, classId])
    if (role === 'HOC_SINH') await pool.query('INSERT INTO hoc_sinh (ma, ho_ten, lop_id) VALUES ($1,$2,$3) ON CONFLICT (ma) DO NOTHING', [studentId, name, classId])
  }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`)
    if (request.method === 'GET' && url.pathname === '/health') return json(response, 200, { ok: true })
    if (request.method === 'POST' && url.pathname === '/api/auth/login') {
      const input = await body(request)
      const { rows } = await pool.query('SELECT * FROM nguoi_dung WHERE lower(email) = lower($1) AND dang_hoat_dong = true', [String(input.email ?? '')])
      const user = rows[0]
      if (!user || !verifyPassword(String(input.mat_khau ?? ''), user.mat_khau_hash)) return json(response, 401, { message: 'Email hoặc mật khẩu không đúng.' })
      if (input.vai_tro && input.vai_tro !== user.vai_tro) return json(response, 403, { message: 'Tài khoản này không thuộc cổng đăng nhập đã chọn.' })
      const token = sign({ sub: user.id, exp: Date.now() + 1000 * 60 * 60 * 12 })
      await audit(user, 'DANG_NHAP', 'PHIEN')
      return json(response, 200, { user: await publicUserDayDu(user) }, { 'set-cookie': cookie(token) })
    }
    if (request.method === 'POST' && url.pathname === '/api/auth/logout') {
      const user = await currentUser(request)
      if (user) await audit(user, 'DANG_XUAT', 'PHIEN')
      return json(response, 200, { ok: true }, { 'set-cookie': cookie('', 0) })
    }
    if (request.method === 'GET' && url.pathname === '/api/auth/me') {
      const user = await currentUser(request)
      return user ? json(response, 200, { user: await publicUserDayDu(user) }) : json(response, 401, { message: 'Chưa đăng nhập.' })
    }
    if (url.pathname === '/api/nv/danh-muc' || url.pathname === '/api/khao-sat' || url.pathname.startsWith('/api/nv/') || url.pathname === '/api/tong-quan/cua-toi') {
      const user = await currentUser(request)
      if (!user) return json(response, 401, { message: 'Chưa đăng nhập.' })
      // G17: học sinh chỉ tải về nhiệm vụ em thấy được; giáo viên, quản trị nhận đủ danh mục.
      if (request.method === 'GET' && url.pathname === '/api/nv/danh-muc') return json(response, 200, { nv: user.vai_tro === 'HOC_SINH' && user.hoc_sinh_id ? await danhMucChoEm(pool, user.hoc_sinh_id) : NV_DANH_MUC, hop_phan: HOP_PHAN_NV, ti_le_nguong: TI_LE_NGUONG, he_so_muc: HE_SO_MUC })
      if (request.method === 'GET' && url.pathname === '/api/khao-sat' && user.vai_tro !== 'HOC_SINH') return json(response, 200, { phien_ban: KHAO_SAT_PHIEN_BAN, nguon: NGUON, cau: KHAO_SAT_CAU, thang_con: THANG_CON, thang_diem: THANG_DIEM })
      if (user.vai_tro !== 'HOC_SINH' || !user.hoc_sinh_id) return json(response, 403, { message: 'Chức năng dành cho học sinh.' })
      if (request.method === 'GET' && url.pathname === '/api/khao-sat') return json(response, 200, { phien_ban: KHAO_SAT_PHIEN_BAN, nguon: NGUON, cau: KHAO_SAT_CAU, thang_con: THANG_CON, thang_diem: THANG_DIEM, da_lam: (await tienDoCuaEm(pool, user.hoc_sinh_id)).khao_sat })
      if (request.method === 'POST' && url.pathname === '/api/khao-sat') { const k = await nopKhaoSat(pool, user, await body(request)); return json(response, k.code, k.data) }
      if (request.method === 'GET' && url.pathname === '/api/tong-quan/cua-toi') return json(response, 200, { ...(await tongQuan(pool, user.hoc_sinh_id, { choHocSinh: true })), diem: await diemCongBo(pool, user.hoc_sinh_id) })
      if (request.method === 'GET' && url.pathname === '/api/nv/cua-toi') return json(response, 200, await tienDoChoEm(pool, user.hoc_sinh_id))
      const nvM = url.pathname.match(/^\/api\/nv\/(NV\d{2}[AB]?)(?:\/(bat-dau|goi-y|nop|nhap|moc|gop-y))?$/)
      if (nvM) {
        // G17: nhiệm vụ em chưa thấy được coi như không tồn tại (không lộ lộ trình).
        if (!(await nvHienChoEm(pool, user.hoc_sinh_id, nvM[1]))) return json(response, 404, { message: 'Không có nhiệm vụ này.' })
        let k
        if (request.method === 'GET' && !nvM[2]) k = await chiTietNv(pool, user, nvM[1])
        else if (request.method === 'POST' && nvM[2] === 'bat-dau') k = await batDauNv(pool, user, nvM[1])
        else if (request.method === 'POST' && nvM[2] === 'goi-y') k = await xinGoiY(pool, user, nvM[1])
        else if (request.method === 'POST' && nvM[2] === 'nop') k = await nopNv(pool, user, nvM[1], await body(request))
        else if (request.method === 'PUT' && nvM[2] === 'nhap') k = await luuNhap(pool, user, nvM[1], await body(request))
        else if (request.method === 'POST' && nvM[2] === 'moc') k = await luuMoc(pool, user, nvM[1], await body(request))
        else if (request.method === 'GET' && nvM[2] === 'gop-y') k = await xemBanHoc(pool, user, nvM[1])
        else if (request.method === 'POST' && nvM[2] === 'gop-y') k = await guiGopY(pool, user, nvM[1], await body(request))
        if (k) return json(response, k.code, k.data)
      }
    }
    if (request.method === 'GET' && url.pathname === '/api/ho-so/cua-toi') {
      const user = await currentUser(request)
      if (!user) return json(response, 401, { message: 'Chưa đăng nhập.' })
      if (user.vai_tro !== 'HOC_SINH' || !user.hoc_sinh_id) return json(response, 403, { message: 'Chỉ học sinh có hồ sơ của chính mình.' })
      return json(response, 200, { ...(await hoSoCuaHocSinh(pool, user.hoc_sinh_id)) })
    }
    if (url.pathname === '/api/lo-trinh/cua-toi' || url.pathname === '/api/lo-trinh/bai-lam') {
      const user = await currentUser(request)
      if (!user) return json(response, 401, { message: 'Chưa đăng nhập.' })
      if (user.vai_tro !== 'HOC_SINH' || !user.hoc_sinh_id) return json(response, 403, { message: 'Chỉ học sinh dùng lộ trình của mình.' })
      if (request.method === 'GET' && url.pathname === '/api/lo-trinh/cua-toi') return json(response, 200, { lo_trinh: (await loTrinhCuaEm(pool, user.hoc_sinh_id)).da_xac_nhan })
      if (request.method === 'POST' && url.pathname === '/api/lo-trinh/bai-lam') { const k = await nopBaiLam(pool, user, await body(request)); return json(response, k.code, k.data) }
    }
    if (url.pathname.startsWith('/api/gv/')) {
      const user = await currentUser(request)
      if (!user) return json(response, 401, { message: 'Chưa đăng nhập.' })
      if (!['GIAO_VIEN', 'QUAN_TRI'].includes(user.vai_tro)) return json(response, 403, { message: 'Chỉ giáo viên hoặc quản trị được duyệt gợi ý.' })
      if (request.method === 'GET' && url.pathname === '/api/gv/nv/tien-do') return json(response, 200, await tienDoLop(pool, user))
      if (request.method === 'GET' && url.pathname === '/api/gv/nv/hang-cho') return json(response, 200, await hangChoDuyet(pool, user))
      if (request.method === 'GET' && url.pathname === '/api/gv/cong-bo') return json(response, 200, await duDoanCuaLop(pool, user))
      if (request.method === 'POST' && url.pathname === '/api/gv/cong-bo') { const k = await congBo(pool, user, await body(request)); if (k.code === 201) await audit(user, 'CONG_BO_NV03', `LOP:${user.lop_id}`); return json(response, k.code, k.data) }
      if (request.method === 'POST' && url.pathname === '/api/gv/nhom') { const k = await datNhom(pool, user, await body(request)); return json(response, k.code, k.data) }
      const nvDuyet = url.pathname.match(/^\/api\/gv\/nv\/(\d+)\/duyet$/)
      if (request.method === 'POST' && nvDuyet) { const k = await duyetNv(pool, user, nvDuyet[1], await body(request)); if (k.code === 201) await audit(user, 'DUYET_NV', `NV_NOP:${nvDuyet[1]}`); return json(response, k.code, k.data) }
      const nvHs = url.pathname.match(/^\/api\/gv\/nv\/hoc-sinh\/([^/]+)$/)
      if (request.method === 'GET' && nvHs) {
        if (!(await canAccessHs(user, decodeURIComponent(nvHs[1])))) return json(response, 404, { message: 'Không tìm thấy học sinh.' })
        return json(response, 200, { ...(await chiTietEmChoGv(pool, decodeURIComponent(nvHs[1]))), tong_quan: await tongQuan(pool, decodeURIComponent(nvHs[1])) })
      }
      if (request.method === 'GET' && url.pathname === '/api/gv/viec-can-lam') { const k = await viecCanLam(pool, user); return json(response, k.code, k.data) }
      if (request.method === 'GET' && url.pathname === '/api/gv/trang-chu') { const k = await trangChu(pool, user); return json(response, k.code, k.data) }
      if (request.method === 'GET' && url.pathname === '/api/gv/hoc-sinh-lop') { const k = await bangHocSinh(pool, user); return json(response, k.code, k.data) }
      const baiLop = url.pathname.match(/^\/api\/gv\/bai\/([A-Z0-9]{3,6})$/)
      if (request.method === 'GET' && baiLop) { const k = await danhSachTheoBai(pool, user, baiLop[1]); return json(response, k.code, k.data) }
      if (request.method === 'GET' && url.pathname === '/api/gv/mo-bai') { const k = await duLieuMoBai(pool, user); return json(response, k.code, k.data) }
      if (request.method === 'POST' && url.pathname === '/api/gv/mo-bai') {
        const input = await body(request)
        const k = await ghiMoBai(pool, user, input)
        if (k.code === 201) await audit(user, k.data.mo ? 'MO_BAI' : 'DONG_BAI', `LOP:${user.lop_id}`, { ma_nv: k.data.ma_nv })
        return json(response, k.code, k.data)
      }
      if (request.method === 'GET' && url.pathname === '/api/gv/chot') { const k = await duLieuChot(pool, user, url.searchParams.get('chot') ?? ''); return json(response, k.code, k.data) }
      if (request.method === 'POST' && url.pathname === '/api/gv/chot') {
        const input = await body(request)
        const k = await ghiChot(pool, user, input)
        if (k.code === 201) await audit(user, 'CHOT_CHANG', `LOP:${user.lop_id}`, { chot: input.chot, so_ghi: k.data.so_ghi })
        return json(response, k.code, k.data)
      }
      if (request.method === 'POST' && url.pathname === '/api/gv/chot/mo-chang') {
        const k = await moChangChoLop(pool, user, await body(request))
        if (k.code === 201) await audit(user, 'MO_CHANG_CA_LOP', `LOP:${user.lop_id}`, { chang: k.data.chang })
        return json(response, k.code, k.data)
      }
      if (request.method === 'POST' && url.pathname === '/api/gv/chot/nhan-gia-thuyet') { const k = await ghiNhanGiaThuyet(pool, user, await body(request)); return json(response, k.code, k.data) }
      if (request.method === 'GET' && url.pathname === '/api/gv/xuat') {
        const k = await xuatCsv(pool, user, url.searchParams.get('bang') ?? '', url.searchParams.get('lop') ?? '')
        if (k.code !== 200) return json(response, k.code, k.data)
        await audit(user, 'XUAT_CSV', `LOP:${url.searchParams.get('lop')}`, { bang: url.searchParams.get('bang') })
        response.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${k.tep}-${url.searchParams.get('lop')}.csv"`, 'cache-control': 'no-store' })
        return response.end(k.van_ban)
      }
      const ltMatch = url.pathname.match(/^\/api\/gv\/lo-trinh\/([^/]+)$/)
      if (request.method === 'GET' && ltMatch) {
        if (!(await canAccessHs(user, ltMatch[1]))) return json(response, 404, { message: 'Không tìm thấy học sinh.' })
        return json(response, 200, await loTrinhCuaEm(pool, ltMatch[1], { kemNhap: true }))
      }
      if (request.method === 'POST' && ltMatch) {
        if (!(await canAccessHs(user, ltMatch[1]))) return json(response, 404, { message: 'Không tìm thấy học sinh.' })
        const k = await sinhNhap(pool, user, ltMatch[1])
        if (k.code === 201) await audit(user, 'SINH_LO_TRINH', `LO_TRINH:${k.data.lo_trinh.id}`, { ma_hs: ltMatch[1] })
        return json(response, k.code, k.data)
      }
      const xnMatch = url.pathname.match(/^\/api\/gv\/lo-trinh\/(\d+)\/xac-nhan$/)
      if (request.method === 'POST' && xnMatch) {
        const k = await xacNhan(pool, user, xnMatch[1], await body(request), canAccessHs)
        if (k.code === 201) await audit(user, 'XAC_NHAN_LO_TRINH', `LO_TRINH:${k.data.lo_trinh.id}`, {})
        return json(response, k.code, k.data)
      }
      const chamMatch = url.pathname.match(/^\/api\/gv\/cham\/([^/]+)$/)
      if (request.method === 'GET' && chamMatch) {
        if (!(await canAccessHs(user, chamMatch[1]))) return json(response, 404, { message: 'Không tìm thấy học sinh.' })
        const d = await duLieuCham(pool, chamMatch[1])
        return json(response, 200, { ...d, diem: tinhDiem(d.chi_bao) })
      }
      if (request.method === 'POST' && url.pathname === '/api/gv/danh-gia') {
        const ketQua = await ghiDanhGia(pool, user, await body(request), canAccessHs)
        if (ketQua.code === 201) await audit(user, 'CHAM_CHI_BAO', `DANH_GIA:${ketQua.data.danh_gia.id}`, { chi_bao: ketQua.data.danh_gia.chi_bao, muc: ketQua.data.danh_gia.muc })
        return json(response, ketQua.code, ketQua.data)
      }
    }
    if (url.pathname === '/api/lop' || url.pathname.startsWith('/api/lop/') || url.pathname.startsWith('/api/hoc-sinh/') || url.pathname === '/api/giao-vien') {
      const user = await currentUser(request)
      if (!user) return json(response, 401, { message: 'Chưa đăng nhập.' })
      if (user.vai_tro === 'HOC_SINH') return json(response, 403, { message: 'Chức năng dành cho giáo viên và quản trị viên.' })
      const ketQua = await dinhTuyenLop({ pool, user, hashPassword, audit }, { method: request.method, path: url.pathname, input: ['POST', 'PUT', 'PATCH'].includes(request.method ?? '') ? await body(request) : {} })
      if (ketQua) return json(response, ketQua.code, ketQua.data)
    }
    if (url.pathname === '/api/admin/nguoi-dung') {
      const user = await currentUser(request)
      if (user?.vai_tro !== 'QUAN_TRI') return json(response, 403, { message: 'Chỉ quản trị viên được thực hiện.' })
      if (request.method === 'GET') {
        const { rows } = await pool.query('SELECT id,email,ho_ten,vai_tro,hoc_sinh_id,lop_id,dang_hoat_dong,created_at FROM nguoi_dung ORDER BY vai_tro, ho_ten')
        return json(response, 200, { users: rows })
      }
      if (request.method === 'POST') {
        const input = await body(request)
        if (!input.id || !input.email || !input.ho_ten || !input.vai_tro || !input.mat_khau) return json(response, 400, { message: 'Thiếu thông tin bắt buộc.' })
        if (!['HOC_SINH', 'GIAO_VIEN', 'QUAN_TRI'].includes(input.vai_tro)) return json(response, 400, { message: 'Vai trò không hợp lệ.' })
        const lopId = input.lop_id ?? '10A1'
        if (!(await pool.query('SELECT 1 FROM lop_hoc WHERE id = $1', [lopId])).rowCount) return json(response, 400, { message: `Lớp ${lopId} chưa tồn tại.` })
        const maHs = input.vai_tro === 'HOC_SINH' ? (input.hoc_sinh_id ?? input.id) : (input.hoc_sinh_id ?? null)
        const client = await pool.connect()
        try {
          await client.query('BEGIN')
          if (input.vai_tro === 'HOC_SINH') await client.query('INSERT INTO hoc_sinh (ma, ho_ten, lop_id) VALUES ($1,$2,$3)', [maHs, input.ho_ten, lopId])
          await client.query('INSERT INTO nguoi_dung (id,email,mat_khau_hash,ho_ten,vai_tro,hoc_sinh_id,lop_id) VALUES ($1,$2,$3,$4,$5,$6,$7)', [input.id, input.email, hashPassword(input.mat_khau), input.ho_ten, input.vai_tro, maHs, lopId])
          if (input.vai_tro === 'GIAO_VIEN') await client.query('INSERT INTO giao_vien_lop (giao_vien_id, lop_id) VALUES ($1,$2)', [input.id, lopId])
          await client.query('COMMIT')
        } catch (e) {
          await client.query('ROLLBACK').catch(() => undefined)
          if (e?.code === '23505') return json(response, 409, { message: 'Mã hoặc email đã có tài khoản.' })
          throw e
        } finally { client.release() }
        await audit(user, 'TAO_TAI_KHOAN', `NGUOI_DUNG:${input.id}`)
        return json(response, 201, { ok: true })
      }
    }
    return json(response, 404, { message: 'Không tìm thấy API.' })
  } catch (error) {
    console.error(error)
    return json(response, 500, { message: 'Máy chủ gặp lỗi. Hãy thử lại.' })
  }
})

seed().then(() => server.listen(PORT, process.env.HOST ?? '0.0.0.0', () => console.log(`SDT API listening on ${PORT}`))).catch((error) => { console.error(error); process.exit(1) })
