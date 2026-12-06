import { useCallback, useEffect, useState } from 'react'
import { Card, Nut, Trong } from '../ui/Ui'
import { layLoTrinhCuaToi, NOI_LAM_NV, nopBaiLoTrinh, tenChiBao, type LoTrinh, type NhiemVu } from './hoSo'

/** Lộ trình cá nhân của học sinh: chỉ hiện bản thầy cô đã xác nhận. */
export function LoTrinhCuaEm() {
  const [lt, setLt] = useState<LoTrinh | null | undefined>(undefined)
  const [loi, setLoi] = useState('')
  const tai = useCallback(() => { layLoTrinhCuaToi().then((r) => { setLt(r.lo_trinh); setLoi('') }).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])
  return (
    <Card className="sdt-support-card" title="Việc tiếp theo của em" sub="Thầy cô chọn từ những chỗ em còn có thể tiến thêm. Em làm theo thứ tự hoặc chọn việc em muốn trước.">
      {loi && <p role="alert" className="text-sm text-amber-800">{loi}</p>}
      {lt === undefined ? <Trong>Đang tải…</Trong> : lt === null ? <Trong>Thầy cô chưa gửi lộ trình cho em. Khi có, các việc sẽ hiện ở đây.</Trong> : (
        <ol className="space-y-3">{lt.muc.map((m) => <ViecLoTrinh key={m.nhiem_vu_id} m={m} xong={tai} />)}</ol>
      )}
    </Card>
  )
}

export function ViecLoTrinh({ m, xong }: { m: NhiemVu; xong: () => void }) {
  const [chu, setChu] = useState('')
  const [dang, setDang] = useState(false)
  const [loi, setLoi] = useState('')
  const [maGui] = useState(() => `bl-${crypto.randomUUID()}`)
  const nop = async () => {
    setDang(true); setLoi('')
    try { await nopBaiLoTrinh(m.nhiem_vu_id, chu, maGui); setChu(''); xong() } catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }
  const baiCuoi = m.bai_lam?.at(-1)
  return (
    <li className="rounded-xl p-3.5 ring-1 ring-slate-200 sm:p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-sm font-bold">{m.tieu_de}</h4>
        <span className="text-[12px] text-ink-soft">{NOI_LAM_NV[m.noi_lam]} · khoảng {m.phut} phút · liên quan {m.chi_bao}</span>
      </div>
      <p className="mt-1 text-[13px]">{m.huong_dan}</p>
      <p className="mt-1 text-[12px] text-ink-soft">{tenChiBao(m.chi_bao)}</p>
      {baiCuoi && <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-[13px] ring-1 ring-emerald-200">Em đã làm: {baiCuoi.noi_dung}</p>}
      <label className="mt-3 block text-[12.5px] font-semibold" htmlFor={`bl-${m.nhiem_vu_id}`}>{baiCuoi ? 'Làm thêm hoặc làm lại' : 'Bài làm của em'}</label>
      <textarea id={`bl-${m.nhiem_vu_id}`} rows={4} maxLength={4000} value={chu} onChange={(e) => setChu(e.target.value)} className="mt-1 w-full rounded-lg px-3 py-2.5 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-400" />
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
      <div className="mt-2"><Nut bien="chinh" className="w-full sm:w-auto" onClick={nop} disabled={dang || !chu.trim()}>{dang ? 'Đang gửi…' : 'Gửi bài làm'}</Nut></div>
    </li>
  )
}
