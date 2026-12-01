import { Bot, Cog, GraduationCap } from 'lucide-react'

/** Nguồn của một nội dung hiện cho học sinh. Luôn có biểu tượng và chữ, không chỉ màu. */
export type Nguon = 'HE_THONG' | 'AI' | 'THAY_CO'

const CAU_HINH: Record<Nguon, { nhan: string; mo_ta: string; Icon: typeof Bot; lop: string }> = {
  HE_THONG: { nhan: 'Hệ thống', mo_ta: 'Tính từ số liệu em đã nhập, theo luật cố định', Icon: Cog, lop: 'bg-slate-100 text-slate-700 ring-slate-300' },
  AI: { nhan: 'AI', mo_ta: 'Do mô hình AI đề xuất, thầy cô đã duyệt', Icon: Bot, lop: 'bg-violet-100 text-violet-800 ring-violet-300' },
  THAY_CO: { nhan: 'Thầy cô', mo_ta: 'Thầy cô viết hoặc sửa', Icon: GraduationCap, lop: 'bg-teal-50 text-teal-800 ring-teal-200' },
}

export function nguonCuaGoiY(g: { nguon?: 'LUAT' | 'AI'; gv_da_sua?: boolean }): Nguon {
  if (g.gv_da_sua) return 'THAY_CO'
  return g.nguon === 'AI' ? 'AI' : 'HE_THONG'
}

export function NhanNguon({ nguon, nho }: { nguon: Nguon; nho?: boolean }) {
  const c = CAU_HINH[nguon]
  return (
    <span title={c.mo_ta} aria-label={`Nguồn: ${c.nhan}. ${c.mo_ta}`}
      className={`inline-flex items-center gap-1 rounded-full font-bold ring-1 ${c.lop} ${nho ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]'}`}>
      <c.Icon size={nho ? 12 : 14} aria-hidden />{c.nhan}
    </span>
  )
}
