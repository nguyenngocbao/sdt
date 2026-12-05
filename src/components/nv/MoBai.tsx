import { useCallback, useEffect, useState } from 'react'
import { Lock, LockOpen } from 'lucide-react'
import { Card, KhoiLuuY, Nut, Trong } from '../ui/Ui'
import { useApp } from '../../lib/store'
import { ghiMoBai, layMoBai, type BaiMo } from '../../data/nv'

const ngay = (s: string) => new Date(s).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })

/**
 * G17 — Giáo viên mở từng nhiệm vụ cho lớp đang chọn. Học sinh chỉ thấy bài đã mở (và chặng đã mở cho em, bài trước đã duyệt).
 * Đóng bài: em chưa bắt đầu không thấy nữa; em đã bắt đầu vẫn làm tiếp.
 */
export function MoBai({ sauKhiDoi }: { sauKhiDoi?: () => void }) {
  const { d } = useApp()
  const [x, setX] = useState<Awaited<ReturnType<typeof layMoBai>> | null>(null)
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState<string | null>(null); const [xemHet, setXemHet] = useState(false)
  const tai = useCallback(() => { layMoBai().then(setX).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])
  if (!x) return <Card title="Bài đang mở cho lớp">{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</Card>

  const doi = async (b: BaiMo, mo: boolean) => {
    setDang(b.ma); setLoi('')
    try {
      await ghiMoBai(b.ma, mo)
      d({ kieu: 'TOAST', noi_dung: mo ? `Đã mở ${b.ma} cho lớp.` : `Đã đóng ${b.ma}. Em đã bắt đầu vẫn làm tiếp được.` })
      tai(); sauKhiDoi?.()
    } catch (e) { setLoi((e as Error).message) } finally { setDang(null) }
  }
  const tiep = x.bai.find((b) => b.ma === x.tiep)
  const hien = xemHet ? x.bai : x.bai.filter((b) => b.mo || b.ma === x.tiep)

  return (
    <Card title="Bài đang mở cho lớp" sub="Học sinh chỉ thấy những bài cô đã mở. Bài thuộc chặng chưa mở cho em, hoặc cần cô duyệt bài trước, thì em chưa thấy."
      action={tiep ? <Nut bien="chinh" nho disabled={!!dang} onClick={() => doi(tiep, true)}>Mở bài tiếp theo: {tiep.ma}</Nut> : undefined}>
      {x.so_dang_mo === 0 && <KhoiLuuY className="mb-3">Chưa có bài nào đang mở: học sinh vào sẽ không có bài để làm.</KhoiLuuY>}
      {loi && <p role="alert" className="mb-2 text-sm text-rose-700">{loi}</p>}
      <ul className="divide-y divide-line">
        {hien.map((b) => (
          <li key={b.ma} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-[13px]">
            {b.mo ? <LockOpen size={15} className="shrink-0 text-brand-600" aria-label="Đang mở" /> : <Lock size={15} className="shrink-0 text-ink-mute" aria-label="Chưa mở" />}
            <span className="min-w-0 flex-1"><b className="text-ink">{b.ma}</b> · {b.ten}
              <span className="block text-[11.5px] text-ink-soft">{b.noi_lam} · {b.phut} phút{b.mo && b.thoi_diem ? ` · mở ${ngay(b.thoi_diem)}` : ''}</span></span>
            {b.mo && <span className="text-[12px] tabular-nums text-ink-soft" title="Số em thấy bài / số em trong lớp; số em đã nộp">{b.so_thay}/{b.so_hs} em thấy · {b.so_da_nop} đã nộp</span>}
            <Nut nho bien={b.mo ? 'phu' : 'chinh'} disabled={!!dang} onClick={() => doi(b, !b.mo)}>{dang === b.ma ? '…' : b.mo ? 'Đóng' : 'Mở'}</Nut>
          </li>))}
      </ul>
      <button type="button" onClick={() => setXemHet((v) => !v)} className="mt-2 text-[12.5px] font-semibold text-brand-700 underline">{xemHet ? 'Chỉ hiện bài đang mở' : `Xem cả ${x.bai.length} bài`}</button>
    </Card>
  )
}
