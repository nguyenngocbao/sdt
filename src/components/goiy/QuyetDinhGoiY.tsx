import { useState } from 'react'
import { Check, PenLine, X, Clock } from 'lucide-react'
import { Nut } from '../ui/Ui'
import { luuQuyetDinh, taoMaGui, TEN_LUA_CHON, LY_DO_NHANH, type LuaChon, type QuyetDinhHs } from './api'

const LUA: { id: LuaChon; Icon: typeof Check; mau: string }[] = [
  { id: 'DUNG', Icon: Check, mau: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  { id: 'DIEU_CHINH', Icon: PenLine, mau: 'bg-sky-50 text-sky-800 ring-sky-200' },
  { id: 'KHONG_DUNG', Icon: X, mau: 'bg-rose-50 text-rose-800 ring-rose-200' },
  { id: 'CHUA', Icon: Clock, mau: 'bg-slate-50 text-slate-700 ring-slate-300' },
]
const CAN_CHU: LuaChon[] = ['DIEU_CHINH', 'KHONG_DUNG']
const HOI: Record<LuaChon, string> = {
  DUNG: 'Em dùng ý nào của gợi ý, và vì sao? (có thể bỏ trống nếu chọn lí do nhanh)',
  DIEU_CHINH: 'Em điều chỉnh gợi ý như thế nào và vì sao?',
  KHONG_DUNG: 'Vì sao gợi ý này chưa phù hợp với em?',
  CHUA: '',
}

/** Em quyết định với từng gợi ý. Không tự chèn chữ của gợi ý vào bài; em tự viết bài của mình ở phiếu. */
export function QuyetDinhGoiY({ goiYId, hienHanh, onDoi }: { goiYId: string; hienHanh: QuyetDinhHs | null | undefined; onDoi: () => void }) {
  const [chon, setChon] = useState<LuaChon | null>(null)
  const [lyDoNhanh, setLyDoNhanh] = useState('')
  const [lyDo, setLyDo] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [loi, setLoi] = useState('')
  // ma_gui sinh một lần cho mỗi lần mở form; gửi lại khi mất mạng dùng lại mã cũ nên không tạo dòng trùng.
  const [maGui, setMaGui] = useState(taoMaGui)

  const luu = async () => {
    if (!chon) return
    setDangGui(true); setLoi('')
    try {
      await luuQuyetDinh(goiYId, { lua_chon: chon, ly_do_nhanh: lyDoNhanh || undefined, ly_do: lyDo.trim() || undefined, ma_gui: maGui })
      setChon(null); setLyDo(''); setLyDoNhanh(''); setMaGui(taoMaGui()); onDoi()
    } catch (e) { setLoi((e as Error).message) } finally { setDangGui(false) }
  }

  if (hienHanh && chon === null) {
    return (
      <section aria-label="Quyết định của em về gợi ý" className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-slate-200">
        <p className="text-[13.5px]"><b>Em đã chọn: {TEN_LUA_CHON[hienHanh.lua_chon]}.</b>
          {hienHanh.ly_do_nhanh && <span className="text-ink-soft"> {LY_DO_NHANH[hienHanh.ly_do_nhanh]}.</span>}</p>
        {hienHanh.ly_do && <p className="mt-0.5 whitespace-pre-wrap text-[13.5px] text-ink-soft">“{hienHanh.ly_do}”</p>}
        <button type="button" onClick={() => setChon(hienHanh.lua_chon)} className="mt-1 text-[13px] font-semibold text-brand-700 underline">Đổi lựa chọn</button>
      </section>
    )
  }

  return (
    <section aria-label="Em quyết định với gợi ý này" className="space-y-2.5 rounded-xl bg-white px-3 py-3 ring-1 ring-slate-200">
      <p className="text-[13.5px] font-bold text-ink">Em quyết định thế nào với gợi ý này?</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Lựa chọn của em">
        {LUA.map(({ id, Icon, mau }) => (
          <button key={id} type="button" role="radio" aria-checked={chon === id} onClick={() => setChon(id)}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 text-[13px] font-bold ring-1 transition ${mau} ${chon === id ? 'ring-2 ring-offset-1' : 'opacity-80 hover:opacity-100'}`}>
            <Icon size={16} aria-hidden />{TEN_LUA_CHON[id]}
          </button>
        ))}
      </div>
      {chon && chon !== 'CHUA' && (
        <div className="space-y-2">
          <label className="block text-[12.5px] font-semibold text-ink-soft">Lí do chọn nhanh
            <select value={lyDoNhanh} onChange={(e) => setLyDoNhanh(e.target.value)} className="field mt-1 w-full">
              <option value="">— chọn một lí do —</option>
              {Object.entries(LY_DO_NHANH).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="block text-[12.5px] font-semibold text-ink-soft">{HOI[chon]}{CAN_CHU.includes(chon) && <span className="text-rose-700"> (bắt buộc)</span>}
            <textarea value={lyDo} onChange={(e) => setLyDo(e.target.value)} rows={3} maxLength={1000} className="field mt-1 w-full" />
          </label>
        </div>
      )}
      {loi && <p role="alert" className="text-[13px] text-rose-700">{loi}</p>}
      <div className="flex gap-2">
        <Nut bien="chinh" disabled={!chon || dangGui || (CAN_CHU.includes(chon) && !lyDo.trim())} onClick={luu} className="min-h-11">Lưu lựa chọn</Nut>
        {hienHanh && <Nut bien="nhat" onClick={() => setChon(null)} className="min-h-11">Giữ như cũ</Nut>}
      </div>
    </section>
  )
}
