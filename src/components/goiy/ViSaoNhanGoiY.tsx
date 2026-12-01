import { useState } from 'react'
import { ChevronDown, CircleCheck, Compass, Database, Target } from 'lucide-react'
import { TEN_RUT_GON } from '../../data/khbd'
import { thongTinNhanh } from '../../data/nhanh'
import type { GoiYChoEm } from './api'

/** "Vì sao em nhận gợi ý này?" — căn cứ lấy từ số liệu và bài làm của chính em. */
export function ViSaoNhanGoiY({ g }: { g: GoiYChoEm }) {
  const [mo, setMo] = useState(false)
  const tt = thongTinNhanh(g.nhanh)
  if (!tt) return null
  return (
    <section className="rounded-xl bg-sky-50/70 ring-1 ring-sky-200" aria-label="Vì sao em nhận gợi ý này">
      <button type="button" onClick={() => setMo((v) => !v)} aria-expanded={mo}
        className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-[13.5px] font-bold text-sky-900">
        <Compass size={16} className="shrink-0" aria-hidden /> Vì sao em nhận gợi ý này?
        <ChevronDown size={16} className={`ml-auto shrink-0 transition ${mo ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {mo && (
        <dl className="space-y-3 border-t border-sky-200 px-3 py-3 text-[13.5px] text-ink">
          <div><dt className="flex items-center gap-1.5 font-bold"><Target size={14} aria-hidden />Hệ thống nhận ra</dt><dd className="mt-0.5 text-ink-soft"><b className="text-ink">{tt.ten}.</b> {tt.vi_sao}</dd></div>
          {!!g.can_cu?.length && (
            <div><dt className="flex items-center gap-1.5 font-bold"><Database size={14} aria-hidden />Số liệu và bài làm của em được dùng</dt>
              <dd><ul className="mt-1 list-disc space-y-0.5 pl-5 text-ink-soft">{g.can_cu.map((c, i) => <li key={i} className="break-words">{c}</li>)}</ul></dd></div>
          )}
          <div><dt className="font-bold">Năng lực liên quan</dt><dd className="mt-0.5 text-ink-soft">{tt.chi_bao.map((c) => TEN_RUT_GON[c] ?? c).join('; ')}</dd></div>
          <div><dt className="flex items-center gap-1.5 font-bold"><CircleCheck size={14} aria-hidden />Khi nào gợi ý này xong</dt><dd className="mt-0.5 text-ink-soft">{tt.xong_khi}</dd></div>
          <p className="text-[12.5px] text-ink-mute">Gợi ý này chỉ dựa trên bài làm của riêng em, không so với bạn khác. Em có quyền hỏi lại thầy cô nếu thấy chưa đúng.</p>
        </dl>
      )}
    </section>
  )
}
