import { useEffect, useState } from 'react'
import { Card, KhoiLuuY, Nut, Trong } from '../ui/Ui'
import { layKhaoSat, nopKhaoSat, type KhaoSatDe } from '../../data/nv'

/** Khảo sát đầu vào 18 câu (thang động cơ MSLQ, Pintrich và cs., 1991) (thang Likert 1–7). Làm một lần trước NV01; kết quả chỉ để chọn mức gợi ý ban đầu. */
export function KhaoSat({ xong }: { xong: () => void }) {
  const [de, setDe] = useState<KhaoSatDe | null>(null)
  const [tl, setTl] = useState<Record<string, number>>({})
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  useEffect(() => { layKhaoSat().then(setDe).catch((e: Error) => setLoi(e.message)) }, [])
  if (!de) return <Trong>{loi || 'Đang tải khảo sát…'}</Trong>
  const du = de.cau.every((c) => tl[c.id])
  const gui = async () => { setDang(true); try { await nopKhaoSat(tl); xong() } catch (e) { setLoi((e as Error).message) } finally { setDang(false) } }
  const bac = Array.from({ length: de.thang_diem.max - de.thang_diem.min + 1 }, (_, i) => i + de.thang_diem.min)
  return (
    <Card title="Trước khi bắt đầu: 18 câu hỏi ngắn về em" sub="Khoảng 5 phút · không có đúng sai · không tính điểm">
      <KhoiLuuY className="mb-4">Câu trả lời giúp hệ thống chọn lúc nào nên mở gợi ý cho em. Hệ thống không dùng nó để xếp loại em. Em chọn từ {de.thang_diem.min} ({de.thang_diem.nhan_min.toLowerCase()}) đến {de.thang_diem.max} ({de.thang_diem.nhan_max.toLowerCase()}).</KhoiLuuY>
      <ol className="space-y-4">
        {de.cau.map((c, i) => (
          <li key={c.id}>
            <fieldset><legend className="mb-1.5 text-[13.5px] font-medium text-ink">{i + 1}. {c.nd}</legend>
              <div className="flex flex-wrap gap-1.5" role="radiogroup">
                {bac.map((b) => (
                  <label key={b} className={`grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-sm font-semibold ring-1 transition ${tl[c.id] === b ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink ring-slate-300 hover:bg-brand-50'}`}>
                    <input type="radio" name={c.id} value={b} checked={tl[c.id] === b} onChange={() => setTl((x) => ({ ...x, [c.id]: b }))} className="sr-only" />{b}
                  </label>))}
              </div>
            </fieldset>
          </li>))}
      </ol>
      {loi && <p role="alert" className="mt-3 text-sm text-rose-700">{loi}</p>}
      <div className="mt-5 flex justify-end"><Nut bien="chinh" disabled={!du || dang} onClick={gui}>{dang ? 'Đang gửi…' : 'Xong, bắt đầu nhiệm vụ'}</Nut></div>
    </Card>
  )
}
