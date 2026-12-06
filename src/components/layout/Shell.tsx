import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, HelpCircle, LayoutDashboard, Leaf, LogOut, Menu, Settings2, Users, X, type LucideIcon } from 'lucide-react'
import { MAN_TRONG_LOP, useApp, type ManHinh } from '../../lib/store'
import { layViecCanLam, SU_KIEN_VIEC_DOI, type ViecCanLam } from '../../data/nv'
import { TEN_VAI_TRO } from '../../lib/cong'
import { Avatar, Toast } from '../ui/Ui'
import { useAuth } from '../../lib/auth'
import { GioiThieu } from './GioiThieu'

/** G20 — khung cổng giáo viên theo bản thiết kế đã duyệt (Màn 1, 2, 8; CSS ở src/styles/giao-vien.css).
 *  Ngoài lớp: thanh trên có Trang chủ, Hướng dẫn, không thanh bên. Trong lớp: thanh trên "← Tất cả lớp · tên lớp ▾",
 *  thanh bên 208px với 4 mục; dưới 1024px thanh bên thành menu ☰. */
interface MucNav { nhan: string; icon: LucideIcon; man: ManHinh; dem?: (v: ViecCanLam) => number }
const NAV_LOP: MucNav[] = [
  { nhan: 'Tổng quan', icon: LayoutDashboard, man: 'O' },
  // Cùng cách đếm với "n việc" trên thẻ lớp ở Trang chủ: mỗi bài chờ duyệt, mỗi kết quả phần tới lúc, việc chấm gom một.
  { nhan: 'Bài học', icon: BookOpen, man: 'P', dem: (v) => v.cho_duyet.length + v.chot.filter((c) => c.so_toi_luc > 0).length + (v.cho_cham.length ? 1 : 0) },
  { nhan: 'Học sinh', icon: Users, man: 'L' },
  { nhan: 'Cài đặt lớp', icon: Settings2, man: 'F' },
]

export const dangTrongLop = (man: ManHinh) => MAN_TRONG_LOP.includes(man)

/** Số việc ở lớp đang chọn (chỉ khi đang trong lớp); tải lại khi đổi màn, đổi lớp, hoặc khi màn báo vừa xử lý xong một việc. */
function useViecCanLam(trongLop: boolean): ViecCanLam | null {
  const { s } = useApp()
  const { lop_dang_chon } = useAuth()
  const [v, setV] = useState<ViecCanLam | null>(null)
  const [lan, setLan] = useState(0)
  useEffect(() => { const f = () => setLan((x) => x + 1); window.addEventListener(SU_KIEN_VIEC_DOI, f); return () => window.removeEventListener(SU_KIEN_VIEC_DOI, f) }, [])
  useEffect(() => {
    let huy = false
    if (!lop_dang_chon || !trongLop) { setV(null); return }
    layViecCanLam().then((x) => { if (!huy) setV(x) }).catch(() => { if (!huy) setV(null) })
    return () => { huy = true }
  }, [lop_dang_chon, trongLop, s.man_hinh, s.lan, lan])
  return v
}

function useDong(ref: React.RefObject<HTMLElement | null>, mo: boolean, dong: () => void) {
  useEffect(() => {
    if (!mo) return
    const f = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) dong() }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') dong() }
    document.addEventListener('mousedown', f); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', k) }
  }, [ref, mo, dong])
}

/* ── Menu của lớp (thanh bên 208px; trong menu ☰ trên điện thoại) ───────────── */
function MenuLop({ viec, sauKhiChon, coNutVe }: { viec: ViecCanLam | null; sauKhiChon?: () => void; coNutVe?: boolean }) {
  const { s, d, ds_man } = useApp()
  const di = (man: ManHinh) => { d({ kieu: 'DOI_MAN_HINH', man_hinh: man }); sauKhiChon?.() }
  return (
    <nav className="flex flex-col gap-1" aria-label="Menu của lớp">
      {coNutVe && <button type="button" className="gv-mi mb-2" onClick={() => di('T')}><ArrowLeft size={18} />Tất cả lớp</button>}
      {NAV_LOP.filter((m) => ds_man.includes(m.man)).map((m) => {
        const Icon = m.icon
        const dem = viec && m.dem ? m.dem(viec) : 0
        return (
          <button key={m.man} type="button" className="gv-mi" aria-current={m.man === s.man_hinh ? 'page' : undefined} onClick={() => di(m.man)}>
            <Icon size={18} className="shrink-0" />{m.nhan}{dem > 0 && <span className="gv-badge" aria-label={`${dem} việc`}>{dem}</span>}
          </button>)
      })}
    </nav>)
}

/* ── Hồ sơ phiên làm việc ─────────────────────────────────────────────────── */
/** Thông tin tài khoản, chế độ nghiên cứu, đăng xuất — dùng chung cho khung giáo viên và học sinh. */
export function BangTaiKhoan({ dong }: { dong: () => void }) {
  const { s, d, goc } = useApp()
  const { user, dang_xuat } = useAuth()
  if (!user) return null
  const duongDan = goc || '/'
  return (
    <div className="w-[min(320px,calc(100vw-24px))] rounded-2xl border border-line bg-white p-4 shadow-2xl">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">Tài khoản đăng nhập</h3>
        <button onClick={dong} aria-label="Đóng" className="rounded p-1 text-ink-mute hover:bg-slate-100"><X size={15} /></button>
      </div>
      <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">{user.ho_ten} · {TEN_VAI_TRO[user.vai_tro]} · {user.email}</p>

      <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 rounded-xl bg-slate-50 p-3">
        <input type="checkbox" checked={s.che_do_nghien_cuu} onChange={(e) => d({ kieu: 'BAT_CHE_DO_NGHIEN_CUU', bat: e.target.checked })} className="mt-0.5 h-4 w-4 accent-[#1f7a4d]" />
        <span className="text-[12.5px] leading-snug text-ink"><strong>Chế độ nghiên cứu</strong><br />
          <span className="text-ink-soft">Hiện mã chỉ báo, mã minh chứng, mã màn hình và phiên bản cấu hình — dùng khi bảo vệ trước hội đồng.</span></span>
      </label>

      <button onClick={() => { void dang_xuat().finally(() => { window.location.assign(duongDan) }) }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50">
        <LogOut size={14} /> Đăng xuất
      </button>
    </div>
  )
}

/* ── Tài khoản ở góc phải ─────────────────────────────────────────────────── */
function TaiKhoan({ goiYTen }: { goiYTen: boolean }) {
  const { user } = useAuth()
  const [mo, setMo] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDong(ref, mo, () => setMo(false))
  const ten = user?.ho_ten ?? ''
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setMo((v) => !v)} aria-label={`Tài khoản: ${ten}`} aria-haspopup="dialog" aria-expanded={mo} className="gv-acc flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 hover:bg-[var(--hs-tint)]">
        <Avatar ten={ten} size={40} tone="navy" />
        {goiYTen && <span className="hidden text-left leading-tight md:block"><span className="block text-[14px] font-bold text-ink">{ten}</span><span className="block text-[12.5px] text-brand-700">{user ? TEN_VAI_TRO[user.vai_tro] : ''}</span></span>}
        <ChevronDown size={16} className="text-ink-mute" />
      </button>
      {mo && <div className="absolute right-0 top-full z-50 mt-2"><BangTaiKhoan dong={() => setMo(false)} /></div>}
    </div>)
}

/* ── Tên lớp ▾: bấm mở danh sách lớp để đổi ─────────────────────────────────── */
function TenLop() {
  const { user, lop_dang_chon, doi_lop } = useAuth()
  const [mo, setMo] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDong(ref, mo, () => setMo(false))
  const lop = user?.cac_lop?.find((l) => l.id === lop_dang_chon)
  return (
    <div ref={ref} className="relative min-w-0">
      <button type="button" className="gv-cls" aria-haspopup="listbox" aria-expanded={mo} onClick={() => setMo((v) => !v)}><span className="truncate">{lop?.ten ?? 'Lớp'}</span><ChevronDown size={18} /></button>
      {mo && (
        <div className="gv-menu-pop" role="listbox" aria-label="Đổi lớp">
          {user?.cac_lop?.map((l) => (
            <button key={l.id} type="button" role="option" aria-selected={l.id === lop_dang_chon} aria-current={l.id === lop_dang_chon ? 'true' : undefined} onClick={() => { doi_lop(l.id); setMo(false) }}>
              <span>{l.ten}</span><span className="text-[13px] font-medium text-ink-mute">{l.so_hoc_sinh} em</span>
            </button>))}
        </div>)}
    </div>)
}

export function Shell({ children }: { children: ReactNode }) {
  const { s, d } = useApp()
  const { user, lop_dang_chon } = useAuth()
  const [moMenu, setMoMenu] = useState(false)
  const [moHuongDan, setMoHuongDan] = useState(false)
  const trongLop = dangTrongLop(s.man_hinh)
  const viec = useViecCanLam(trongLop)
  const lop = user?.cac_lop?.find((l) => l.id === lop_dang_chon)
  const di = (man: ManHinh) => d({ kieu: 'DOI_MAN_HINH', man_hinh: man })

  return (
    <div className="sdt-app gv-app min-h-full">
      <header className="gv-top">
        {trongLop ? <>
          <button type="button" onClick={() => setMoMenu(true)} className="grid h-11 w-11 place-items-center rounded-lg text-ink-soft hover:bg-slate-100 lg:hidden" aria-label="Mở menu của lớp"><Menu size={22} /></button>
          <button type="button" className="gv-back hidden lg:flex" onClick={() => di('T')}><ArrowLeft size={16} />Tất cả lớp</button>
          <span className="gv-vsep hidden lg:block" />
          <TenLop />
          {lop && <span className="gv-meta hidden md:inline">{lop.so_hoc_sinh} em · {lop.che_do === 'DOI_CHUNG' ? 'Đối chứng' : 'Thực nghiệm'}</span>}
        </> : <>
          <span className="gv-logo"><span className="gv-logo-icon"><Leaf size={18} /></span><span className="hidden sm:inline">SDT 2.0</span></span>
          <nav className="gv-tnav" aria-label="Điều hướng chính">
            <button type="button" aria-current={s.man_hinh === 'T' ? 'page' : undefined} onClick={() => di('T')}>Trang chủ</button>
            <button type="button" aria-current={s.man_hinh === 'H' ? 'page' : undefined} onClick={() => di('H')}>Hướng dẫn</button>
          </nav>
        </>}
        <div className="gv-acct">
          {trongLop && <button type="button" className="gv-help" onClick={() => setMoHuongDan(true)}><HelpCircle size={18} /><span className="hidden xl:inline">Hướng dẫn</span></button>}
          <TaiKhoan goiYTen />
        </div>
      </header>

      {trongLop ? (
        <div className="flex min-h-[calc(100vh-68px)]">
          <aside className="gv-side sticky top-[68px] hidden h-[calc(100vh-68px)] lg:flex"><MenuLop viec={viec} /></aside>
          <main className="gv-main">{children}</main>
        </div>
      ) : (
        <main className="gv-main">{children}</main>
      )}

      {moMenu && trongLop && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal aria-label="Menu của lớp">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMoMenu(false)} />
          <div className="gv-side absolute inset-y-0 left-0 w-[260px] shadow-2xl">
            <button type="button" onClick={() => setMoMenu(false)} aria-label="Đóng menu" className="mb-2 grid h-11 w-11 place-items-center self-end rounded-lg text-ink-soft hover:bg-slate-100"><X size={20} /></button>
            <MenuLop viec={viec} sauKhiChon={() => setMoMenu(false)} coNutVe />
          </div>
        </div>)}
      <Toast />
      {user && <GioiThieu userId={user.id} vaiTro={user.vai_tro} moLai={moHuongDan} onDong={() => setMoHuongDan(false)} />}
    </div>
  )
}
