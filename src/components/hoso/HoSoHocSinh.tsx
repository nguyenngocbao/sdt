/* G19 — Hồ sơ một em cho giáo viên: gộp phần "bấm vào em" của Tiến độ lớp và màn Chấm cũ thành một chỗ, chia tab. */
import { useEffect, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { Card, Chip, Tabs, Trong } from '../ui/Ui'
import { Radar } from '../nv/Radar'
import { BaiNopXem } from '../nv/BaiNopXem'
import { LoTrinhGv } from './LoTrinhGv'
import { ChamMotEm, DiemTheoChang } from './ChamChiBao'
import { layDuLieuCham, type DuLieuCham } from './hoSo'
import { layChiTietEm, SU_KIEN_VIEC_DOI, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type NvDanhMuc } from '../../data/nv'

export type TabHoSo = 'tong-quan' | 'bai-nop' | 'cham' | 'lo-trinh'
export const CAC_TAB_HO_SO: TabHoSo[] = ['tong-quan', 'bai-nop', 'cham', 'lo-trinh']

type ChiTiet = Awaited<ReturnType<typeof layChiTietEm>>

export function HoSoHocSinh({ ma, ds, dm, tab, moChiBao, doiEm, doiTab, dong }: {
  ma: string; ds: { ma: string; ho_ten: string }[]; dm: NvDanhMuc[]; tab: TabHoSo; moChiBao?: string
  doiEm: (ma: string) => void; doiTab: (t: TabHoSo) => void; dong: () => void
}) {
  const [ct, setCt] = useState<ChiTiet | null>(null)
  const [cham, setCham] = useState<DuLieuCham | null>(null)
  const [loi, setLoi] = useState('')
  useEffect(() => {
    setCt(null); setCham(null); setLoi('')
    layChiTietEm(ma).then(setCt).catch((e: Error) => setLoi(e.message))
    layDuLieuCham(ma).then(setCham).catch(() => undefined)
  }, [ma])
  // Chấm xong ở tab Chấm chỉ báo (ChamMotEm phát sự kiện) thì cập nhật số chờ chấm và điểm theo chặng.
  useEffect(() => {
    const f = () => { layDuLieuCham(ma).then(setCham).catch(() => undefined) }
    window.addEventListener(SU_KIEN_VIEC_DOI, f); return () => window.removeEventListener(SU_KIEN_VIEC_DOI, f)
  }, [ma])

  const i = ds.findIndex((h) => h.ma === ma)
  const truoc = i > 0 ? ds[i - 1] : null, sau = i >= 0 && i < ds.length - 1 ? ds[i + 1] : null
  const ten = ct?.hoc_sinh.ho_ten ?? ds[i]?.ho_ten ?? ma
  const soChoCham = cham?.chi_bao.filter((o) => o.trang_thai === 'CHO_GV').length ?? 0
  const tenHs = (m: string) => ds.find((h) => h.ma === m)?.ho_ten ?? m

  return (
    <div className="sdt-student-profile">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={dong} className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-brand-700 hover:bg-brand-50"><ArrowLeft size={16} />Cả lớp</button>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" disabled={!truoc} onClick={() => truoc && doiEm(truoc.ma)} title={truoc ? `Em trước: ${truoc.ho_ten}` : undefined}
            className="flex min-h-11 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold text-ink-soft ring-1 ring-line hover:bg-slate-50 disabled:opacity-40"><ChevronLeft size={15} />Em trước</button>
          <button type="button" disabled={!sau} onClick={() => sau && doiEm(sau.ma)} title={sau ? `Em sau: ${sau.ho_ten}` : undefined}
            className="flex min-h-11 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold text-ink-soft ring-1 ring-line hover:bg-slate-50 disabled:opacity-40">Em sau<ChevronRight size={15} /></button>
        </div>
      </div>
      <h2 className="text-[24px] font-extrabold tracking-tight text-ink">{ten} <span className="text-[14px] font-medium text-ink-mute">{ma}{ct?.hoc_sinh.nhom ? ` · nhóm ${ct.hoc_sinh.nhom}` : ''}</span></h2>
      <div className="mb-4 mt-3">
        <Tabs value={tab} onChange={doiTab} tabs={[
          { id: 'tong-quan', nhan: 'Tổng quan' },
          { id: 'bai-nop', nhan: `Bài nộp${ct ? ` (${ct.bai.length})` : ''}` },
          { id: 'cham', nhan: soChoCham ? `Chấm chỉ báo · ${soChoCham} chờ` : 'Chấm chỉ báo' },
          { id: 'lo-trinh', nhan: 'Lộ trình cá nhân' },
        ]} />
      </div>
      {loi && <p role="alert" className="mb-3 text-sm text-rose-700">{loi}</p>}

      {tab === 'tong-quan' && (!ct ? <Trong>Đang tải…</Trong> : (
        <div className="space-y-4">
          <Card title="Tình hình của em"
            sub={ct.tien_do.khao_sat ? `Khảo sát (trên 7): tự tin học ${ct.tien_do.khao_sat.diem.tu_hieu_qua}, muốn hiểu sâu ${ct.tien_do.khao_sat.diem.muc_tieu_noi_tai}, thấy chủ đề có giá trị ${ct.tien_do.khao_sat.diem.gia_tri} · ${TEN_MUC_HO_TRO[ct.tien_do.muc_ho_tro.muc].toLowerCase()}` : 'Em chưa làm khảo sát'}>
            <div className="grid gap-4 md:grid-cols-[280px_1fr]">
              <Radar truc={ct.tong_quan.truc} size={260} />
              <div className="space-y-2 text-[13px]">
                <p>Đã nộp <b>{ct.tong_quan.tien_do.da_nop}/{ct.tong_quan.tien_do.tong}</b> · tự làm <b>{ct.tong_quan.ho_tro.tu_lam}</b> · có gợi ý <b>{ct.tong_quan.ho_tro.co_ho_tro}</b> ({ct.tong_quan.ho_tro.ti_le_ho_tro}%)</p>
                {ct.tong_quan.canh_bao.map((c, k) => <p key={k} className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-amber-900">{c.noi_dung}</p>)}
                {soChoCham > 0 && <p className="rounded-lg bg-sky-50 px-2.5 py-1.5 text-sky-900">Có {soChoCham} chỉ báo chờ cô chấm. <button type="button" className="font-semibold underline" onClick={() => doiTab('cham')}>Chấm ngay</button></p>}
              </div>
            </div>
          </Card>
          {cham?.diem && <DiemTheoChang diem={cham.diem} />}
        </div>
      ))}

      {tab === 'bai-nop' && (!ct ? <Trong>Đang tải…</Trong> : !ct.bai.length ? <Trong>Em chưa nộp bài nào.</Trong> : (
        <div className="space-y-4">
          {ct.bai.map(({ ma: maNv, bai_nop }) => { const n = dm.find((x) => x.ma === maNv); return n && (
            <Card key={maNv} title={`${maNv} · ${n.ten}`} action={<><Chip tone={bai_nop.so_goi_y > 0 ? 'teal' : 'green'}>{bai_nop.so_goi_y > 0 ? `${bai_nop.so_goi_y} gợi ý` : 'Tự làm'}</Chip>{bai_nop.quyet_dinh && <Chip tone={bai_nop.quyet_dinh === 'DA_DUYET' ? 'green' : 'amber'}>{TEN_TRANG_THAI_NV[bai_nop.quyet_dinh].nhan}</Chip>}</>}>
              <BaiNopXem nv={n} du_lieu={bai_nop.du_lieu} anh={bai_nop.anh} />{bai_nop.nhan_xet && <p className="mt-2 text-[12.5px] text-ink-soft"><b>Nhận xét của cô:</b> {bai_nop.nhan_xet}</p>}
              {ct.moc.some((m) => m.ma_nv === maNv) && <details className="mt-3 rounded-lg bg-slate-50 px-3 py-2"><summary className="cursor-pointer text-[12.5px] font-semibold text-brand-700">Bản đầu em đã khoá (để so sánh)</summary>
                <div className="mt-2"><BaiNopXem nv={n} du_lieu={ct.moc.filter((m) => m.ma_nv === maNv).reduce((a, m) => ({ ...a, ...m.du_lieu }), {})} anh={[]} /></div></details>}
              {ct.gop_y.filter((g) => g.ma_nv === maNv).map((g, k) => <p key={k} className="mt-2 text-[12.5px] text-ink-soft"><b>{g.ma_hs_gui === ct.hoc_sinh.ma ? `Em góp ý cho ${tenHs(g.ma_hs_nhan)}` : `${tenHs(g.ma_hs_gui)} góp ý cho em`}:</b> {Object.values(g.noi_dung).join(' · ')}</p>)}
            </Card>) })}
        </div>
      ))}

      {tab === 'cham' && <ChamMotEm key={ma} ma={ma} dm={dm} moChiBao={moChiBao} />}
      {tab === 'lo-trinh' && <LoTrinhGv key={ma} ma={ma} />}
    </div>
  )
}
