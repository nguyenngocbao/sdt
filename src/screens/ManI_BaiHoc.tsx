import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, BookOpen, Check, ChevronRight, Clock3, Flag, Home, School, ShieldCheck, Sparkles, CircleHelp } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Chip, Trong } from '../components/ui/Ui'
import { KhaoSat } from '../components/nv/KhaoSat'
import { Wizard } from '../components/hs/Wizard'
import { useApp } from '../lib/store'
import { layDanhMuc, layTienDo, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type DongTienDo, type NvDanhMuc, type TienDo } from '../data/nv'

const anhCau = new URL('../assets/cau-giay.webp', import.meta.url).href

const daXongNv = (x: DongTienDo) => x.trang_thai === 'DA_NOP' || x.trang_thai === 'DA_DUYET'

/**
 * Màn "Bài học" của cổng học sinh (điện thoại trước): khảo sát đầu vào → các bài cô đã mở → làm từng bài (Wizard).
 * Em chỉ thấy bài cô đã mở cho lớp (máy chủ lọc, G17): không có thanh chặng, không có tên bài sắp tới, không có tổng số bài.
 * Khung (thanh đầu, thanh tab đáy) nằm ở ShellHocSinh; chạm lại tab "Bài học" đưa em về danh sách.
 */
export function ManI_BaiHoc() {
  const { user } = useAuth()
  const { d } = useApp()
  const [dm, setDm] = useState<NvDanhMuc[] | null>(null); const [td, setTd] = useState<TienDo | null>(null)
  const [mo, setMo] = useState<string | null>(null); const [loi, setLoi] = useState('')
  const tai = useCallback(() => { Promise.all([layDanhMuc(), layTienDo()]).then(([a, b]) => { setDm(a.nv); setTd(b) }).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [mo])
  if (!user) return null
  const veDanhSach = () => { setMo(null); tai() }

  if (!dm || !td) return <Trong>{loi || 'Đang tải…'}</Trong>
  if (!td.khao_sat) return <KhaoSat xong={tai} />
  if (mo) return <Wizard key={mo} ma={mo} dm={dm} dong={veDanhSach} xong={veDanhSach} />

  // Chỉ những bài có trong danh mục em tải về (bài em thấy), theo thứ tự của bài học.
  const cuaEm = dm.map((n) => ({ n, x: td.nv.find((y) => y.ma === n.ma) })).filter((d): d is { n: NvDanhMuc; x: DongTienDo } => !!d.x)
  const dangMo = cuaEm.filter((d) => !daXongNv(d.x))
  const daLam = cuaEm.filter((d) => daXongNv(d.x))
  const tiep = dangMo.find((d) => !d.x.chua_mo && d.x.trang_thai === 'CAN_SUA') ?? dangMo.find((d) => !d.x.chua_mo && d.x.trang_thai === 'CHUA_NOP')
  const choDuyet = dangMo.filter((d) => d.x.trang_thai === 'CHO_DUYET')
  const loiCho = !cuaEm.length ? 'Hiện chưa có bài nào. Cô sẽ mở bài ở tiết học.'
    : choDuyet.length ? `Bài ${choDuyet.map((d) => d.n.ma).join(', ')} đang chờ cô duyệt. Cô duyệt xong em sẽ có bài tiếp theo.`
    : 'Em đã làm xong các bài đang mở. Cô sẽ mở bài tiếp theo ở tiết học sau.'

  // Một dòng bài: cả dòng là vùng chạm; mã + tên ở trên, thông tin phụ và chip xuống dòng dưới.
  const dongNv = ({ n, x }: { n: NvDanhMuc; x: DongTienDo }) => {
    const tt = TEN_TRANG_THAI_NV[x.trang_thai], daXong = daXongNv(x)
    const dangLam = x.dang_lam && x.trang_thai === 'CHUA_NOP'
    return (
      <li key={n.ma}><button onClick={() => setMo(n.ma)} className="student-task-row flex w-full items-center gap-3 px-4 py-4 text-left active:bg-brand-50 sm:gap-4 sm:px-6 sm:py-5 sm:hover:bg-brand-50/50">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[12px] font-extrabold sm:h-9 sm:w-9 sm:text-[11px] ${daXong ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700'}`}>{daXong ? <Check size={17} /> : n.ma.replace('NV', '').replace(/^0/, '')}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold leading-snug text-ink sm:text-[16px]">{n.ten}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-ink-soft sm:text-[11.5px]"><span>{n.ma}</span>
            <span className="flex items-center gap-1">{n.noi_lam === 'Ở nhà' ? <Home size={12} /> : <School size={12} />}{n.noi_lam}</span><span>{n.phut} phút</span>
            {n.can_gv_duyet && <span className="flex items-center gap-1"><ShieldCheck size={12} />Cô duyệt</span>}</span>
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {x.ho_tro && <Chip tone={x.ho_tro === 'TU_LAM' ? 'green' : 'violet'}>{x.ho_tro === 'TU_LAM' ? 'Tự làm' : 'Có gợi ý'}</Chip>}
            <Chip tone={dangLam ? 'amber' : tt.tone} dot>{dangLam ? 'Đang làm' : tt.nhan}</Chip>
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-ink-mute" />
      </button></li>)
  }

  return (
    <div className="student-lessons space-y-5 md:space-y-6">
      <div className="student-intro">
        <p className="student-eyebrow">Công nghệ 10 · Cầu giấy chịu lực <span aria-hidden="true" /></p>
        <h1>{user.ho_ten.split(' ').slice(-2).join(' ')}, tiếp tục theo cách của em nhé!</h1>
        <p>Cùng một thử thách, hỗ trợ theo điều em đang cần.</p>
      </div>
      <section className="student-hero" aria-label="Việc tiếp theo của em">
        <div className="student-hero-image"><img src={anhCau} alt="Mô hình cầu giàn bằng giấy trên hai điểm tựa trong lớp học" fetchPriority="high" /></div>
        <div className="student-hero-copy">
          <span className="student-kicker"><Flag size={16} fill="currentColor" aria-hidden="true" />Việc tiếp theo của em</span>
          <h2>{tiep ? tiep.n.ten : 'Một bước nữa trên hành trình khám phá'}</h2>
          {tiep && <div className="student-meta"><span><BookOpen size={17} />{tiep.n.ma}</span><span>{tiep.n.noi_lam === 'Ở nhà' ? <Home size={17} /> : <School size={17} />}{tiep.n.noi_lam}</span><span><Clock3 size={17} />Khoảng {tiep.n.phut} phút</span></div>}
          <p className="student-completed"><Check size={17} />{daLam.length ? `Em đã hoàn thành ${daLam.length} bài đang mở` : 'Bắt đầu bằng ý tưởng của chính em'}</p>
          {tiep ? <button onClick={() => setMo(tiep.n.ma)} className="student-primary">{tiep.x.trang_thai === 'CAN_SUA' ? 'Sửa theo nhận xét của cô' : tiep.x.dang_lam ? 'Tiếp tục từ chỗ em dừng' : 'Bắt đầu khám phá'}<ArrowRight size={22} /></button> : <p className="student-wait" role="status">{loiCho}</p>}
        </div>
      </section>
      {td.goi_y_bat && <section className="student-support">
        <Sparkles className="student-support-icon" size={30} aria-hidden="true" />
        <div className="min-w-0 flex-1"><h2>Một chút gợi mở, để em tự tìm ra</h2><p>Em cứ bắt đầu bằng suy nghĩ của mình. Khi cần, em có thể xin một câu hỏi gợi mở trong bài học.</p>
          <div className="student-support-detail"><CircleHelp size={20} className="shrink-0" /><span>{TEN_MUC_HO_TRO[td.muc_ho_tro.muc]}. Gợi ý giúp em suy nghĩ, không viết đáp án thay em.</span></div>
          <button className="student-text-link" onClick={() => d({ kieu: 'DOI_MAN_HINH', man_hinh: 'H' })}>Tìm hiểu cách dùng gợi ý <ArrowRight size={16} /></button>
        </div>
      </section>}
      {dangMo.length > 0 && (
        <section className="card student-task-list overflow-hidden">
          <h2 className="student-list-heading">Bài đang mở</h2>
          <ul className="divide-y divide-line">{dangMo.map(dongNv)}</ul>
        </section>
      )}

      {daLam.length > 0 && (
        <details className="card student-task-list group overflow-hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-[14px] font-bold text-ink sm:text-[13.5px]">
            <Check size={16} className="shrink-0 text-brand-600" />
            <span className="flex-1">Đã làm ({daLam.length})</span>
            <span className="text-[12px] font-semibold text-ink-soft">xem lại</span>
            <ChevronRight size={16} className="shrink-0 text-ink-mute transition group-open:rotate-90" />
          </summary>
          <ul className="divide-y divide-line border-t border-line">{daLam.map(dongNv)}</ul>
        </details>
      )}
    </div>
  )
}
