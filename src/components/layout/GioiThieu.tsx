import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Nut } from '../ui/Ui'
import { buocCuaVaiTro, GIOI_THIEU_Y_COT } from '../../data/huongDan'
import { TEN_DE_TAI, CHU_DE_TRIEN_KHAI } from '../../lib/dedai'
import type { VaiTro } from '../../types'

const khoa = (id: string) => `sdt.da_xem_gioi_thieu.${id}`
const daXem = (id: string) => { try { return localStorage.getItem(khoa(id)) === '1' } catch { return false } }
const danhDau = (id: string) => { try { localStorage.setItem(khoa(id), '1') } catch { /* trình duyệt chặn lưu: chỉ mất việc nhớ, không hỏng gì */ } }

/** Hộp giới thiệu 5 bước: tự mở lần đầu của mỗi tài khoản trên trình duyệt này; mở lại bằng nút "Hướng dẫn" ở thanh trên. */
export function GioiThieu({ userId, vaiTro, moLai, onDong }: { userId: string; vaiTro: VaiTro; moLai: boolean; onDong: () => void }) {
  const [tuMo, setTuMo] = useState(() => !daXem(userId))
  const [buoc, setBuoc] = useState(0)
  const ds = buocCuaVaiTro(vaiTro)
  const mo = moLai || tuMo
  useEffect(() => { if (mo) setBuoc(0) }, [mo])
  if (!mo) return null
  const dong = () => { danhDau(userId); setTuMo(false); onDong() }
  const b = ds[buoc]
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="gt-tieu-de" className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4">
      <div className="sdt-onboarding max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div><h2 id="gt-tieu-de" className="text-lg font-extrabold">Chào mừng em tới bài {CHU_DE_TRIEN_KHAI.toLowerCase()}</h2><p className="mt-1 text-[12px] text-ink-soft">{TEN_DE_TAI}</p></div>
          <button type="button" onClick={dong} aria-label="Đóng hướng dẫn" className="-mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-slate-100"><X size={18} /></button>
        </div>
        {buoc === 0 && <div className="mt-3 space-y-2 rounded-xl bg-brand-50 p-3 text-[13px]"><p>{GIOI_THIEU_Y_COT.thich_ung}</p><p>{GIOI_THIEU_Y_COT.ca_nhan_hoa}</p></div>}
        <p className="mt-4 text-[12px] font-semibold text-ink-soft">Bước {b.so}/{ds.length}</p>
        <h3 className="text-base font-bold">{b.tieu_de}</h3>
        <p className="mt-1 text-sm">{b.noi_dung}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
          <Nut onClick={() => setBuoc((x) => Math.max(0, x - 1))} disabled={buoc === 0}>Quay lại</Nut>
          {buoc < ds.length - 1 ? <Nut bien="chinh" onClick={() => setBuoc((x) => x + 1)}>Tiếp</Nut> : <Nut bien="chinh" onClick={dong}>Bắt đầu</Nut>}
        </div>
      </div>
    </div>
  )
}
