import { useCallback, useEffect, useState } from 'react'
import { Check, ChevronRight, Home, Lock, School, ShieldCheck } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Chip, ProgressBar, Trong } from '../components/ui/Ui'
import { KhaoSat } from '../components/nv/KhaoSat'
import { Wizard } from '../components/hs/Wizard'
import { HinhCau } from '../components/hs/HinhCau'
import { layDanhMuc, layTienDo, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type NvDanhMuc, type TienDo } from '../data/nv'

/**
 * Màn "Bài học" của cổng học sinh (điện thoại trước): khảo sát đầu vào → danh sách nhiệm vụ theo 4 chặng → làm từng nhiệm vụ (Wizard).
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

  const daXongNv = (x: TienDo['nv'][number]) => x.trang_thai === 'DA_NOP' || x.trang_thai === 'DA_DUYET'
  const xong = td.nv.filter(daXongNv).length
  const tiep = td.nv.find((x) => x.trang_thai === 'CAN_SUA') ?? td.nv.find((x) => x.trang_thai === 'CHUA_NOP' && !x.chua_mo)
  const nvTiep = dm.find((n) => n.ma === tiep?.ma)
  const cacChang = td.chang.map((c) => {
    const ds = td.nv.filter((x) => c.nv.includes(x.ma)), so_xong = ds.filter(daXongNv).length
    return { ...c, ds, so_xong, het: so_xong === ds.length }
  })
  const hienTai = cacChang.find((c) => c.mo && !c.het) ?? null
  const chuaMoDau = cacChang.find((c) => !c.mo) ?? null
  const lonNhat = [...cacChang].reverse().find((c) => c.mo && c.het) ?? null
  const loiCho = xong === td.nv.length ? 'Em đã hoàn thành cả 12 nhiệm vụ.'
    : !hienTai && chuaMoDau && lonNhat ? `Em đã xong chặng ${lonNhat.so}, chờ cô xem bài để mở chặng ${chuaMoDau.so}.`
    : 'Em đang chờ cô duyệt để mở bước tiếp theo.'

  // Một dòng nhiệm vụ: cả dòng là vùng chạm; mã + tên ở trên, thông tin phụ và chip xuống dòng dưới.
  const dongNv = (n: NvDanhMuc) => {
    const x = td.nv.find((y) => y.ma === n.ma)!, tt = TEN_TRANG_THAI_NV[x.trang_thai]
    const daXong = daXongNv(x)
    const dangLam = x.dang_lam && x.trang_thai === 'CHUA_NOP'
    return (
      <li key={n.ma}><button onClick={() => setMo(n.ma)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-100 sm:py-3 sm:hover:bg-slate-50">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[12px] font-extrabold sm:h-9 sm:w-9 sm:text-[11px] ${daXong ? 'bg-brand-600 text-white' : 'bg-slate-100 text-ink-soft'}`}>{x.chua_mo ? <Lock size={15} /> : daXong ? <Check size={17} /> : n.ma.replace('NV', '').replace(/^0/, '')}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold leading-snug text-ink sm:text-[13.5px]">{n.ten}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-ink-soft sm:text-[11.5px]"><span>{n.ma}</span>
            <span className="flex items-center gap-1">{n.noi_lam === 'Ở nhà' ? <Home size={12} /> : <School size={12} />}{n.noi_lam}</span><span>{n.phut} phút</span>
            {n.can_gv_duyet && <span className="flex items-center gap-1"><ShieldCheck size={12} />Cô duyệt</span>}</span>
          {x.chua_mo && !x.chua_mo_chang && <span className="mt-0.5 block text-[12px] text-ink-mute">Mở sau khi cô duyệt {n.can_truoc}</span>}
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
          {nvTiep ? <>
            <p className="mt-3 text-[14px] text-ink sm:text-[13px]">Việc tiếp theo: <b>{nvTiep.ma} · {nvTiep.ten}</b> ({nvTiep.noi_lam.toLowerCase()}, khoảng {nvTiep.phut} phút)</p>
            <button onClick={() => setMo(nvTiep.ma)} className="mt-3 min-h-12 w-full rounded-xl bg-brand-600 px-5 py-2.5 text-[15px] font-bold text-white shadow-sm active:bg-brand-700 sm:min-h-0 sm:w-auto sm:text-[14px] sm:hover:bg-brand-700">{tiep!.trang_thai === 'CAN_SUA' ? 'Sửa theo nhận xét' : tiep!.dang_lam ? 'Làm tiếp' : 'Bắt đầu làm bài'}</button>
          </> : <p className="mt-3 text-[14px] font-semibold text-brand-700 sm:text-[13.5px]">{loiCho}</p>}
          <ol className="mt-4 grid grid-cols-4 gap-1.5 sm:max-w-md" aria-label="Tiến độ theo chặng">
            {cacChang.map((c) => (
              <li key={c.so}><div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-ink">
                <span>Chặng {c.so}</span><span className="text-ink-soft">{c.mo ? `${c.so_xong}/${c.ds.length}` : <Lock size={11} aria-label="Chưa mở" />}</span></div>
                <ProgressBar pct={c.mo ? (c.so_xong / c.ds.length) * 100 : 0} /></li>))}
          </ol>
          <p className="mt-2 text-[12px] text-ink-mute sm:text-[11.5px]">{td.goi_y_bat ? TEN_MUC_HO_TRO[td.muc_ho_tro.muc] : 'Lớp này làm bài không có gợi ý'}</p>
        </div>
        {/* Hình minh hoạ chỉ hiện khi đủ chỗ; trên điện thoại ưu tiên nút "Việc tiếp theo". */}
        <div className="hidden sm:block"><HinhCau ten="gian" /></div>
      </section>
      {cacChang.map((c) => {
        const nvc = dm.filter((n) => c.nv.includes(n.ma))
        if (!c.mo) return (
          <section key={c.so} className="card flex items-center gap-3 px-4 py-3 text-[13.5px] text-ink-soft sm:text-[13px]">
            <Lock size={16} className="shrink-0 text-ink-mute" /><span><b className="text-ink">Chặng {c.so} · {c.ten}</b> · Mở khi cô xem xong chặng {c.so - 1}.</span>
          </section>)
        return (
          <details key={c.so} open={hienTai?.so === c.so} className="card group overflow-hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 border-b border-line bg-brand-50/60 px-4 py-2.5 text-[14px] font-bold text-brand-800 sm:text-[13.5px]">
              {c.het ? <Check size={16} className="shrink-0 text-brand-600" /> : <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
              <span className="flex-1">Chặng {c.so} · {c.ten}</span>
              <span className="shrink-0 text-[12px] font-semibold text-ink-soft">{c.het ? 'Đã xong' : `${c.so_xong}/${c.ds.length}`}</span>
              <ChevronRight size={16} className="shrink-0 text-ink-mute transition group-open:rotate-90" />
            </summary>
            <ul className="divide-y divide-line">{nvc.map(dongNv)}</ul>
          </details>)
      })}
    </div>
  )
}
