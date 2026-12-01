import { Chip } from '../ui/Ui'
import { TEN_BOI_CANH, TEN_TRANG_THAI, type BoiCanh, type TrangThaiChiBao } from './hoSo'

export function ChipTrangThaiChiBao({ t }: { t: TrangThaiChiBao }) {
  const c = TEN_TRANG_THAI[t]
  return <span title={c.mo_ta}><Chip tone={c.tone} dot>{c.nhan}</Chip></span>
}
export const NhanBoiCanh = ({ b }: { b: BoiCanh | null }) => (b ? <span className="text-[12px] text-ink-soft">{TEN_BOI_CANH[b]}</span> : null)

/** Một dòng thể hiện mức đã chấm; mức luôn có chữ, không chỉ màu. */
export const TenMuc = ({ muc }: { muc: 1 | 2 | 3 | 4 | null }) => (muc ? <b>Mức {muc}</b> : <span className="text-ink-soft">chưa có mức</span>)
