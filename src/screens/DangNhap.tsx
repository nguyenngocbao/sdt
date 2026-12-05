import { useState, type FormEvent } from 'react'
import { ArrowRight, GraduationCap, Leaf, LockKeyhole, Mail, ShieldCheck, Users } from 'lucide-react'
import type { VaiTro } from '../types'
import { useAuth } from '../lib/auth'
import { CHU_DE_TRIEN_KHAI } from '../lib/dedai'

const anhCau = new URL('../assets/cau-giay.webp', import.meta.url).href
const ROLE: Record<VaiTro, { title: string; description: string; icon: typeof GraduationCap }> = {
  HOC_SINH: { title: 'Cổng học sinh', description: 'Tiếp tục bài học, lưu lại ý tưởng và khám phá theo cách của em.', icon: GraduationCap },
  GIAO_VIEN: { title: 'Cổng giáo viên', description: 'Đồng hành cùng lớp, từ những ý tưởng đầu tiên đến từng bước tiến bộ.', icon: Users },
  QUAN_TRI: { title: 'Cổng quản trị', description: 'Quản lý lớp học, tài khoản và phân công giáo viên trong cùng một nơi.', icon: ShieldCheck },
}

export function DangNhap({ vaiTro }: { vaiTro: VaiTro }) {
  const { dang_nhap } = useAuth()
  const [email, setEmail] = useState('')
  const [matKhau, setMatKhau] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const meta = ROLE[vaiTro], Icon = meta.icon
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoi(''); setDangGui(true)
    try { await dang_nhap({ email, mat_khau: matKhau, vai_tro: vaiTro }) }
    catch (error) { setLoi(error instanceof Error ? error.message : 'Không thể đăng nhập.') }
    finally { setDangGui(false) }
  }
  return (
    <main className="sdt-login">
      <div className="sdt-login-layout">
        <section className="sdt-login-story">
          <div className="sdt-brand"><Leaf aria-hidden="true" /><span>SDT<span className="font-medium">2.0</span></span></div>
          <div className="sdt-login-message"><p className="sdt-eyebrow">Công nghệ 10 · Học qua thiết kế</p><h1>Cùng một thử thách.<br />Mỗi em một hành trình.</h1><p>Từ một tờ giấy, khám phá những ý tưởng có thể vươn xa.</p></div>
          <div className="sdt-login-photo"><img src={anhCau} alt="Cầu giấy trên hai điểm tựa trong lớp học ngập nắng" /><span>{CHU_DE_TRIEN_KHAI}</span></div>
          <p className="sdt-login-caption">Thử ý tưởng · Tìm bằng chứng · Cùng tiến bộ</p>
        </section>
        <section className="sdt-login-form">
          <div className="sdt-login-form-inner">
            <span className="sdt-role-icon"><Icon size={26} aria-hidden="true" /></span>
            <p className="sdt-eyebrow">Chào mừng trở lại</p><h2>{meta.title}</h2><p className="sdt-login-description">{meta.description}</p>
            <form onSubmit={submit} className="mt-7 space-y-5">
              <label className="block"><span className="sdt-form-label">Email</span><span className="relative block"><Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-mute" /><input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Địa chỉ email của bạn" className="field !pl-12" /></span></label>
              <label className="block"><span className="sdt-form-label">Mật khẩu</span><span className="relative block"><LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-mute" /><input required type="password" autoComplete="current-password" value={matKhau} onChange={(e) => setMatKhau(e.target.value)} placeholder="Nhập mật khẩu" className="field !pl-12" /></span></label>
              {loi && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{loi}</p>}
              <button disabled={dangGui} className="sdt-login-submit">{dangGui ? 'Đang xác thực…' : 'Đăng nhập'}<ArrowRight size={20} aria-hidden="true" /></button>
            </form>
            <p className="sdt-login-note"><ShieldCheck size={17} aria-hidden="true" />Dùng tài khoản được cấp để vào đúng lớp học của bạn.</p>
          </div>
        </section>
      </div>
    </main>
  )
}
