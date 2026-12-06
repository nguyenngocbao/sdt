import { useEffect, useState } from 'react'
import { Trong } from '../ui/Ui'
import { useApp } from '../../lib/store'
import { layKhaoSat, nopKhaoSat, type KhaoSatDe } from '../../data/nv'

/**
 * Khảo sát đầu vào 18 câu (thang động cơ MSLQ, Pintrich và cs., 1991; thang Likert 1–7). Làm một lần trước bài đầu; kết quả chỉ để chọn mức gợi ý ban đầu.
 * G21 (bản thiết kế Màn 2): thanh tiến độ dính trên cùng, mỗi câu một thẻ, 7 ô cao 44px một hàng, thanh đáy một nút; ẩn thanh tab đáy.
 */
export function KhaoSat({ xong }: { xong: () => void }) {
  const { d } = useApp()
  const [de, setDe] = useState<KhaoSatDe | null>(null)
  const [tl, setTl] = useState<Record<string, number>>({})
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  useEffect(() => { layKhaoSat().then(setDe).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(() => { d({ kieu: 'TOAN_MAN', che_do: 'khao_sat' }); return () => d({ kieu: 'TOAN_MAN', che_do: null }) }, [d])
  if (!de) return <Trong>{loi || 'Đang tải khảo sát…'}</Trong>
  const tong = de.cau.length
  const daTraLoi = de.cau.filter((c) => tl[c.id]).length
  const con = tong - daTraLoi
  const gui = async () => { setDang(true); try { await nopKhaoSat(tl); xong() } catch (e) { setLoi((e as Error).message) } finally { setDang(false) } }
  const bac = Array.from({ length: de.thang_diem.max - de.thang_diem.min + 1 }, (_, i) => i + de.thang_diem.min)
  return (
    <>
      <div className="sticky z-20 -mx-4 grid gap-1.5 border-b border-line bg-white px-4 py-2.5 md:mx-0 md:rounded-2xl md:border" style={{ top: 'calc(56px + env(safe-area-inset-top))' }}>
        <div className="flex items-baseline text-[14px]"><b>Em thấy mình thế nào?</b><span className="hs-t2 ml-auto tabular-nums">{daTraLoi}/{tong} câu</span></div>
        <div className="hs-bar" role="progressbar" aria-label="Tiến độ khảo sát" aria-valuenow={daTraLoi} aria-valuemin={0} aria-valuemax={tong}><i style={{ width: `${tong ? (daTraLoi / tong) * 100 : 0}%` }} /></div>
      </div>
      <p className="hs-t2">Không có đúng sai và không tính điểm. Chọn mức gần với em nhất: {de.thang_diem.min} là {de.thang_diem.nhan_min.toLowerCase()}, {de.thang_diem.max} là {de.thang_diem.nhan_max.toLowerCase()}.</p>
      <ol className="grid gap-3">
        {de.cau.map((c, i) => (
          <li key={c.id} className="hs-card p-4">
            <fieldset className="grid gap-2.5">
              <legend className="mb-2.5 text-[16px] font-semibold leading-snug">{i + 1}. {c.nd}</legend>
              <div className="hs-scale" style={{ gridTemplateColumns: `repeat(${bac.length}, minmax(0, 1fr))` }} role="radiogroup">
                {bac.map((b) => (
                  <label key={b} className={tl[c.id] === b ? 'on' : ''}>
                    <input type="radio" name={c.id} value={b} checked={tl[c.id] === b} onChange={() => setTl((x) => ({ ...x, [c.id]: b }))} className="sr-only" />{b}
                  </label>))}
              </div>
            </fieldset>
          </li>))}
      </ol>
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
      <div className="hs-dock">
        <button type="button" className={`hs-btn ${con > 0 ? 'is-off' : ''}`} disabled={con > 0 || dang} onClick={gui}>{dang ? 'Đang gửi…' : con > 0 ? `Còn ${con} câu` : 'Xong, vào bài học'}</button>
      </div>
    </>
  )
}
