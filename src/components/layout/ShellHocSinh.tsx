import { useEffect, useState, type ReactNode } from 'react'
import { BookOpen, CircleHelp, Lightbulb, Radar, Leaf, ChevronDown, type LucideIcon } from 'lucide-react'
import { useApp, type ManHinh } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { CHU_DE_TRIEN_KHAI } from '../../lib/dedai'
import { Avatar, Toast } from '../ui/Ui'
import { BangTaiKhoan } from './Shell'
import { GioiThieu } from './GioiThieu'

const TAB: Partial<Record<ManHinh, { nhan: string; icon: LucideIcon }>> = {
  I: { nhan: 'Bài học', icon: BookOpen },
  J: { nhan: 'Em ở đâu', icon: Radar },
  H: { nhan: 'Hướng dẫn', icon: CircleHelp },
}

/**
 * Khung của cổng học sinh, thiết kế cho điện thoại trước:
 * - < md: thanh đầu gọn + thanh tab cố định ở đáy (vùng chạm 64px, chừa safe-area).
 * - ≥ md: tab chuyển lên thanh đầu, nội dung rộng tối đa 1152px.
 * Biến CSS --chan-duoi = chiều cao thanh tab đáy; thanh dính đáy (nộp bài, khảo sát) và toast đặt trên nó.
 */
export function ShellHocSinh({ children }: { children: ReactNode }) {
  const { s, d, ds_man } = useApp()
  const { user } = useAuth()
  const [moTaiKhoan, setMoTaiKhoan] = useState(false)
  const [moGioiThieu, setMoGioiThieu] = useState(false)
  useEffect(() => {
    if (!moTaiKhoan) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMoTaiKhoan(false) }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [moTaiKhoan])
  if (!user) return null

  const tabs = ds_man.flatMap((man) => (TAB[man] ? [{ man, ...TAB[man]! }] : []))
  const nutTab = (vi: 'dau' | 'day') => tabs.map(({ man, nhan, icon: Icon }) => {
    const act = man === s.man_hinh
    return vi === 'day' ? (
      <button key={man} onClick={() => d({ kieu: 'DOI_MAN_HINH', man_hinh: man })} aria-current={act ? 'page' : undefined}
        className={`flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-semibold transition ${act ? 'text-brand-700' : 'text-ink-soft active:text-ink'}`}>
        <span className={`flex h-8 w-14 items-center justify-center rounded-full transition ${act ? 'bg-brand-100' : ''}`}><Icon size={21} strokeWidth={act ? 2.3 : 1.8} /></span>
        {nhan}
      </button>
    ) : (
      <button key={man} onClick={() => d({ kieu: 'DOI_MAN_HINH', man_hinh: man })} aria-current={act ? 'page' : undefined}
        className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition ${act ? 'student-tab-active' : 'text-ink-soft hover:bg-brand-50 hover:text-ink'}`}>
        <Icon size={17} strokeWidth={act ? 2.3 : 1.8} />{nhan}
      </button>
    )
  })

  return (
    <div className="sdt-app student-shell min-h-full [--chan-duoi:calc(4rem+env(safe-area-inset-bottom))] md:[--chan-duoi:0px]">
      <header className="student-header sticky top-0 z-30 border-b border-line bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-3 px-4 md:gap-5 md:px-8">
          <div className="student-wordmark"><Leaf aria-hidden="true" /><span>SDT<span className="font-medium">2.0</span></span></div>
          <div className="hidden min-w-0 flex-1 leading-tight xl:block xl:flex-none">
            <div className="truncate text-[13px] font-extrabold text-ink">{CHU_DE_TRIEN_KHAI}</div>
            <div className="truncate text-[11px] text-ink-soft">Lớp {user.lop_id}</div>
          </div>
          <nav aria-label="Điều hướng chính" className="mx-auto hidden items-center gap-2 md:flex">{nutTab('dau')}</nav>
          <button type="button" onClick={() => setMoGioiThieu(true)} aria-label="Xem lại giới thiệu nhanh"
            className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-slate-100 md:ml-0"><Lightbulb size={20} /></button>
          <button type="button" onClick={() => setMoTaiKhoan(true)} aria-haspopup="dialog" aria-label={`Tài khoản: ${user.ho_ten}`}
            className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-1 hover:bg-brand-50"><Avatar ten={user.ho_ten} size={34} /><span className="hidden text-sm font-semibold lg:inline">{user.ho_ten.split(' ').slice(-2).join(' ')}</span><ChevronDown size={15} aria-hidden="true" /></button>
        </div>
      </header>

      <main className="student-main mx-auto max-w-6xl px-4 pb-[calc(var(--chan-duoi)+1.5rem)] pt-6 md:px-8 md:pb-12 md:pt-9">{children}</main>

      <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>{nutTab('day')}</div>
      </nav>

      {moTaiKhoan && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 md:items-start md:justify-end md:bg-transparent" role="dialog" aria-modal="true" aria-label="Tài khoản" onClick={() => setMoTaiKhoan(false)}>
          <div className="w-full p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:mr-4 md:mt-16 md:w-auto md:p-0" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto w-fit"><BangTaiKhoan dong={() => setMoTaiKhoan(false)} /></div>
          </div>
        </div>
      )}
      <Toast />
      <GioiThieu userId={user.id} vaiTro={user.vai_tro} moLai={moGioiThieu} onDong={() => setMoGioiThieu(false)} />
    </div>
  )
}
