import { useCallback, useEffect, useState } from 'react'
import { BookOpen, Check, HelpCircle, Home, Leaf, Lock, LogOut, Radar as RadarIcon, School, ShieldCheck } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Avatar, Chip, ProgressBar, Toast, Trong } from '../components/ui/Ui'
import { KhaoSat } from '../components/nv/KhaoSat'
import { Wizard } from '../components/hs/Wizard'
import { HinhCau } from '../components/hs/HinhCau'
import { layDanhMuc, layTienDo, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type NvDanhMuc, type TienDo } from '../data/nv'
import { ManJ_TongQuan } from './ManJ_TongQuan'
import { ManH_HuongDan } from './ManH_HuongDan'

const VONG = { 1: 'Vòng 1 · Thiết kế, chế tạo và thử lần đầu', 2: 'Vòng 2 · Cải tiến và báo cáo' } as const
type Tab = 'bai' | 'em' | 'giup'

export function CongHocSinh() {
  const { user, dang_xuat } = useAuth()
  const [tab, setTab] = useState<Tab>('bai')
  const [dm, setDm] = useState<NvDanhMuc[] | null>(null); const [td, setTd] = useState<TienDo | null>(null)
  const [mo, setMo] = useState<string | null>(null); const [loi, setLoi] = useState('')
  const tai = useCallback(() => { Promise.all([layDanhMuc(), layTienDo()]).then(([a, b]) => { setDm(a.nv); setTd(b) }).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [tab, mo])
  if (!user) return null
  const veDanhSach = () => { setMo(null); tai() }

  let noiDung
  if (tab === 'em') noiDung = <ManJ_TongQuan />
  else if (tab === 'giup') noiDung = <ManH_HuongDan />
  else if (!dm || !td) noiDung = <Trong>{loi || 'Đang tải…'}</Trong>
  else if (!td.khao_sat) noiDung = <div className="mx-auto max-w-2xl"><KhaoSat xong={tai} /></div>
  else if (mo) noiDung = <Wizard key={mo} ma={mo} dm={dm} dong={veDanhSach} xong={veDanhSach} />
  else {
    const xong = td.nv.filter((x) => x.trang_thai !== 'CHUA_NOP' && x.trang_thai !== 'CAN_SUA').length
    const tiep = td.nv.find((x) => x.trang_thai === 'CAN_SUA') ?? td.nv.find((x) => x.trang_thai === 'CHUA_NOP' && !x.chua_mo)
    const nvTiep = dm.find((n) => n.ma === tiep?.ma)
    noiDung = (
      <div className="space-y-4">
        <section className="card rise grid items-center gap-4 overflow-hidden bg-gradient-to-br from-brand-50 to-white p-5 sm:grid-cols-[1fr_240px]">
          <div>
            <h1 className="text-[24px] font-extrabold text-ink">Xin chào, {user.ho_ten.split(' ').slice(-2).join(' ')} 👋</h1>
            <p className="mt-1 text-[14px] text-ink-soft">Thử thách: làm cây cầu giấy vượt nhịp 30 cm, không trụ giữa.</p>
            {nvTiep ? <>
              <p className="mt-3 text-[13px] text-ink">Việc tiếp theo: <b>{nvTiep.ma} · {nvTiep.ten}</b> ({nvTiep.noi_lam.toLowerCase()}, khoảng {nvTiep.phut} phút)</p>
              <button onClick={() => setMo(nvTiep.ma)} className="mt-3 rounded-xl bg-brand-600 px-5 py-2.5 text-[14px] font-bold text-white shadow-sm hover:bg-brand-700">{tiep!.trang_thai === 'CAN_SUA' ? 'Sửa theo nhận xét' : tiep!.dang_lam ? 'Làm tiếp' : 'Bắt đầu làm bài'}</button>
            </> : <p className="mt-3 text-[13.5px] font-semibold text-brand-700">{xong === dm.length ? 'Em đã hoàn thành cả 12 nhiệm vụ.' : 'Em đang chờ cô duyệt để mở bước tiếp theo.'}</p>}
            <div className="mt-4 max-w-sm"><div className="mb-1 flex justify-between text-[12px] font-semibold text-ink"><span>Tiến độ (12 nhiệm vụ, {dm.length} phần nộp)</span><span>{xong}/{dm.length}</span></div><ProgressBar pct={(xong / dm.length) * 100} /></div>
            <p className="mt-2 text-[11.5px] text-ink-mute">{td.goi_y_bat ? TEN_MUC_HO_TRO[td.muc_ho_tro.muc] : 'Lớp này làm bài không có gợi ý'}</p>
          </div>
          <HinhCau ten="gian" />
        </section>
        {([1, 2] as const).map((v) => (
          <section key={v} className="card overflow-hidden">
            <h2 className="border-b border-line bg-brand-50/60 px-4 py-2.5 text-[13.5px] font-bold text-brand-800">{VONG[v]}</h2>
            <ul className="divide-y divide-line">
              {dm.filter((n) => n.vong === v).map((n) => {
                const x = td.nv.find((y) => y.ma === n.ma)!, tt = TEN_TRANG_THAI_NV[x.trang_thai]
                const daXong = x.trang_thai === 'DA_NOP' || x.trang_thai === 'DA_DUYET'
                return (
                  <li key={n.ma}><button onClick={() => setMo(n.ma)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-left hover:bg-slate-50">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${daXong ? 'bg-brand-600 text-white' : 'bg-slate-100 text-ink-soft'}`}>{x.chua_mo ? <Lock size={14} /> : daXong ? <Check size={16} /> : n.ma.replace('NV', '').replace(/^0/, '')}</span>
                    <span className="min-w-48 flex-1"><span className="block text-[13.5px] font-semibold text-ink">{n.ten}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[11.5px] text-ink-soft"><span>{n.ma}</span>
                        <span className="flex items-center gap-1">{n.noi_lam === 'Ở nhà' ? <Home size={12} /> : <School size={12} />}{n.noi_lam}</span><span>{n.phut} phút</span>
                        {n.can_gv_duyet && <span className="flex items-center gap-1"><ShieldCheck size={12} />Cô duyệt</span>}{x.chua_mo && <span>Mở sau khi cô duyệt {n.can_truoc}</span>}</span></span>
                    {x.ho_tro && <Chip tone={x.ho_tro === 'TU_LAM' ? 'green' : 'violet'}>{x.ho_tro === 'TU_LAM' ? 'Tự làm' : 'Có gợi ý'}</Chip>}
                    <Chip tone={x.dang_lam && x.trang_thai === 'CHUA_NOP' ? 'amber' : tt.tone} dot>{x.dang_lam && x.trang_thai === 'CHUA_NOP' ? 'Đang làm' : tt.nhan}</Chip>
                  </button></li>)
              })}
            </ul>
          </section>))}
      </div>)
  }

  const TABS = [['bai', 'Bài học', BookOpen], ['em', 'Em đang ở đâu', RadarIcon], ['giup', 'Hướng dẫn', HelpCircle]] as const
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-2 px-4 py-2">
          <button onClick={() => { setTab('bai'); veDanhSach() }} className="flex items-center gap-1.5 text-[17px] font-extrabold text-brand-700"><span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white"><Leaf size={17} /></span><span className="hidden sm:inline">SDT 2.0</span></button>
          <nav className="mx-auto flex gap-1" aria-label="Cổng học sinh">
            {TABS.map(([id, nhan, Icon]) => <button key={id} aria-label={nhan} aria-current={tab === id ? 'page' : undefined} onClick={() => { setTab(id); if (id === 'bai') veDanhSach() }} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold ${tab === id ? 'bg-brand-600 text-white' : 'text-ink-soft hover:bg-brand-50'}`}><Icon size={15} /><span className={`whitespace-nowrap ${tab === id ? '' : 'hidden sm:inline'}`}>{nhan}</span></button>)}
          </nav>
          <span className="hidden items-center gap-2 text-[13px] font-semibold text-ink md:flex"><Avatar ten={user.ho_ten} size={30} />{user.ho_ten}</span>
          <button aria-label="Đăng xuất" title="Đăng xuất" onClick={() => { void dang_xuat().finally(() => window.location.assign('/dang-nhap/hoc-sinh')) }} className="rounded-lg p-2 text-ink-mute hover:bg-slate-100"><LogOut size={17} /></button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-3 pb-12 pt-4 sm:px-4">{noiDung}</main>
      <Toast />
    </div>
  )
}
