import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Leaf, ChevronDown, HelpCircle, Inbox, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Route, School, Settings2, Sun, Users, X, type LucideIcon,
} from 'lucide-react'
import { useApp, type ManHinh } from '../../lib/store'
import { layViecCanLam, SU_KIEN_VIEC_DOI, type ViecCanLam } from '../../data/nv'
import { TEN_VAI_TRO } from '../../lib/cong'
import { CHU_DE_TRIEN_KHAI } from '../../lib/dedai'
import { Avatar, Toast } from '../ui/Ui'
import { useAuth } from '../../lib/auth'
import { GioiThieu } from './GioiThieu'

interface MucNav { nhan: string; icon: LucideIcon; man: ManHinh; /** Màn con không có mục riêng trên menu, sáng mục này khi đang mở. */ con?: ManHinh[]; dem?: (v: ViecCanLam) => number }

/** G19 — menu chia hai nhóm: việc trong lớp đang chọn, và phần chung (danh sách lớp, hướng dẫn). */
const NHOM_NAV: { id: 'lop' | 'chung'; muc: MucNav[] }[] = [
  { id: 'lop', muc: [
    { nhan: 'Hôm nay', icon: Sun, man: 'T' },
    { nhan: 'Lộ trình bài', icon: Route, man: 'P', con: ['N'], dem: (v) => v.chot.filter((c) => c.so_toi_luc > 0).length },
    { nhan: 'Học sinh', icon: Users, man: 'L' },
    { nhan: 'Cần xử lý', icon: Inbox, man: 'M', dem: (v) => v.cho_duyet.length + v.cho_cham.length },
    { nhan: 'Cài đặt lớp', icon: Settings2, man: 'F' },
  ] },
  { id: 'chung', muc: [
    { nhan: 'Lớp của tôi', icon: School, man: 'K' },
    { nhan: 'Hướng dẫn', icon: HelpCircle, man: 'H' },
  ] },
]

/** Số việc ở lớp đang chọn, tải lại khi đổi màn, đổi lớp, hoặc khi màn báo vừa xử lý xong một việc. */
function useViecCanLam(): ViecCanLam | null {
  const { s } = useApp()
  const { lop_dang_chon } = useAuth()
  const [v, setV] = useState<ViecCanLam | null>(null)
  const [lan, setLan] = useState(0)
  useEffect(() => { const f = () => setLan((x) => x + 1); window.addEventListener(SU_KIEN_VIEC_DOI, f); return () => window.removeEventListener(SU_KIEN_VIEC_DOI, f) }, [])
  useEffect(() => {
    let huy = false
    if (!lop_dang_chon) { setV(null); return }
    layViecCanLam().then((x) => { if (!huy) setV(x) }).catch(() => { if (!huy) setV(null) })
    return () => { huy = true }
  }, [lop_dang_chon, s.man_hinh, s.lan, lan])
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

/* ── Thanh bên ──────────────────────────────────────────────────────────────── */
function ThanhBen({ thuGon, doiThuGon, dongNgacNhien, viec }: { thuGon: boolean; doiThuGon: () => void; dongNgacNhien?: () => void; viec: ViecCanLam | null }) {
  const { s, d, ds_man } = useApp()
  const { user, lop_dang_chon } = useAuth()
  const tenLop = user?.cac_lop?.find((l) => l.id === lop_dang_chon)?.ten
  const hoatDong = (m: MucNav) => m.man === s.man_hinh || !!m.con?.includes(s.man_hinh)

  return (
    <div className="sdt-sidebar flex h-full flex-col">
      <div className={`sdt-sidebar-brand ${thuGon ? 'is-collapsed' : ''}`}>
        <Leaf size={32} aria-hidden="true" />{!thuGon && <div><div className="sdt-sidebar-wordmark">SDT<span>2.0</span></div><p>Không gian giảng dạy</p></div>}
      </div>

      <nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-3" aria-label="Điều hướng chính">
        {NHOM_NAV.map((nhom) => {
          const ds = nhom.muc.filter((m) => ds_man.includes(m.man))
          if (!ds.length || (nhom.id === 'lop' && !lop_dang_chon)) return null
          return (
            <div key={nhom.id} className="sdt-nav-group">
              {!thuGon && <p className="sdt-nav-group-label">{nhom.id === 'lop' ? (tenLop ?? 'Lớp đang chọn') : 'Chung'}</p>}
              {thuGon && nhom.id === 'chung' && <hr className="mx-2 my-2 border-line" />}
              <div className="space-y-0.5">
                {ds.map((m) => {
                  const Icon = m.icon
                  const act = hoatDong(m)
                  const dem = viec && m.dem ? m.dem(viec) : 0
                  return (
                    <button key={m.man}
                      title={dem ? `${m.nhan} (${dem})` : m.nhan}
                      aria-current={act ? 'page' : undefined}
                      onClick={() => { d({ kieu: 'DOI_MAN_HINH', man_hinh: m.man }); dongNgacNhien?.() }}
                      className={`sdt-nav-button relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition
                        ${thuGon ? 'justify-center px-0' : ''}
                        ${act ? 'sdt-nav-selected' : 'sdt-nav-idle'}`}>
                      <Icon size={18} strokeWidth={act ? 2.2 : 1.8} className="shrink-0" />
                      {!thuGon && <span className="flex-1 truncate">{m.nhan}</span>}
                      {dem > 0 && (thuGon
                        ? <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-amber-500" aria-label={`${dem} việc`} />
                        : <span className={`sdt-nav-badge ${act ? 'is-active' : ''}`} aria-label={`${dem} việc`}>{dem}</span>)}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </nav>

      <div className="px-3 pb-4">
        <button onClick={doiThuGon} className={`hidden w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-ink-soft hover:bg-brand-50 lg:flex ${thuGon ? 'justify-center px-0' : ''}`}>
          {thuGon ? <PanelLeftOpen size={17} /> : <><PanelLeftClose size={17} /> Thu gọn</>}
        </button>
      </div>
    </div>
  )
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

/* ── Đầu trang ──────────────────────────────────────────────────────────────── */
function DauTrang({ moThanhBen, moHuongDan }: { moThanhBen: () => void; moHuongDan: () => void }) {
  const { user, lop_dang_chon, doi_lop } = useAuth()
  const [moDemo, setMoDemo] = useState(false)
  const refDemo = useRef<HTMLDivElement>(null)
  useDong(refDemo, moDemo, () => setMoDemo(false))

  const laHS = user?.vai_tro === 'HOC_SINH'
  const ten = user?.ho_ten ?? ''
  const phu = laHS ? `Học sinh – Lớp ${user?.lop_id ?? ''}` : (user ? TEN_VAI_TRO[user.vai_tro] : '')

  return (
    <header className="sdt-teacher-header sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="flex items-center gap-3 px-4 py-2.5 lg:px-6">
        <button onClick={moThanhBen} className="rounded-lg p-2 text-ink-soft hover:bg-slate-100 lg:hidden" aria-label="Mở menu"><Menu size={20} /></button>

        <div className="min-w-0 flex-1"><p className="sdt-eyebrow hidden sm:block">{user?.vai_tro === 'QUAN_TRI' ? 'Không gian quản trị' : 'Không gian giáo viên'}</p><div className="truncate text-[15px] font-bold text-ink sm:text-[17px]">{CHU_DE_TRIEN_KHAI}</div></div>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
          {!laHS && (user?.cac_lop?.length ?? 0) > 0 && (
            <label className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-soft">
              <span className="hidden sm:inline">Lớp</span>
              <select value={lop_dang_chon} onChange={(e) => doi_lop(e.target.value)} aria-label="Lớp đang làm việc"
                className="max-w-[160px] rounded-lg border border-line bg-white px-2 py-1.5 text-[13px] font-semibold text-ink outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100">
                {user!.cac_lop!.map((l) => <option key={l.id} value={l.id}>{l.ten}</option>)}
              </select>
            </label>
          )}
          <button type="button" onClick={moHuongDan} aria-label="Hướng dẫn" className="flex min-h-11 items-center gap-1 rounded-full px-2 py-2 text-[12.5px] font-semibold text-ink-soft hover:bg-brand-50"><HelpCircle size={18} aria-hidden /><span className="hidden xl:inline">Hướng dẫn</span></button>

          <div ref={refDemo} className="relative">
            <button onClick={() => setMoDemo((v) => !v)} aria-label={`Tài khoản: ${ten}`} className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 hover:bg-slate-100" aria-haspopup="dialog" aria-expanded={moDemo}>
              <Avatar ten={ten} size={38} tone={laHS ? 'brand' : 'navy'} />
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-[13.5px] font-bold text-ink">{ten}</span>
                <span className="block text-[11.5px] text-brand-700">{phu}</span>
              </span>
              <ChevronDown size={16} className="text-ink-mute" />
            </button>
            {moDemo && <div className="absolute right-0 top-full z-50 mt-2"><BangTaiKhoan dong={() => setMoDemo(false)} /></div>}
          </div>
        </div>
      </div>
    </header>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const [thuGon, setThuGon] = useState(false)
  const [moNgacNhien, setMoNgacNhien] = useState(false)
  const [moHuongDan, setMoHuongDan] = useState(false)
  const { user } = useAuth()
  const viec = useViecCanLam()
  return (
    <div className="sdt-app sdt-teacher-shell flex min-h-full">
      <aside className={`sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 lg:block ${thuGon ? 'w-[72px]' : 'w-[232px]'}`}>
        <ThanhBen thuGon={thuGon} doiThuGon={() => setThuGon((v) => !v)} viec={viec} />
      </aside>

      {moNgacNhien && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal aria-label="Menu điều hướng">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMoNgacNhien(false)} />
          <div className="absolute inset-y-0 left-0 w-[260px] shadow-2xl"><ThanhBen thuGon={false} doiThuGon={() => {}} dongNgacNhien={() => setMoNgacNhien(false)} viec={viec} /></div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <DauTrang moThanhBen={() => setMoNgacNhien(true)} moHuongDan={() => setMoHuongDan(true)} />
        <main className="sdt-teacher-main mx-auto max-w-[1600px] px-4 pb-12 pt-6 md:px-7 md:pt-8 xl:px-10">{children}</main>
      </div>
      <Toast />
      {user && <GioiThieu userId={user.id} vaiTro={user.vai_tro} moLai={moHuongDan} onDong={() => setMoHuongDan(false)} />}
    </div>
  )
}
