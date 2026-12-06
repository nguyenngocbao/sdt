import { useEffect, useState, type ReactNode } from 'react'
import { BookOpen, CircleHelp, Leaf, Trophy, type LucideIcon } from 'lucide-react'
import { useApp, type ManHinh } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { Avatar, Toast } from '../ui/Ui'
import { BangTaiKhoan } from './Shell'
import { GioiThieu } from './GioiThieu'

const TAB: Partial<Record<ManHinh, { nhan: string; icon: LucideIcon }>> = {
  I: { nhan: 'Bài học', icon: BookOpen },
  J: { nhan: 'Kết quả', icon: Trophy },
  H: { nhan: 'Hướng dẫn', icon: CircleHelp },
}

/**
 * G21 — khung cổng học sinh theo bản thiết kế đã duyệt (điện thoại trước).
 * - Thanh trên 56px (logo, tài khoản); từ 768px cao 64px và 3 tab ở giữa. Một cột nội dung rộng tối đa 760px.
 * - Thanh tab đáy 64px: Bài học, Kết quả, Hướng dẫn. Ẩn khi khảo sát (toan_man = khao_sat) và khi làm bài (lam_bai, ẩn cả thanh trên).
 * - Biến CSS --chan-duoi = chiều cao phần dính đáy; thanh nút (làm bài, khảo sát) và toast đặt trên nó.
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
  useEffect(() => { const f = () => setMoGioiThieu(true); window.addEventListener('sdt:mo-gioi-thieu', f); return () => window.removeEventListener('sdt:mo-gioi-thieu', f) }, [])
  if (!user) return null

  const tabs = ds_man.flatMap((man) => (TAB[man] ? [{ man, ...TAB[man]! }] : []))
  const di = (man: ManHinh) => d({ kieu: 'DOI_MAN_HINH', man_hinh: man })
  const laLamBai = s.toan_man === 'lam_bai'

  return (
    <div className={`sdt-app hs-app min-h-full ${s.toan_man ? 'is-toan-man' : ''} ${laLamBai ? 'is-lam-bai' : ''}`}>
      {!laLamBai && (
        <header className="hs-top">
          <div className="hs-top-in">
            <span className="hs-logo"><span className="hs-logo-icon"><Leaf size={17} aria-hidden="true" /></span>SDT 2.0</span>
            <nav aria-label="Điều hướng chính" className="hs-ttabs">
              {tabs.map(({ man, nhan }) => <button key={man} type="button" aria-current={man === s.man_hinh ? 'page' : undefined} onClick={() => di(man)}>{nhan}</button>)}
            </nav>
            <button type="button" onClick={() => setMoTaiKhoan(true)} aria-haspopup="dialog" aria-label={`Tài khoản: ${user.ho_ten}`} className="hs-acc ml-auto flex min-h-11 items-center gap-2 rounded-full px-1 md:ml-0">
              <Avatar ten={user.ho_ten} size={40} /><span className="hidden text-[14px] font-semibold lg:inline">{user.ho_ten}</span>
            </button>
          </div>
        </header>)}

      <main className="hs-main">{children}</main>

      {!s.toan_man && (
        <nav aria-label="Điều hướng chính" className="hs-tabs">
          <div className="hs-tabs-in">
            {tabs.map(({ man, nhan, icon: Icon }) => {
              const act = man === s.man_hinh
              return <button key={man} type="button" aria-current={act ? 'page' : undefined} onClick={() => di(man)}><span className="pill"><Icon size={21} strokeWidth={act ? 2.3 : 1.8} /></span>{nhan}</button>
            })}
          </div>
        </nav>)}

      {moTaiKhoan && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 md:items-start md:justify-end md:bg-transparent" role="dialog" aria-modal="true" aria-label="Tài khoản" onClick={() => setMoTaiKhoan(false)}>
          <div className="w-full p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:mr-4 md:mt-16 md:w-auto md:p-0" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto w-fit"><BangTaiKhoan dong={() => setMoTaiKhoan(false)} /></div>
          </div>
        </div>)}
      <Toast />
      <GioiThieu userId={user.id} vaiTro={user.vai_tro} moLai={moGioiThieu} onDong={() => setMoGioiThieu(false)} />
    </div>
  )
}
