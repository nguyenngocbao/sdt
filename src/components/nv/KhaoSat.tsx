import { useEffect, useState } from 'react'
import { Leaf } from 'lucide-react'
import { Card, KhoiLuuY, Nut, Trong } from '../ui/Ui'
import { layKhaoSat, nopKhaoSat, type KhaoSatDe } from '../../data/nv'

/** Nhãn hai đầu thang, rút gọn cho dòng chú thích dưới mỗi câu trên điện thoại. */
const ngan = (nhan: string) => nhan.replace(/\s+với em$/i, '').toLowerCase()

/** Khảo sát đầu vào 18 câu (thang động cơ MSLQ, Pintrich và cs., 1991) (thang Likert 1–7). Làm một lần trước NV01; kết quả chỉ để chọn mức gợi ý ban đầu. */
export function KhaoSat({ xong }: { xong: () => void }) {
  const [de, setDe] = useState<KhaoSatDe | null>(null)
  const [tl, setTl] = useState<Record<string, number>>({})
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  useEffect(() => { layKhaoSat().then(setDe).catch((e: Error) => setLoi(e.message)) }, [])
  if (!de) return <Trong>{loi || 'Đang tải khảo sát…'}</Trong>
  const daTraLoi = de.cau.filter((c) => tl[c.id]).length
  const du = daTraLoi === de.cau.length
  const gui = async () => { setDang(true); try { await nopKhaoSat(tl); xong() } catch (e) { setLoi((e as Error).message) } finally { setDang(false) } }
  const bac = Array.from({ length: de.thang_diem.max - de.thang_diem.min + 1 }, (_, i) => i + de.thang_diem.min)
  return (
    <div className="sdt-survey mx-auto max-w-4xl"><div className="sdt-feature-intro"><span className="sdt-feature-symbol"><Leaf size={26} aria-hidden="true" /></span><p className="sdt-eyebrow">Trước khi bắt đầu</p><h1>Để hành trình phù hợp với em hơn.</h1><p>18 câu hỏi ngắn · Khoảng 5 phút · Không có đúng sai, không tính điểm</p></div>
    <Card title="Em thấy mình thế nào?" sub="Chọn mức gần nhất với suy nghĩ của em.">
      <div className="sdt-survey-progress"><span>Đã trả lời {daTraLoi}/{de.cau.length} câu</span><div role="progressbar" aria-label="Tiến độ khảo sát" aria-valuenow={daTraLoi} aria-valuemin={0} aria-valuemax={de.cau.length}><i style={{ width: `${de.cau.length ? daTraLoi / de.cau.length * 100 : 0}%` }} /></div></div>
      <KhoiLuuY className="mb-4">Câu trả lời giúp hệ thống chọn lúc nào nên mở gợi ý cho em. Hệ thống không dùng nó để xếp loại em. Em chọn từ {de.thang_diem.min} ({de.thang_diem.nhan_min.toLowerCase()}) đến {de.thang_diem.max} ({de.thang_diem.nhan_max.toLowerCase()}).</KhoiLuuY>
      <ol className="sdt-survey-questions">
        {de.cau.map((c, i) => (
          <li key={c.id}>
            <fieldset><legend className="mb-2 text-[15px] font-medium leading-snug text-ink sm:mb-1.5 sm:text-[13.5px]">{i + 1}. {c.nd}</legend>
              {/* Điện thoại: 7 ô chia đều một hàng (≥ 44px cao), không rớt dòng. */}
              <div className="grid gap-1.5 sm:flex sm:flex-wrap" style={{ gridTemplateColumns: `repeat(${bac.length}, minmax(0, 1fr))` }} role="radiogroup">
                {bac.map((b) => (
                  <label key={b} className={`grid h-11 cursor-pointer place-items-center rounded-lg text-[15px] font-semibold ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 sm:h-11 sm:w-11 sm:text-sm ${tl[c.id] === b ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink ring-slate-300 hover:bg-brand-50'}`}>
                    <input type="radio" name={c.id} value={b} checked={tl[c.id] === b} onChange={() => setTl((x) => ({ ...x, [c.id]: b }))} className="sr-only" />{b}
                  </label>))}
              </div>
              <div className="mt-1 flex justify-between gap-4 text-[11px] leading-tight text-ink-mute sm:hidden"><span>{de.thang_diem.min}: {ngan(de.thang_diem.nhan_min)}</span><span className="text-right">{de.thang_diem.max}: {ngan(de.thang_diem.nhan_max)}</span></div>
            </fieldset>
          </li>))}
      </ol>
      {loi && <p role="alert" className="mt-3 text-sm text-rose-700">{loi}</p>}
      {/* Thanh gửi dính đáy màn hình (trên thanh tab) để em luôn thấy còn bao nhiêu câu. */}
      <div className="sticky z-20 -mx-2 mt-5 flex items-center gap-3 rounded-2xl bg-white/95 p-2 shadow-lg ring-1 ring-line backdrop-blur sm:static sm:mx-0 sm:justify-end sm:bg-transparent sm:p-0 sm:shadow-none sm:ring-0" style={{ bottom: 'calc(var(--chan-duoi, 0px) + 0.5rem)' }}>
        <span className="pl-2 text-[13px] font-semibold tabular-nums text-ink-soft sm:pl-0">{daTraLoi}/{de.cau.length} câu</span>
        <Nut bien="chinh" className="flex-1 sm:flex-none" disabled={!du || dang} onClick={gui}>{dang ? 'Đang gửi…' : du ? 'Xong, bắt đầu nhiệm vụ' : 'Trả lời đủ để tiếp tục'}</Nut>
      </div>
    </Card></div>
  )
}
