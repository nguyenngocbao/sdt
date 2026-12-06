import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'
import { request, useAuth } from '../../lib/auth'

/** Năm học hiện tại theo lịch học: từ tháng 8 trở đi là năm–năm+1, trước đó là năm-1–năm. */
function namHocHienTai(hom = new Date()) {
  const y = hom.getFullYear(); const dau = hom.getMonth() >= 7 ? y : y - 1
  return `${dau}–${dau + 1}`
}
const cacNamHoc = () => {
  const dau = Number(namHocHienTai().slice(0, 4))
  return [dau - 1, dau, dau + 1].map((n) => `${n}–${n + 1}`)
}
/** Ô “Lớp” chỉ cần gõ 10A2; hệ thống lưu là “Lớp 10A2”. */
const tenLopDayDu = (v: string) => (/^lớp\s/i.test(v.trim()) ? v.trim() : `Lớp ${v.trim()}`)

/**
 * G22 — Popup “Tạo lớp mới” theo bản thiết kế đã duyệt: Tên trường, Năm học, Lớp, mục gập Nâng cao (chế độ lớp).
 * Máy tính: hộp 480px giữa màn; điện thoại: tấm trượt từ đáy. Thêm học sinh làm sau ở Cài đặt lớp.
 */
export function PopupTaoLop({ dong, taoXong }: { dong: () => void; taoXong: (lopId: string) => void }) {
  const { user, lam_moi_lop } = useAuth()
  const truongDaDung = useMemo(() => [...new Set((user?.cac_lop ?? []).map((l) => (l.truong ?? '').trim()).filter(Boolean))], [user?.cac_lop])
  const [truong, setTruong] = useState('')
  const [moMenu, setMoMenu] = useState(false)
  const [nam, setNam] = useState(namHocHienTai())
  const [lop, setLop] = useState('')
  const [nangCao, setNangCao] = useState(false)
  const [cheDo, setCheDo] = useState<'THUC_NGHIEM' | 'DOI_CHUNG'>('THUC_NGHIEM')
  const [loi, setLoi] = useState<{ truong?: string; lop?: string; chung?: string }>({})
  const [dang, setDang] = useState(false)
  const oTruong = useRef<HTMLInputElement>(null)
  const oLop = useRef<HTMLInputElement>(null)

  useEffect(() => {
    oTruong.current?.focus()
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') dong() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [dong])
  useEffect(() => {
    const ngoai = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('[data-truong]')) setMoMenu(false) }
    document.addEventListener('mousedown', ngoai)
    return () => document.removeEventListener('mousedown', ngoai)
  }, [])

  const goiY = truongDaDung.filter((t) => t.toLowerCase().includes(truong.trim().toLowerCase()))
  const coThem = truong.trim() !== '' && !truongDaDung.some((t) => t.toLowerCase() === truong.trim().toLowerCase())

  const tao = async (e: FormEvent) => {
    e.preventDefault()
    const l: typeof loi = {}
    if (!truong.trim()) l.truong = 'Cô chọn hoặc nhập tên trường.'
    if (!lop.trim()) l.lop = 'Cô nhập tên lớp, ví dụ 10A2.'
    setLoi(l)
    if (l.truong || l.lop) { (l.truong ? oTruong.current : oLop.current)?.focus(); return }
    setDang(true)
    try {
      const r = await request('/api/lop', { method: 'POST', body: JSON.stringify({ ten: tenLopDayDu(lop), nam_hoc: nam, truong: truong.trim(), che_do: cheDo }) })
      await lam_moi_lop(); taoXong(r.lop.id)
    } catch (er) { setLoi({ chung: (er as Error).message }) } finally { setDang(false) }
  }

  return (
    <div className="gv-dim" onMouseDown={(e) => { if (e.target === e.currentTarget) dong() }}>
      <div className="gv-dlg" role="dialog" aria-modal="true" aria-labelledby="tieu-de-tao-lop">
        <h2 id="tieu-de-tao-lop">Tạo lớp mới</h2>
        <button type="button" className="gv-x" aria-label="Đóng" onClick={dong}><X size={18} /></button>
        <form onSubmit={(e) => void tao(e)} className="grid gap-4" noValidate>
          <div className="grid gap-1.5" data-truong>
            <label htmlFor="truong-moi" className="gv-label">Tên trường</label>
            <div className="relative">
              <input id="truong-moi" ref={oTruong} className={`gv-input pr-10 ${loi.truong ? 'is-err' : ''}`} value={truong} autoComplete="off" role="combobox" aria-expanded={moMenu} aria-controls="goi-y-truong"
                placeholder="Chọn hoặc gõ tên trường" onFocus={() => setMoMenu(true)} onChange={(e) => { setTruong(e.target.value); setMoMenu(true); setLoi((x) => ({ ...x, truong: undefined })) }} />
              <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
              {moMenu && (goiY.length > 0 || coThem) && (
                <div id="goi-y-truong" className="gv-menu" role="listbox">
                  {goiY.length > 0 && <small>Trường cô đã dùng</small>}
                  {goiY.map((t) => <button type="button" key={t} role="option" aria-selected={t === truong} className={t === truong ? 'is-on' : ''} onClick={() => { setTruong(t); setMoMenu(false) }}>{t}</button>)}
                  {coThem && <><small>Chưa có trường này?</small><button type="button" onClick={() => { setTruong(truong.trim()); setMoMenu(false) }}>＋ Thêm “{truong.trim()}”</button></>}
                </div>)}
            </div>
            {loi.truong && <p className="gv-err" role="alert">{loi.truong}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid content-start gap-1.5">
              <label htmlFor="nam-hoc-moi" className="gv-label">Năm học</label>
              <select id="nam-hoc-moi" className="gv-input" value={nam} onChange={(e) => setNam(e.target.value)}>{cacNamHoc().map((n) => <option key={n} value={n}>{n}</option>)}</select>
            </div>
            <div className="grid content-start gap-1.5">
              <label htmlFor="lop-moi" className="gv-label">Lớp</label>
              <input id="lop-moi" ref={oLop} className={`gv-input ${loi.lop ? 'is-err' : ''}`} value={lop} placeholder="Ví dụ: 10A2" onChange={(e) => { setLop(e.target.value); setLoi((x) => ({ ...x, lop: undefined })) }} />
              {loi.lop && <p className="gv-err" role="alert">{loi.lop}</p>}
            </div>
          </div>

          <div className="grid gap-3">
            <button type="button" className="flex items-center gap-1.5 text-left text-[14px] font-semibold text-ink-soft" aria-expanded={nangCao} onClick={() => setNangCao((v) => !v)}>
              {nangCao ? <ChevronDown size={16} /> : <ChevronRight size={16} />}Nâng cao: chế độ lớp
            </button>
            {nangCao && (
              <div className="grid gap-1.5">
                <span className="gv-label">Chế độ lớp</span>
                <div className="gv-seg" role="radiogroup" aria-label="Chế độ lớp">
                  <label className={cheDo === 'THUC_NGHIEM' ? 'is-on' : ''}><input type="radio" className="sr-only" name="che-do-moi" checked={cheDo === 'THUC_NGHIEM'} onChange={() => setCheDo('THUC_NGHIEM')} />Thực nghiệm<small>Có gợi ý cho học sinh</small></label>
                  <label className={cheDo === 'DOI_CHUNG' ? 'is-on' : ''}><input type="radio" className="sr-only" name="che-do-moi" checked={cheDo === 'DOI_CHUNG'} onChange={() => setCheDo('DOI_CHUNG')} />Đối chứng<small>Chỉ thu bài, không gợi ý</small></label>
                </div>
              </div>)}
          </div>

          <p className="text-[13px] text-ink-mute">Tạo xong, cô thêm học sinh ở màn Cài đặt lớp.</p>
          {loi.chung && <p role="alert" className="gv-err">{loi.chung}</p>}
          <div className="grid grid-cols-[1fr_2fr] gap-2.5 sm:flex sm:justify-end">
            <button type="button" className="gv-btn" onClick={dong}>Hủy</button>
            <button type="submit" className="gv-btn is-main" disabled={dang}>Tạo lớp</button>
          </div>
        </form>
      </div>
    </div>)
}
