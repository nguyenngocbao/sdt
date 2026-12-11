import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronRight, Lightbulb, Plus } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Trong } from '../components/ui/Ui'
import { KhaoSat } from '../components/nv/KhaoSat'
import { Wizard } from '../components/hs/Wizard'
import { ViecLoTrinh } from '../components/hoso/LoTrinhCaNhan'
import { layLoTrinhCuaToi, type LoTrinh } from '../components/hoso/hoSo'
import { CHU_DE_TRIEN_KHAI } from '../lib/dedai'
import { useApp } from '../lib/store'
import { layDanhMuc, layTienDo, layTongQuan, tenBaiHs, type DongTienDo, type NvDanhMuc, type TienDo, type TongQuan } from '../data/nv'

const anhCau = new URL('../assets/cau-giay.webp', import.meta.url).href
const daXongNv = (x: DongTienDo) => x.trang_thai === 'DA_NOP' || x.trang_thai === 'DA_DUYET'
const tenGoi = (ho_ten: string) => ho_ten.split(' ').slice(-2).join(' ')

/**
 * G21 — Màn 3 của bản thiết kế (điện thoại trước): khảo sát đầu vào → Việc tiếp theo → Cần để ý → bài khác → bài luyện thêm → Đã làm.
 * Em chỉ thấy bài cô đã mở (máy chủ lọc, G17): không thanh chặng, không tên bài sắp tới, không tổng số bài.
 * Chỉ hiện nhãn khi trạng thái khác thường (đang làm dở, chờ cô duyệt, cô nhắc sửa); gọi "Bài 3", không "NV03".
 */
export function ManI_BaiHoc() {
  const { user } = useAuth()
  const { d } = useApp()
  const [dm, setDm] = useState<NvDanhMuc[] | null>(null); const [td, setTd] = useState<TienDo | null>(null)
  const [tq, setTq] = useState<TongQuan | null>(null); const [lt, setLt] = useState<LoTrinh | null>(null)
  const [mo, setMo] = useState<string | null>(null); const [loi, setLoi] = useState('')
  const [moLuyen, setMoLuyen] = useState<string | null>(null)
  const tai = useCallback(() => {
    Promise.all([layDanhMuc(), layTienDo()]).then(([a, b]) => { setDm(a.nv); setTd(b) }).catch((e: Error) => setLoi(e.message))
    layTongQuan().then(setTq).catch(() => undefined)
    layLoTrinhCuaToi().then((r) => setLt(r.lo_trinh)).catch(() => undefined)
  }, [])
  useEffect(tai, [tai])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [mo])
  if (!user) return null
  const veDanhSach = () => { setMo(null); tai() }

  if (!dm || !td) return <Trong>{loi || 'Đang tải…'}</Trong>
  if (!td.khao_sat) return <KhaoSat xong={tai} />
  if (mo) return <Wizard key={mo} ma={mo} dm={dm} dong={veDanhSach} xong={veDanhSach} />

  const cuaEm = dm.map((n) => ({ n, x: td.nv.find((y) => y.ma === n.ma) })).filter((d): d is { n: NvDanhMuc; x: DongTienDo } => !!d.x)
  const dangMo = cuaEm.filter((d) => !daXongNv(d.x))
  const daLam = cuaEm.filter((d) => daXongNv(d.x))
  const tiep = dangMo.find((d) => !d.x.chua_mo && d.x.trang_thai === 'CAN_SUA') ?? dangMo.find((d) => !d.x.chua_mo && d.x.trang_thai === 'CHUA_NOP')
  const khac = dangMo.filter((d) => d !== tiep)
  const choDuyet = dangMo.filter((d) => d.x.trang_thai === 'CHO_DUYET')
  const loiCho = !cuaEm.length ? 'Hiện chưa có bài nào. Thầy cô sẽ mở bài ở tiết học.'
    : choDuyet.length ? `${choDuyet.map((d) => tenBaiHs(d.n.ma)).join(', ')} đang chờ thầy cô duyệt. Duyệt xong em sẽ có bài tiếp theo.`
    : 'Em đã làm xong các bài đang mở. Thầy cô sẽ mở bài tiếp ở tiết sau.'
  const canYNghi = (tq?.canh_bao ?? []).slice(0, 2)
  const viecLuyen = lt?.muc ?? []

  const nhan = (x: DongTienDo) => {
    if (x.trang_thai === 'CAN_SUA') return <span className="hs-pill vang mt-1">Thầy cô nhắc sửa</span>
    if (x.trang_thai === 'CHO_DUYET') return <span className="hs-pill duong mt-1">Chờ duyệt</span>
    if (x.dang_lam && x.trang_thai === 'CHUA_NOP') return <span className="hs-pill vang mt-1">Đang làm dở</span>
    return null
  }
  const dongNv = ({ n, x }: { n: NvDanhMuc; x: DongTienDo }) => (
    <li key={n.ma}><button type="button" onClick={() => setMo(n.ma)} className="hs-li">
      <span className={`hs-num ${daXongNv(x) ? 'ok' : ''}`}>{daXongNv(x) ? <Check size={18} /> : n.ma.replace('NV', '').replace(/^0/, '')}</span>
      <span className="min-w-0 flex-1"><span className="ten block">{n.ten}</span><span className="hs-t3 block">{n.noi_lam}, {n.phut} phút</span>{nhan(x)}</span>
      <ArrowRight size={18} className="hs-arr shrink-0" aria-hidden="true" />
    </button></li>)

  return (
    <>
      <div><p className="hs-eyebrow">{CHU_DE_TRIEN_KHAI}, lớp {user.lop_id}</p><h1 className="hs-h1 mt-3">Chào <em>{tenGoi(user.ho_ten)}</em></h1></div>

      <section className="hs-hero" aria-label="Việc tiếp theo của em">
        <div className="hs-hero-img" style={{ backgroundImage: `url(${anhCau})` }} role="img" aria-label="Mô hình cầu giấy trên hai điểm tựa" />
        <div className="hs-hero-tx">
          {tiep ? <>
            <span className="hs-chip">Việc tiếp theo của em</span>
            <h2 className="hs-hero-title">{tiep.n.ten}</h2>
            <p className="hs-hero-meta">{tenBaiHs(tiep.n.ma)}. {tiep.n.noi_lam}, khoảng {tiep.n.phut} phút</p>
            <button type="button" onClick={() => setMo(tiep.n.ma)} className="hs-btn is-hero">{tiep.x.trang_thai === 'CAN_SUA' ? 'Sửa theo nhận xét' : tiep.x.dang_lam ? `Làm tiếp ${tenBaiHs(tiep.n.ma).toLowerCase()}` : `Bắt đầu ${tenBaiHs(tiep.n.ma).toLowerCase()}`}<span className="hs-chip-mui"><ArrowRight size={18} aria-hidden="true" /></span></button>
          </> : <>
            <span className="hs-chip">Việc tiếp theo của em</span>
            <p className="text-[16px]" role="status">{loiCho}</p>
          </>}
        </div>
      </section>

      {(canYNghi.length > 0 || td.goi_y_bat || khac.length > 0) && (
        <div className={`hs-cols ${canYNghi.length > 0 || td.goi_y_bat ? '' : 'is-mot'}`}>
          {(canYNghi.length > 0 || td.goi_y_bat) && (
            <div className="hs-phu">
              {canYNghi.length > 0 && (
                <section className="hs-card overflow-hidden"><div className="hs-ch"><h2 className="hs-h2">Cần để ý</h2></div>
                  {canYNghi.map((c, i) => <div key={i} className="hs-can"><i aria-hidden="true" /><p>{c.noi_dung}</p></div>)}
                </section>)}
              {td.goi_y_bat && <p className="hs-note-tim"><span className="hs-ico"><Lightbulb size={18} aria-hidden="true" /></span><span>Khi bí, em có thể xin gợi ý trong bài. <button type="button" className="font-semibold underline underline-offset-2" onClick={() => d({ kieu: 'DOI_MAN_HINH', man_hinh: 'H' })}>Cách dùng gợi ý</button></span></p>}
            </div>)}
          {khac.length > 0 && <section className="hs-card overflow-hidden"><div className="hs-ch"><h2 className="hs-h2">Bài khác đã mở</h2></div><ul>{khac.map(dongNv)}</ul></section>}
        </div>)}

      {viecLuyen.length > 0 && (
        <section className="hs-card overflow-hidden"><div className="hs-ch"><h2 className="hs-h2">Bài luyện thêm thầy cô giao</h2></div>
          <ul>{viecLuyen.map((m) => (
            <li key={m.nhiem_vu_id}>
              <button type="button" className="hs-li" aria-expanded={moLuyen === m.nhiem_vu_id} onClick={() => setMoLuyen((x) => (x === m.nhiem_vu_id ? null : m.nhiem_vu_id))}>
                <span className="hs-num tim"><Plus size={18} /></span>
                <span className="min-w-0 flex-1"><span className="ten block">{m.tieu_de}</span><span className="hs-t3 block">{m.noi_lam === 'O_NHA' ? 'Ở nhà' : 'Trên lớp'}, {m.phut} phút</span></span>
                <ChevronRight size={18} className={`shrink-0 text-ink-mute transition ${moLuyen === m.nhiem_vu_id ? 'rotate-90' : ''}`} />
              </button>
              {moLuyen === m.nhiem_vu_id && <div className="border-t border-[var(--hs-hair2)] p-3"><ol><ViecLoTrinh m={m} xong={tai} /></ol></div>}
            </li>))}</ul></section>)}

      {daLam.length > 0 && (
        <details className="hs-card group overflow-hidden">
          <summary className="flex h-14 cursor-pointer list-none items-center gap-2.5 px-4">
            <Check size={18} className="shrink-0 text-brand-600" /><b className="flex-1 text-[16px]">Đã làm ({daLam.length})</b>
            <span className="hs-t3">{daLam.length}/{cuaEm.length} bài, xem lại</span><ChevronRight size={16} className="shrink-0 text-ink-mute transition group-open:rotate-90" />
          </summary>
          <ul className="border-t border-[var(--hs-hair2)]">{daLam.map(dongNv)}</ul>
        </details>)}
    </>
  )
}
