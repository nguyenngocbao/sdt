import type { BaoCaoEm } from './hoSo'

/** Thanh phân đoạn theo PHIẾU, luôn kèm chữ số. Mỗi loại phiếu một ô: xanh = tự làm, xanh ngọc = có hỗ trợ, xám = chưa nộp. */
export function BaoCaoTuLam({ b }: { b: BaoCaoEm }) {
  const chuaNop = b.tong - b.da_nop
  return (
    <div>
      <p className="text-sm font-semibold">
        {b.tu_lam}/{b.tong} phiếu tự làm · {b.co_ho_tro}/{b.tong} phiếu có hỗ trợ{chuaNop > 0 ? ` · ${chuaNop}/${b.tong} chưa nộp` : ''}
      </p>
      <ol className="mt-2 flex gap-1" aria-label="Từng phiếu">
        {b.phieu.map((p) => {
          const nhan = !p.da_nop ? 'chưa nộp' : p.boi_canh === 'DOC_LAP' ? 'tự làm' : 'có hỗ trợ'
          const mau = !p.da_nop ? 'bg-slate-100 text-slate-500 ring-slate-300 border-dashed' : p.boi_canh === 'DOC_LAP' ? 'bg-emerald-100 text-emerald-900 ring-emerald-300' : 'bg-brand-100 text-brand-900 ring-brand-300'
          return <li key={p.loai} title={`${p.loai}: ${nhan}`} className={`flex-1 rounded-md px-1 py-1.5 text-center text-[11px] font-bold ring-1 ${mau}`}>{p.loai}<span className="block text-[10px] font-medium">{nhan}</span></li>
        })}
      </ol>
      {b.co_ho_tro > 0 && (
        <p className="mt-2 text-[12px] text-ink-soft">
          Phiếu có hỗ trợ theo nguồn: hệ thống (luật) {b.theo_nguon.luat} · AI {b.theo_nguon.ai} · thầy cô sửa {b.theo_nguon.gv}. Một phiếu có thể nhận từ nhiều nguồn nên các số này không cộng lại thành tổng.
        </p>
      )}
    </div>
  )
}
