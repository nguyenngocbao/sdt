/** G23 — Đọc file Excel/CSV danh sách học sinh và kiểm từng dòng trước khi gửi máy chủ. Chỉ chạy trên trình duyệt. */

export interface DongHs { so: number; ho_ten: string; email: string; loi?: string }
export const TOI_DA_EM = 200
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TIEU_DE_TEN = /^(họ\s*(và\s*)?tên|ho\s*(va\s*)?ten|name|full\s*name)$/i
const TIEU_DE_EMAIL = /^(email|e-mail|thư\s*điện\s*tử|thu\s*dien\s*tu)$/i

/** Tách CSV có ngoặc kép; tự nhận dấu phân cách , ; hoặc Tab ở dòng đầu. */
export function docCSV(van_ban: string): string[][] {
  const s = van_ban.replace(/^﻿/, '')
  const dong1 = s.split(/\r?\n/, 1)[0] ?? ''
  const pc = [',', ';', '\t'].map((c) => [c, dong1.split(c).length] as const).sort((a, b) => b[1] - a[1])[0][0]
  const kq: string[][] = []; let dong: string[] = []; let o = ''; let trongNgoac = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (trongNgoac) {
      if (c === '"') { if (s[i + 1] === '"') { o += '"'; i++ } else trongNgoac = false } else o += c
    } else if (c === '"') trongNgoac = true
    else if (c === pc) { dong.push(o); o = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; dong.push(o); kq.push(dong); dong = []; o = '' }
    else o += c
  }
  if (o !== '' || dong.length) { dong.push(o); kq.push(dong) }
  return kq
}

/** Đọc file người dùng chọn → bảng ô chữ. Ném lỗi có thông điệp tiếng Việt khi không đọc được. */
export async function docFile(file: File): Promise<string[][]> {
  const ten = file.name.toLowerCase()
  try {
    if (ten.endsWith('.csv')) return docCSV(await file.text())
    if (ten.endsWith('.xlsx')) {
      const { readSheet } = await import('read-excel-file/browser')
      const data = await readSheet(file)
      return data.map((r) => r.map((c) => (c === null || c === undefined ? '' : c instanceof Date ? c.toISOString().slice(0, 10) : String(c))))
    }
  } catch { throw new Error('Không đọc được file này. Cô kiểm tra lại file hoặc tải file mẫu.') }
  if (ten.endsWith('.xls')) throw new Error('File .xls cũ chưa đọc được. Cô lưu lại thành .xlsx rồi chọn lại.')
  throw new Error('Chỉ nhận file .xlsx hoặc .csv.')
}

/** Từ bảng ô chữ → các dòng đã kiểm. Bỏ dòng trống hoàn toàn; nhận hàng tiêu đề nếu có ("Họ tên", "Email"). */
export function kiemDong(bang: string[][]): DongHs[] {
  let dau = 0; let cotTen = 0; let cotEmail = 1
  const h = bang[0]?.map((x) => x.trim()) ?? []
  const iTen = h.findIndex((x) => TIEU_DE_TEN.test(x)); const iEmail = h.findIndex((x) => TIEU_DE_EMAIL.test(x))
  if (iTen >= 0 || iEmail >= 0) { dau = 1; if (iTen >= 0) cotTen = iTen; if (iEmail >= 0) cotEmail = iEmail; else if (iTen >= 0) cotEmail = iTen === 0 ? 1 : 0 }
  const ra: DongHs[] = []
  const daCo = new Map<string, number>()
  for (let i = dau; i < bang.length; i++) {
    const ho_ten = (bang[i][cotTen] ?? '').trim().replace(/\s+/g, ' ')
    const email = (bang[i][cotEmail] ?? '').trim()
    if (!ho_ten && !email) continue
    const d: DongHs = { so: i + 1, ho_ten, email }
    if (!ho_ten) d.loi = 'Thiếu họ tên'
    else if (email && !EMAIL_RE.test(email)) d.loi = 'Email chưa đúng'
    else if (email) {
      const k = email.toLowerCase()
      if (daCo.has(k)) d.loi = `Email trùng dòng ${daCo.get(k)}`; else daCo.set(k, i + 1)
    }
    ra.push(d)
  }
  return ra
}

/** Tải file mẫu .xlsx (tải thư viện ghi khi cần). */
export async function taiFileMau() {
  const { default: writeXlsxFile } = await import('write-excel-file/browser')
  const dam = { fontWeight: 'bold' as const }
  await writeXlsxFile([
    [{ value: 'Họ tên', ...dam }, { value: 'Email', ...dam }],
    [{ value: 'Nguyễn Văn A', type: String }, { value: 'a@truong.edu.vn', type: String }],
    [{ value: 'Trần Thị B', type: String }, null],
  ], { columns: [{ width: 30 }, { width: 36 }] }).toFile('mau-danh-sach-hoc-sinh.xlsx')
}
