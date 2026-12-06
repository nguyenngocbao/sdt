import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FileSpreadsheet, X } from 'lucide-react'
import { docFile, kiemDong, taiFileMau, TOI_DA_EM, type DongHs } from '../../lib/nhapHocSinh'

/** Lỗi máy chủ trả về khi thêm hàng loạt: kèm danh sách dòng lỗi (số dòng tính trong danh sách đã gửi). */
export interface LoiGhi extends Error { loi?: { dong: number; loi: string }[] }

/**
 * G23 — Popup “Nhập học sinh từ Excel” theo bản thiết kế đã duyệt: chọn file → xem trước từng dòng → thêm.
 * Chỉ thêm khi không còn dòng lỗi (đúng luật máy chủ: có dòng lỗi thì không thêm em nào).
 */
export function PopupNhapExcel({ dong, ghi }: { dong: () => void; ghi: (ds: { ho_ten: string; email?: string }[]) => Promise<void> }) {
  const [file, setFile] = useState<{ ten: string; dong: DongHs[] } | null>(null)
  const [loiFile, setLoiFile] = useState('')
  const [dangKeo, setDangKeo] = useState(false)
  const [dang, setDang] = useState(false)
  const [loiGhi, setLoiGhi] = useState<string[]>([])
  const oFile = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') dong() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [dong])

  const chon = async (f: File | undefined) => {
    if (!f) return
    setLoiFile(''); setLoiGhi([])
    try {
      const ds = kiemDong(await docFile(f))
      if (ds.length === 0) throw new Error('File không có dòng học sinh nào. Cô kiểm tra lại hoặc tải file mẫu.')
      if (ds.length > TOI_DA_EM) throw new Error(`File có ${ds.length} em, tối đa ${TOI_DA_EM} em mỗi lần. Cô tách thành nhiều file.`)
      setFile({ ten: f.name, dong: ds })
    } catch (e) { setLoiFile((e as Error).message); setFile(null) }
  }

  const hopLe = useMemo(() => file?.dong.filter((d) => !d.loi) ?? [], [file])
  const soLoi = (file?.dong.length ?? 0) - hopLe.length

  const them = async () => {
    setDang(true); setLoiGhi([])
    try { await ghi(hopLe.map((d) => ({ ho_ten: d.ho_ten, ...(d.email ? { email: d.email } : {}) }))); dong() }
    catch (e) {
      const er = e as LoiGhi
      setLoiGhi([er.message, ...(er.loi ?? []).map((l) => `Dòng ${hopLe[l.dong - 1]?.so ?? l.dong}: ${l.loi}`)])
    } finally { setDang(false) }
  }

  return (
    <div className="gv-dim" onMouseDown={(e) => { if (e.target === e.currentTarget) dong() }}>
      <div className="gv-dlg is-rong" role="dialog" aria-modal="true" aria-labelledby="tieu-de-nhap-excel">
        <h2 id="tieu-de-nhap-excel">Nhập học sinh từ Excel</h2>
        <button type="button" className="gv-x" aria-label="Đóng" onClick={dong}><X size={18} /></button>

        {!file ? <>
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between gap-3"><span className="gv-label">Bước 1. Chuẩn bị file</span>
              <button type="button" className="gv-btn is-sm !h-9 !min-h-0" onClick={() => void taiFileMau()}><Download size={15} />Tải file mẫu</button></div>
            <p className="text-[13px] text-ink-mute">File có 2 cột: <b className="text-ink">Họ tên</b> (bắt buộc) và <b className="text-ink">Email</b> (bỏ trống được). Hàng đầu là tiêu đề. Tối đa {TOI_DA_EM} em mỗi lần.</p>
          </div>
          <div className="grid gap-1.5">
            <span className="gv-label">Bước 2. Chọn file</span>
            <label className={`gv-dz ${dangKeo ? 'is-keo' : ''}`} onDragOver={(e) => { e.preventDefault(); setDangKeo(true) }} onDragLeave={() => setDangKeo(false)}
              onDrop={(e) => { e.preventDefault(); setDangKeo(false); void chon(e.dataTransfer.files[0]) }}>
              <input ref={oFile} type="file" className="sr-only" accept=".xlsx,.csv" onChange={(e) => { void chon(e.target.files?.[0]); e.target.value = '' }} />
              <span><b>Kéo file vào đây hoặc bấm để chọn</b><br />.xlsx hoặc .csv</span>
            </label>
            {loiFile && <p className="gv-err" role="alert">{loiFile}</p>}
          </div>
        </> : <>
          <div className="gv-file"><FileSpreadsheet size={18} className="flex-none text-ink-soft" /><b className="min-w-0 truncate">{file.ten}</b><span className="gv-t2 flex-none">· {file.dong.length} dòng</span>
            <button type="button" className="ml-auto flex-none font-semibold text-brand-600" onClick={() => { setFile(null); setLoiGhi([]) }}>Chọn file khác</button></div>
          <div className="flex flex-wrap gap-2"><span className="gv-chip xanh">{hopLe.length} em hợp lệ</span>{soLoi > 0 && <span className="gv-chip vang">{soLoi} dòng lỗi</span>}</div>
          <div className="gv-tb" role="table" aria-label="Xem trước danh sách">
            <div className="gv-tr is-dau" role="row"><span>#</span><span>Họ tên</span><span>Email</span><span>Trạng thái</span></div>
            {file.dong.map((d) => (
              <div key={d.so} role="row" className={`gv-tr ${d.loi ? 'is-loi' : 'is-ok'}`}>
                <span className="gv-m">{d.so}</span>
                <span>{d.ho_ten || <i className="gv-m">(trống)</i>}</span>
                <span>{d.email || <i className="gv-m">(tự sinh)</i>}</span>
                <span className={d.loi ? 'gv-tl' : 'gv-tg'}>{d.loi ?? '✓ Hợp lệ'}</span>
              </div>))}
          </div>
          {soLoi > 0 && <p className="text-[13px] text-ink-mute">Sửa các dòng lỗi trong file rồi chọn lại. Có dòng lỗi thì chưa thêm em nào.</p>}
          {loiGhi.length > 0 && <ul className="gv-note vang list-disc pl-7" role="alert">{loiGhi.map((l) => <li key={l}>{l}</li>)}</ul>}
        </>}

        <div className="grid grid-cols-[1fr_2fr] gap-2.5 sm:flex sm:justify-end">
          <button type="button" className="gv-btn" onClick={dong}>Đóng</button>
          <button type="button" className="gv-btn is-main" disabled={!file || soLoi > 0 || hopLe.length === 0 || dang} onClick={() => void them()}>{hopLe.length ? `Thêm ${hopLe.length} học sinh` : 'Thêm học sinh'}</button>
        </div>
      </div>
    </div>)
}
