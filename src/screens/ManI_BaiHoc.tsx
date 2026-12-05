import { useCallback, useEffect, useState } from 'react'
import { Check, ChevronRight, Home, School, ShieldCheck } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Chip, Trong } from '../components/ui/Ui'
import { KhaoSat } from '../components/nv/KhaoSat'
import { Wizard } from '../components/hs/Wizard'
import { HinhCau } from '../components/hs/HinhCau'
import { layDanhMuc, layTienDo, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type DongTienDo, type NvDanhMuc, type TienDo } from '../data/nv'

const daXongNv = (x: DongTienDo) => x.trang_thai === 'DA_NOP' || x.trang_thai === 'DA_DUYET'

/**
 * Màn "Bài học" của cổng học sinh (điện thoại trước): khảo sát đầu vào → các bài cô đã mở → làm từng bài (Wizard).
 * Em chỉ thấy bài cô đã mở cho lớp (máy chủ lọc, G17): không có thanh chặng, không có tên bài sắp tới, không có tổng số bài.
 * Khung (thanh đầu, thanh tab đáy) nằm ở ShellHocSinh; chạm lại tab "Bài học" đưa em về danh sách.
 */
export function ManI_BaiHoc() {
  const { user } = useAuth()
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
  const tiep = dangMo.find((d) => d.x.trang_thai === 'CAN_SUA') ?? dangMo.find((d) => d.x.trang_thai === 'CHUA_NOP')
  const choDuyet = dangMo.filter((d) => d.x.trang_thai === 'CHO_DUYET')
  const loiCho = !cuaEm.length ? 'Hiện chưa có bài nào. Cô sẽ mở bài ở tiết học.'
    : choDuyet.length ? `Bài ${choDuyet.map((d) => d.n.ma).join(', ')} đang chờ cô duyệt. Cô duyệt xong em sẽ có bài tiếp theo.`
    : 'Em đã làm xong các bài đang mở. Cô sẽ mở bài tiếp theo ở tiết học sau.'

  // Một dòng bài: cả dòng là vùng chạm; mã + tên ở trên, thông tin phụ và chip xuống dòng dưới.
  const dongNv = ({ n, x }: { n: NvDanhMuc; x: DongTienDo }) => {
    const tt = TEN_TRANG_THAI_NV[x.trang_thai], daXong = daXongNv(x)
    const dangLam = x.dang_lam && x.trang_thai === 'CHUA_NOP'
    return (
      <li key={n.ma}><button onClick={() => setMo(n.ma)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-100 sm:py-3 sm:hover:bg-slate-50">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[12px] font-extrabold sm:h-9 sm:w-9 sm:text-[11px] ${daXong ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700'}`}>{daXong ? <Check size={17} /> : n.ma.replace('NV', '').replace(/^0/, '')}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold leading-snug text-ink sm:text-[13.5px]">{n.ten}</span>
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
    <div className="space-y-4">
      <section className="card rise grid items-center gap-4 overflow-hidden bg-gradient-to-br from-brand-50 to-white p-4 sm:grid-cols-[1fr_200px] sm:p-5">
        <div>
          <h1 className="text-[20px] font-extrabold leading-snug text-ink sm:text-[24px]">Xin chào, {user.ho_ten.split(' ').slice(-2).join(' ')} 👋</h1>
          <p className="mt-1 text-[14px] text-ink-soft">Thử thách: làm cây cầu giấy vượt nhịp 30 cm, không trụ giữa.</p>
          {tiep ? <>
            <p className="mt-3 text-[14px] text-ink sm:text-[13px]">Việc của em: <b>{tiep.n.ma} · {tiep.n.ten}</b> ({tiep.n.noi_lam.toLowerCase()}, khoảng {tiep.n.phut} phút)</p>
            <button onClick={() => setMo(tiep.n.ma)} className="mt-3 min-h-12 w-full rounded-xl bg-brand-600 px-5 py-2.5 text-[15px] font-bold text-white shadow-sm active:bg-brand-700 sm:min-h-0 sm:w-auto sm:text-[14px] sm:hover:bg-brand-700">{tiep.x.trang_thai === 'CAN_SUA' ? 'Sửa theo nhận xét' : tiep.x.dang_lam ? 'Làm tiếp' : 'Bắt đầu làm bài'}</button>
          </> : <p className="mt-3 text-[14px] font-semibold text-brand-700 sm:text-[13.5px]">{loiCho}</p>}
          <p className="mt-3 text-[12px] text-ink-mute sm:text-[11.5px]">{td.goi_y_bat ? TEN_MUC_HO_TRO[td.muc_ho_tro.muc] : 'Lớp này làm bài không có gợi ý'}</p>
        </div>
        {/* Hình minh hoạ chỉ hiện khi đủ chỗ; trên điện thoại ưu tiên nút "Việc của em". */}
        <div className="hidden sm:block"><HinhCau ten="gian" /></div>
      </section>

      {dangMo.length > 0 && (
        <section className="card overflow-hidden">
          <h2 className="border-b border-line bg-brand-50/60 px-4 py-2.5 text-[14px] font-bold text-brand-800 sm:text-[13.5px]">Bài đang mở</h2>
          <ul className="divide-y divide-line">{dangMo.map(dongNv)}</ul>
        </section>
      )}

      {daLam.length > 0 && (
        <details className="card group overflow-hidden">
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
