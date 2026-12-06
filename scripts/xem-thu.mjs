// Môi trường xem thử GIỮ DỮ LIỆU (không cần Docker): PostgreSQL nhúng ở ~/.sdt-xem-thu, API cổng 4100, Vite cổng 3100.
// Chạy: npm run xem-thu   (lần đầu cần `npm run setup:test`). Dừng bằng Ctrl+C. Xóa sạch để làm lại: rm -rf ~/.sdt-xem-thu
// Chỉ áp migration mới; dữ liệu lớp, học sinh, bài nộp còn nguyên khi chạy lại. Lần đầu mở sẵn mọi bài cho lớp mẫu 10A1.
// Lấy đường dẫn repo từ ổ đĩa (realpath) để Vite không hỏng khi tên thư mục có dấu tiếng Việt.
import { pathToFileURL, fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { openSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { randomBytes } from 'node:crypto'
const R = realpathSync.native(join(dirname(fileURLToPath(import.meta.url)), '..'))
const DIR = join(homedir(), '.sdt-xem-thu'), DB_PORT = 55432, API_PORT = 4100
mkdirSync(DIR, { recursive: true })
const imp = (p) => import(pathToFileURL(join(R, p)).href)
if (!existsSync(join(R, 'server/test/node_modules/embedded-postgres'))) { console.error('Thiếu phụ thuộc test: chạy `npm run setup:test` trước.'); process.exit(1) }
for (const p of [3100, 4100]) { try { const r = await fetch(`http://127.0.0.1:${p}/`); if (r) { console.error(`Cổng ${p} đang bị chiếm (phiên xem thử cũ?). Dừng bằng: pkill -f xem-thu.mjs; pkill -f server/src/app.mjs`); process.exit(1) } } catch {} }
const EmbeddedPostgres = (await imp('server/test/node_modules/embedded-postgres/dist/index.js')).default
const secretFile = join(DIR, 'secret'); if (!existsSync(secretFile)) writeFileSync(secretFile, randomBytes(32).toString('hex'))
const passFile = join(DIR, 'pgpass'); if (!existsSync(passFile)) writeFileSync(passFile, randomBytes(24).toString('hex'))
const lanDau = !existsSync(join(DIR, 'db', 'PG_VERSION'))
const pg = new EmbeddedPostgres({ databaseDir: join(DIR, 'db'), port: DB_PORT, user: 'sdt_test', password: readFileSync(passFile, 'utf8'),
  persistent: true, createPostgresUser: false, initdbFlags: ['--locale=C', '--encoding=UTF8'], postgresFlags: ['-h', '127.0.0.1', '-k', DIR], onLog: () => {}, onError: () => {} })
if (lanDau) await pg.initialise()
await pg.start()
const db = pg.getPgClient('postgres', '127.0.0.1'); await db.connect()
await db.query('CREATE TABLE IF NOT EXISTS _xem_thu_migration (ten text PRIMARY KEY)')
const done = new Set((await db.query('SELECT ten FROM _xem_thu_migration')).rows.map((r) => r.ten))
const md = join(R, 'server/db/migrations')
const files = (await readdir(md)).filter((f) => /^V\d+__.*\.sql$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)))
for (const f of files) if (!done.has(f)) { await db.query(await readFile(join(md, f), 'utf8')); await db.query('INSERT INTO _xem_thu_migration VALUES ($1)', [f]); console.log('đã áp', f) }
if (lanDau) { const { NV_MAN } = await imp('server/src/nv-man.mjs') } // (mở bài thực hiện sau khi API tạo lớp mẫu)
const url = new URL('postgresql://127.0.0.1/postgres'); url.port = String(DB_PORT); url.username = db.user; url.password = db.password
const api = spawn(process.execPath, [join(R, 'server/src/app.mjs')], { env: { ...process.env, PORT: String(API_PORT), HOST: '127.0.0.1', DATABASE_URL: url.href, SESSION_SECRET: readFileSync(secretFile, 'utf8'), COOKIE_SECURE: 'false', TAO_TAI_KHOAN_MAU: 'true' }, stdio: ['ignore', 'ignore', openSync(join(DIR, 'api.log'), 'a')] })
for (let i = 0; i < 300; i++) { try { if ((await fetch(`http://127.0.0.1:${API_PORT}/health`)).ok) break } catch {} await new Promise((r) => setTimeout(r, 100)) }
if (lanDau) { const { NV_MAN } = await imp('server/src/nv-man.mjs'); for (const n of NV_MAN) await db.query("INSERT INTO mo_bai (lop_id, ma_nv, mo) VALUES ('10A1', $1, true)", [n.ma]) }
const { createServer } = await imp('node_modules/vite/dist/node/index.js')
const vite = await createServer({ root: R, configFile: join(R, 'vite.config.ts'), server: { port: 3100, strictPort: true, proxy: { '/api': `http://127.0.0.1:${API_PORT}`, '/health': `http://127.0.0.1:${API_PORT}` } } })
await vite.listen()
console.log('SAN_SANG http://localhost:3100/giaovien (dữ liệu giữ ở ~/.sdt-xem-thu)')
const dung = async () => { api.kill('SIGTERM'); await db.end().catch(() => {}); await pg.stop().catch(() => {}); process.exit(0) }
process.on('SIGTERM', dung); process.on('SIGINT', dung)
await new Promise(() => {})
