import { useState, type FormEvent } from 'react'
import { GraduationCap, LockKeyhole, Mail, ShieldCheck, Users } from 'lucide-react'
import type { VaiTro } from '../types'
import { LogoMark } from '../components/art/Art'
import { useAuth } from '../lib/auth'
import { TEN_DE_TAI, CHU_DE_TRIEN_KHAI, Y_COT_LOI } from '../lib/dedai'

const ROLE: Record<VaiTro, { title: string; description: string; icon: typeof GraduationCap; tone: string }> = {
  HOC_SINH: { title: 'Cổng học sinh', description: 'Nộp minh chứng, theo dõi tiến độ và nhận hỗ trợ học tập.', icon: GraduationCap, tone: 'bg-brand-600' },
  GIAO_VIEN: { title: 'Cổng giáo viên', description: 'Theo dõi lớp, đánh giá minh chứng và duyệt hỗ trợ.', icon: Users, tone: 'bg-nav-800' },
  QUAN_TRI: { title: 'Cổng quản trị', description: 'Cấu hình bài học, quản lý dữ liệu và xuất nghiên cứu.', icon: ShieldCheck, tone: 'bg-violet-700' },
}

export function DangNhap({ vaiTro }: { vaiTro: VaiTro }) {
  const { dang_nhap } = useAuth()
  const [email, setEmail] = useState('')
  const [matKhau, setMatKhau] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const meta = ROLE[vaiTro]
  const Icon = meta.icon

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoi('')
    setDangGui(true)
    try { await dang_nhap({ email, mat_khau: matKhau, vai_tro: vaiTro }) }
    catch (error) { setLoi(error instanceof Error ? error.message : 'Không thể đăng nhập.') }
    finally { setDangGui(false) }
  }

  return (
    /* Điện thoại trước: dải thương hiệu ngắn ở trên, form ngay trong màn hình đầu. Từ lg: hai cột như cũ. */
    <main className="min-h-[100dvh] bg-white lg:bg-[radial-gradient(circle_at_15%_0%,#dcf3e3_0,transparent_32%),linear-gradient(135deg,#f7fbf7_0%,#edf5ee_100%)] lg:px-6 lg:py-8">
      <div className="mx-auto flex min-h-[100dvh] max-w-5xl flex-col lg:grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.03fr_.97fr] lg:overflow-hidden lg:rounded-3xl lg:border lg:border-white lg:bg-white lg:shadow-2xl lg:shadow-slate-900/10">
        <header className="rounded-b-[28px] bg-[linear-gradient(145deg,#183c52_0%,#265f73_68%,#12969b_130%)] px-5 pb-7 pt-[calc(env(safe-area-inset-top)+1.5rem)] text-white lg:hidden">
          <div className="flex items-center gap-2.5"><LogoMark size={38} /><div><div className="text-2xl font-extrabold leading-none tracking-tight">SDT</div><div className="mt-1 text-[10px] font-semibold uppercase tracking-[.16em] text-white/60">Dạy học STEM</div></div></div>
          <div className="mt-5 flex flex-wrap gap-1.5">{Y_COT_LOI.map((y) => <span key={y} className="rounded-full bg-white/15 px-2.5 py-0.5 text-[12px] font-bold text-white ring-1 ring-white/25">{y}</span>)}</div>
          <p className="mt-3 text-[20px] font-extrabold leading-snug">Chủ đề: {CHU_DE_TRIEN_KHAI}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-white/75">Cùng mục tiêu, khác hành trình. Hệ thống gợi mở, không suy nghĩ thay em.</p>
        </header>
        <section className="hidden flex-col justify-between bg-[linear-gradient(145deg,#183c52_0%,#265f73_68%,#12969b_130%)] p-12 text-white lg:flex">
          <span />
          <div className="py-12">
            <div className="flex items-center gap-3"><LogoMark size={52} /><div><div className="text-3xl font-extrabold tracking-tight">SDT</div><div className="text-xs font-semibold uppercase tracking-[.16em] text-white/60">Dạy học STEM</div></div></div>
            <div className="mt-10 flex flex-wrap gap-2">{Y_COT_LOI.map((y) => <span key={y} className="rounded-full bg-white/15 px-3 py-1 text-[13px] font-bold tracking-wide text-white ring-1 ring-white/25">{y}</span>)}</div>
            <h1 className="mt-5 max-w-md text-[26px] font-extrabold leading-snug sm:text-[30px]">{TEN_DE_TAI}</h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/75">Cùng mục tiêu, khác hành trình: mỗi em nhận gợi ý và nhiệm vụ riêng dựa trên bài làm của chính em. Hệ thống gợi mở, không suy nghĩ thay em.</p>
          </div>
          <p className="text-xs text-white/55">Chủ đề triển khai: {CHU_DE_TRIEN_KHAI} · Năm học 2025–2026</p>
        </section>
        <section className="flex flex-1 px-5 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-7 lg:items-center lg:p-12">
          <div className="mx-auto w-full max-w-sm">
            <div className="flex items-center gap-3 lg:block">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl lg:mb-5 lg:h-12 lg:w-12 ${meta.tone} text-white`}><Icon size={22} /></div>
              <h2 className="text-[22px] font-extrabold text-ink lg:text-2xl">{meta.title}</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{meta.description}</p>
            <form onSubmit={submit} className="mt-6 space-y-4 lg:mt-8">
              <label className="block"><span className="mb-1.5 block text-sm font-bold text-ink">Email</span><span className="relative block"><Mail size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" /><input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ten@sdt.local" className="field w-full !py-3 !pl-10" /></span></label>
              <label className="block"><span className="mb-1.5 block text-sm font-bold text-ink">Mật khẩu</span><span className="relative block"><LockKeyhole size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" /><input required type="password" autoComplete="current-password" value={matKhau} onChange={(e) => setMatKhau(e.target.value)} placeholder="Nhập mật khẩu" className="field w-full !py-3 !pl-10" /></span></label>
              {loi && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700">{loi}</p>}
              <button disabled={dangGui} className="min-h-12 w-full rounded-xl bg-brand-600 px-4 py-3 text-[15px] font-bold lg:text-sm text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-wait disabled:opacity-60">{dangGui ? 'Đang xác thực…' : 'Đăng nhập'}</button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
