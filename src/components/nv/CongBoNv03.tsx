import { useEffect, useState } from 'react'
import { Card, Nut } from '../ui/Ui'
import { congBo, layCongBo } from '../../data/nv'
import { useApp } from '../../lib/store'

/** NV03 trên lớp: cô chọn tối đa hai dự đoán (chiếu ẩn tên) và công bố phần chốt kiến thức cho lớp đang chọn. */
export function CongBoNv03() {
  const { d } = useApp()
  const [du, setDu] = useState<Awaited<ReturnType<typeof layCongBo>> | null>(null)
  const [chon, setChon] = useState<string[]>([]); const [kl, setKl] = useState(''); const [loi, setLoi] = useState('')
  useEffect(() => { layCongBo().then((x) => { setDu(x); setKl(x.cong_bo?.noi_dung.ket_luan ?? '') }).catch((e: Error) => setLoi(e.message)) }, [])
  const gui = async () => {
    setLoi('')
    const moi = du!.du_doan.filter((x) => chon.includes(x.ma_hs)).map((x) => ({ mau: x.mau, li_do: x.li_do }))
    try { await congBo(kl, moi.length ? moi : du!.cong_bo?.noi_dung.du_doan ?? []); d({ kieu: 'TOAST', noi_dung: 'Đã công bố cho lớp.' }); setDu(await layCongBo()); setChon([]) } catch (e) { setLoi((e as Error).message) }
  }
  return (
    <Card title="NV03 · Chiếu dự đoán và công bố phần chốt" sub={du?.cong_bo ? `Đang công bố: ${du.cong_bo.noi_dung.du_doan.length} dự đoán${du.cong_bo.noi_dung.ket_luan ? ' và phần chốt' : ''}` : 'Chưa công bố'}>
      {!du ? <p className="text-[13px] text-ink-soft">{loi || 'Đang tải…'}</p> : <>
        <p className="mb-1.5 text-[12.5px] font-semibold text-ink">Chọn tối đa 2 dự đoán NV01 (học sinh không thấy tên)</p>
        {du.du_doan.length === 0 ? <p className="text-[12.5px] text-ink-mute">Chưa em nào nộp NV01.</p> : (
          <ul className="max-h-48 space-y-1 overflow-y-auto">{du.du_doan.map((x) => (
            <li key={x.ma_hs}><label className="flex cursor-pointer gap-2 rounded-lg border border-line px-3 py-1.5 text-[12.5px]">
              <input type="checkbox" checked={chon.includes(x.ma_hs)} disabled={!chon.includes(x.ma_hs) && chon.length >= 2} onChange={(e) => setChon((c) => (e.target.checked ? [...c, x.ma_hs] : c.filter((m) => m !== x.ma_hs)))} className="accent-brand-600" />
              <span><b>{x.ho_ten}</b> · {x.mau}: {x.li_do}</span></label></li>))}</ul>)}
        <label className="mt-3 block text-[12.5px] font-semibold text-ink">Phần chốt kiến thức (để trống nếu chỉ chiếu dự đoán)
          <textarea rows={3} maxLength={2000} value={kl} onChange={(e) => setKl(e.target.value)} className="field mt-1 font-normal" /></label>
        {loi && <p role="alert" className="mt-2 text-sm text-rose-700">{loi}</p>}
        <div className="mt-3 flex justify-end"><Nut bien="chinh" disabled={!kl.trim() && !chon.length} onClick={gui}>Công bố cho lớp</Nut></div>
      </>}
    </Card>
  )
}
