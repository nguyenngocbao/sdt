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

/** Khung kiểm thử dùng chung: DB tạm riêng + API riêng, không đụng dịch vụ đang chạy.
 *  Dùng: await chayKiemThu('tên', async (c) => { ... }) với c = { request, login, db, nop, lan, apiPort }. */
async function freePort() {
  const socket = createServer()
  socket.listen(0, '127.0.0.1')
  await once(socket, 'listening')
  const { port } = socket.address()
  await new Promise((resolve, reject) => socket.close((e) => e ? reject(e) : resolve()))
  return port
}

export async function chayKiemThu(ten, thucThi, envThem = {}) {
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
    const login = async (email) => {
      const { response } = await request('/api/auth/login', null, { email, mat_khau: 'Demo@123' })
      assert.equal(response.status, 200)
      return response.headers.get('set-cookie').split(';')[0]
    }
    const lan = (doi = {}) => ({ lan: 1, tai_g: 600, giu_giay: 5, vi_tri: 'giữa nhịp', bien_dang: 'giữa nhịp', dang_hong: 'gãy gập', ...doi })
    const nop = async (cookie, loai, noi_dung, opts = {}) => {
      const r = await request('/api/phieu', cookie, { loai, chang: { P0: 0, E1: 1, E2: 2, E3: 3, E4: 4, E5: 5, P1: 6 }[loai], noi_dung, lan_thu: opts.lan_thu ?? (['E4', 'E5'].includes(loai) ? [lan(), lan({ lan: 2 })] : []), ...(opts.thay_the_cho ? { thay_the_cho: opts.thay_the_cho } : {}) })
      assert.equal(r.response.status, 201, JSON.stringify(r.data))
      return r.data
    }
    await thucThi({ request, login, db, nop, lan, apiPort })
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
