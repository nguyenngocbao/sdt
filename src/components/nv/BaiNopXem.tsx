import type { AnhNop, CotBang, DuLieu, NvDanhMuc } from '../../data/nv'

export function BangXem({ cot, dong }: { cot: CotBang[]; dong: Record<string, string | number>[] }) {
  return (
    <div className="overflow-x-auto"><table className="w-full text-[12.5px]">
      <thead><tr className="border-b border-line text-left text-ink-soft">{cot.map((c) => <th key={c.khoa} className="py-1 pr-3 font-semibold">{c.nhan}</th>)}</tr></thead>
      <tbody>{dong.map((d, i) => <tr key={i} className="border-b border-line/60">{cot.map((c) => <td key={c.khoa} className="py-1 pr-3">{d[c.khoa] ?? '—'}</td>)}</tr>)}</tbody>
    </table></div>
  )
}

/** Hiển thị nội dung một bài nộp theo đúng nhãn câu hỏi của nhiệm vụ. `chi` = chỉ hiện các ô này. */
export function BaiNopXem({ nv, du_lieu, anh, chi }: { nv: NvDanhMuc; du_lieu: DuLieu; anh: AnhNop[]; chi?: string[] }) {
  const ds = nv.truong.filter((t) => (!chi || chi.includes(t.khoa)) && (du_lieu[t.khoa] !== undefined || anh.some((a) => a.khoa === t.khoa)))
  if (!ds.length) return <p className="text-[12.5px] text-ink-mute">Chưa có nội dung.</p>
  return (
    <dl className="space-y-2.5">
      {ds.map((t) => {
        const v = du_lieu[t.khoa]
        return (
          <div key={t.khoa}><dt className="text-[12px] font-semibold text-ink-soft">{t.nhan}</dt>
            {t.loai === 'anh' ? <dd className="mt-1 flex flex-wrap gap-2">{anh.filter((a) => a.khoa === t.khoa).map((a, i) => <a key={i} href={a.data_url} target="_blank" rel="noreferrer"><img src={a.data_url} alt={t.nhan} className="h-24 rounded-lg border border-line bg-white object-contain" /></a>)}</dd>
              : Array.isArray(v) ? <dd className="mt-1"><BangXem cot={t.cot ?? []} dong={v} /></dd>
              : <dd className="whitespace-pre-wrap text-[13.5px] text-ink">{t.kieu === 'thang' ? `${v}/5` : v}</dd>}
          </div>)
      })}
    </dl>
  )
}
