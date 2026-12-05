import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import EmbeddedPostgres from 'embedded-postgres'
import { NV_MAN } from '../src/nv-man.mjs'
import { NV_DANH_MUC } from '../src/nv.mjs'

/** Khung kiểm thử dùng chung: DB tạm riêng + API riêng, không đụng dịch vụ đang chạy.
 *  Dùng: await chayKiemThu('tên', async (c) => { ... }) với c = { request, login, db, nop, khaoSat, apiPort }.
 *  Mặc định mở sẵn mọi nhiệm vụ cho lớp mẫu 10A1 (G17); test luật mở bài truyền { moTatCa: false }. */
async function freePort() {
  const socket = createServer()
  socket.listen(0, '127.0.0.1')
  await once(socket, 'listening')
  const { port } = socket.address()
  await new Promise((resolve, reject) => socket.close((e) => e ? reject(e) : resolve()))
  return port
}

export async function chayKiemThu(ten, thucThi, envThem = {}, { moTatCa = true } = {}) {
  let postgres, db, api, tempDir, started = false
  try {
    tempDir = await mkdtemp(join(tmpdir(), 'sdt-kt-'))
    const dbPort = await freePort()
    postgres = new EmbeddedPostgres({
      databaseDir: join(tempDir, 'db'), port: dbPort, user: 'sdt_test',
      password: randomBytes(24).toString('hex'), persistent: true, createPostgresUser: false,
      initdbFlags: ['--locale=C', '--encoding=UTF8'], postgresFlags: ['-h', '127.0.0.1', '-k', tempDir],
      onLog: () => {}, onError: () => {},
    })
    await postgres.initialise()
    await postgres.start()
    started = true
    db = postgres.getPgClient('postgres', '127.0.0.1')
    await db.connect()
    await db.query("SET statement_timeout = '10s'")
    const migrationsDir = new URL('../db/migrations/', import.meta.url)
    const files = (await readdir(migrationsDir)).filter((f) => /^V\d+__.*\.sql$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)))
    for (const file of files) await db.query(await readFile(new URL(file, migrationsDir), 'utf8'))
    const dbUrl = new URL('postgresql://127.0.0.1/postgres')
    dbUrl.port = String(dbPort); dbUrl.username = db.user; dbUrl.password = db.password
    const apiPort = await freePort()
    api = spawn(process.execPath, [fileURLToPath(new URL('../src/app.mjs', import.meta.url))], {
      env: { ...process.env, PORT: String(apiPort), HOST: '127.0.0.1', DATABASE_URL: dbUrl.href, SESSION_SECRET: randomBytes(32).toString('hex'), COOKIE_SECURE: 'false', TAO_TAI_KHOAN_MAU: 'true', ...envThem },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let apiError
    api.on('error', (error) => { apiError = error })
    api.stdout.resume()
    api.stderr.on('data', (d) => process.env.DEBUG_API && process.stderr.write(d))
    const request = async (path, cookie, payload, method) => {
      const response = await fetch(`http://127.0.0.1:${apiPort}${path}`, {
        method: method ?? (payload === undefined ? 'GET' : 'POST'),
        headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
        ...(payload === undefined ? {} : { body: JSON.stringify(payload) }), signal: AbortSignal.timeout(10_000),
      })
      const text = await response.text()
      let data = text
      try { data = JSON.parse(text) } catch { /* csv hoặc chữ thường */ }
      return { response, data }
    }
    const deadline = Date.now() + 15_000
    let ready = false
    while (Date.now() < deadline) {
      if (apiError || api.exitCode !== null) throw new Error('API không khởi động.')
      try { if ((await request('/health')).response.ok) { ready = true; break } } catch { /* chờ seed */ }
      await delay(50)
    }
    assert.ok(ready, 'API chưa sẵn sàng')
    if (moTatCa) for (const n of NV_MAN) await db.query("INSERT INTO mo_bai (lop_id, ma_nv, mo) VALUES ('10A1', $1, true)", [n.ma])
    const login = async (email) => {
      const { response } = await request('/api/auth/login', null, { email, mat_khau: 'Demo@123' })
      assert.equal(response.status, 200)
      return response.headers.get('set-cookie').split(';')[0]
    }
    const KS = Object.fromEntries(['q1','q16','q22','q24','q4','q10','q17','q23','q26','q27','q5','q6','q12','q15','q20','q21','q29','q31'].map((k) => [k, 5]))
    const khaoSat = async (cookie) => { const r = await request('/api/khao-sat', cookie, { tra_loi: KS }); assert.equal(r.response.status, 201, JSON.stringify(r.data)); return r.data }
    let dem = 0
    /** Nộp một nhiệm vụ NV với dữ liệu hợp lệ tối thiểu (lấy từ danh mục); trả bài nộp. */
    const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    /** Dữ liệu hợp lệ tối thiểu cho một nhiệm vụ, dựng từ danh mục. */
    const mau = async (cookie, ma) => {
      const dm = NV_DANH_MUC.find((n) => n.ma === ma)   // đủ danh mục: học sinh chỉ tải về nhiệm vụ em thấy (G17)
      const dl = {}, anh = {}
      for (const t of dm.truong) {
        if (t.loai === 'van_ban') dl[t.khoa] = 'Nội dung thử'
        else if (t.loai === 'so') dl[t.khoa] = t.min
        else if (t.loai === 'chon') dl[t.khoa] = t.lua_chon[0]
        else if (t.loai === 'bang') dl[t.khoa] = [Object.fromEntries(t.cot.map((c) => [c.khoa, c.loai === 'so' ? 100 : c.loai === 'chon' ? c.lua_chon[0] : 'ghi']))]
        else if (t.loai === 'anh') anh[t.khoa] = [PNG]
      }
      return { du_lieu: dl, anh }
    }
    const nop = async (cookie, ma, du_lieu = {}, opts = {}) => {
      const m = await mau(cookie, ma)
      if (opts.hoTro) { // cần opts.maHs: giả lập đã bắt đầu từ 2 giờ trước và xin một gợi ý
        await db.query("INSERT INTO nv_su_kien (ma_hs, ma_nv, loai, thoi_diem) VALUES ($1,$2,'BAT_DAU', now() - interval '2 hours')", [opts.maHs, ma])
        await db.query("INSERT INTO nv_su_kien (ma_hs, ma_nv, loai, chi_tiet) VALUES ($1,$2,'XIN_GOI_Y','{}')", [opts.maHs, ma])
      }
      const r = await request(`/api/nv/${ma}/nop`, cookie, { du_lieu: { ...m.du_lieu, ...du_lieu }, anh: m.anh, ma_gui: `test-${ma}-${++dem}-${Date.now()}` })
      assert.equal(r.response.status, 201, JSON.stringify(r.data))
      return r.data
    }
    await thucThi({ request, login, db, nop, mau, khaoSat, apiPort })
  } catch (error) {
    console.error(`FAIL ${ten}: ${error.message}`)
    process.exitCode = 1
  } finally {
    if (api && api.exitCode === null && api.pid) { const exited = once(api, 'exit'); api.kill('SIGTERM'); await exited }
    if (db) await db.end()
    if (started) await postgres.stop()
    if (tempDir) await rm(tempDir, { recursive: true, force: true })
  }
}
