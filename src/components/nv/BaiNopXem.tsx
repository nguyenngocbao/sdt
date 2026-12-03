import type { AnhNop, NvDanhMuc } from '../../data/nv'

/** Hiển thị nội dung một bài nộp theo đúng nhãn câu hỏi của nhiệm vụ. */
export function BaiNopXem({ nv, du_lieu, anh }: { nv: NvDanhMuc; du_lieu: Record<string, string | number>; anh: AnhNop[] }) {
  return (
    <dl className="space-y-2.5">
      {nv.truong.map((t) => t.loai === 'anh' ? (
        <div key={t.khoa}><dt className="text-[12px] font-semibold text-ink-soft">{t.nhan}</dt>
          <dd className="mt-1 flex flex-wrap gap-2">{anh.filter((a) => a.khoa === t.khoa).map((a, i) => <a key={i} href={a.data_url} target="_blank" rel="noreferrer"><img src={a.data_url} alt={t.nhan} className="h-24 rounded-lg border border-line object-cover" /></a>)}
            {!anh.some((a) => a.khoa === t.khoa) && <span className="text-[12.5px] text-ink-mute">Không có ảnh</span>}</dd></div>
      ) : (
        <div key={t.khoa}><dt className="text-[12px] font-semibold text-ink-soft">{t.nhan}</dt><dd className="whitespace-pre-wrap text-[13.5px] text-ink">{du_lieu[t.khoa] ?? <span className="text-ink-mute">—</span>}</dd></div>
      ))}
    </dl>
  )
}
