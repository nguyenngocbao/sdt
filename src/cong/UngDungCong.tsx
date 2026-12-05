import { StrictMode, Suspense, lazy, useEffect, type ComponentType, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/be-vietnam-pro/800.css'
import '../index.css'
import { LogOut } from 'lucide-react'
import { AppProvider, useApp, type ManHinh } from '../lib/store'
import { AuthProvider, useAuth, type NguoiDungDangNhap } from '../lib/auth'
import { DUONG_DAN_CONG, TEN_VAI_TRO, urlCong } from '../lib/cong'
import { Shell } from '../components/layout/Shell'
import { DangNhap } from '../screens/DangNhap'
import type { VaiTro } from '../types'

/** Nạp riêng từng màn: mỗi cổng chỉ kéo về phần mã của các màn nó dùng. */
export const taiMan = <K extends string>(nap: () => Promise<Record<K, ComponentType>>, ten: K) =>
  lazy(async () => ({ default: (await nap())[ten] }))

export interface CauHinhCong {
  /** Tên cổng hiện trên thông báo khi đăng nhập nhầm cổng, ví dụ "học sinh". */
  ten: string
  /** Vai trò được dùng cổng này; vai trò đầu là vai trò mặc định của form đăng nhập. */
  vai_tro: readonly VaiTro[]
  /** Màn theo thứ tự menu cho từng vai trò; màn đầu là màn mặc định. */
  ds_man: Partial<Record<VaiTro, readonly ManHinh[]>>
  man: Partial<Record<ManHinh, ComponentType>>
  /** Khung giao diện (thanh điều hướng, đầu trang). Mặc định là khung giáo viên có thanh bên. */
  khung?: ComponentType<{ children: ReactNode }>
}

function vaiTroTuUrl(cfg: CauHinhCong): VaiTro {
  const path = window.location.pathname
  return cfg.vai_tro.find((v) => DUONG_DAN_CONG[v] && (path === DUONG_DAN_CONG[v] || path.startsWith(`${DUONG_DAN_CONG[v]}/`))) ?? cfg.vai_tro[0]
}

function NoiDung({ cfg }: { cfg: CauHinhCong }) {
  const { s } = useApp()
  const { lop_dang_chon } = useAuth()
  const ManHienTai = cfg.man[s.man_hinh]!
  const Khung = cfg.khung ?? Shell
  useEffect(() => { window.scrollTo({ top: 0 }) }, [s.man_hinh, s.lan])
  return (
    <Khung>
      <Suspense fallback={<div className="py-24 text-center text-sm text-ink-soft" role="status">Đang tải màn hình…</div>}>
        <div key={`${s.man_hinh}:${s.lan}:${lop_dang_chon}`}><ManHienTai /></div>
      </Suspense>
    </Khung>
  )
}

/** Phiên đăng nhập hiện tại thuộc vai trò không dùng cổng này (cookie dùng chung một tên miền). */
function SaiCong({ cfg, user }: { cfg: CauHinhCong; user: NguoiDungDangNhap }) {
  const { dang_xuat } = useAuth()
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-xl">
        <h1 className="text-lg font-extrabold text-ink">Trang này dành cho {cfg.ten}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Trình duyệt đang đăng nhập bằng tài khoản <strong className="text-ink">{user.ho_ten}</strong> ({TEN_VAI_TRO[user.vai_tro].toLowerCase()}).
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <a href={urlCong(user.vai_tro)} className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-brand-700">Mở cổng {TEN_VAI_TRO[user.vai_tro].toLowerCase()}</a>
          <button onClick={() => { void dang_xuat() }} className="flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"><LogOut size={15} /> Đăng xuất</button>
        </div>
      </div>
    </main>
  )
}

function Cong({ cfg }: { cfg: CauHinhCong }) {
  const { user, dang_tai } = useAuth()
  if (dang_tai) return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm font-semibold text-ink-soft">Đang kiểm tra phiên đăng nhập…</div>
  if (!user) return <DangNhap vaiTro={vaiTroTuUrl(cfg)} />
  const dsMan = cfg.ds_man[user.vai_tro]
  if (!dsMan) return <SaiCong cfg={cfg} user={user} />
  return (
    <AppProvider key={user.id} goc={DUONG_DAN_CONG[user.vai_tro]} dsMan={dsMan}>
      <NoiDung cfg={cfg} />
    </AppProvider>
  )
}

export function chayCong(cfg: CauHinhCong) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AuthProvider>
        <Cong cfg={cfg} />
      </AuthProvider>
    </StrictMode>,
  )
}
