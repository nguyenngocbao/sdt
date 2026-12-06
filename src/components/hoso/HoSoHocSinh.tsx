/* G20 — Hồ sơ một em cho giáo viên, mở bên cạnh bảng ở màn Học sinh: Tổng quan · Bài đã làm · Bài luyện thêm.
 * Không chấm ở đây: việc chấm/duyệt dẫn sang đúng bài ở màn Bài học (mỗi thao tác một nơi). */
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Card, Chip, Trong } from '../ui/Ui'
import { Radar } from '../nv/Radar'
import { BaiNopXem } from '../nv/BaiNopXem'
import { LoTrinhGv } from './LoTrinhGv'
import { layChiTietEm, tenBai, TEN_MUC_HO_TRO, TEN_PHAN, TEN_TRANG_THAI_NV, type HsTrongBang, type NvDanhMuc } from '../../data/nv'
import { so } from '../../data/chot'

export type TabHoSo = 'tong-quan' | 'bai-nop' | 'lo-trinh'
export const CAC_TAB_HO_SO: TabHoSo[] = ['tong-quan', 'bai-nop', 'lo-trinh']
type ChiTiet = Awaited<ReturnType<typeof layChiTietEm>>

export function HoSoHocSinh({ em, ds, dm, tab, doiEm, doiTab, dong }: {
  em: HsTrongBang; ds: HsTrongBang[]; dm: NvDanhMuc[]; tab: TabHoSo
  doiEm: (ma: string) => void; doiTab: (t: TabHoSo) => void; dong: () => void
}) {
  const [ct, setCt] = useState<ChiTiet | null>(null)
  const [loi, setLoi] = useState('')
  useEffect(() => { setCt(null); setLoi(''); layChiTietEm(em.ma).then(setCt).catch((e: Error) => setLoi(e.message)) }, [em.ma])
  const i = ds.findIndex((h) => h.ma === em.ma)
  const truoc = i > 0 ? ds[i - 1] : null, sau = i >= 0 && i < ds.length - 1 ? ds[i + 1] : null
  const tenHs = (m: string) => ds.find((h) => h.ma === m)?.ho_ten ?? m

  return (
    <div className="gv-card grid gap-3.5 p-5" aria-label={`Hồ sơ ${em.ho_ten}`}>
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h2 className="text-[20px] font-extrabold">{em.ho_ten}</h2>
          <p className="gv-t2">Đã làm {em.da_lam}/13 bài{ct ? ` · ${ct.tong_quan.ho_tro.co_ho_tro} bài có dùng gợi ý` : ''}{em.nhom ? ` · nhóm ${em.nhom}` : ''}</p>
        </div>
        <button type="button" disabled={!truoc} onClick={() => truoc && doiEm(truoc.ma)} aria-label="Em trước" className="grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-slate-100 disabled:opacity-30"><ChevronLeft size={18} /></button>
        <button type="button" disabled={!sau} onClick={() => sau && doiEm(sau.ma)} aria-label="Em sau" className="grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-slate-100 disabled:opacity-30"><ChevronRight size={18} /></button>
        <button type="button" onClick={dong} aria-label="Đóng hồ sơ" className="grid h-11 w-11 place-items-center rounded-full text-ink-mute hover:bg-slate-100"><X size={18} /></button>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist">
        {([['tong-quan', 'Tổng quan'], ['bai-nop', `Bài đã làm${ct ? ` (${ct.bai.length})` : ''}`], ['lo-trinh', 'Bài luyện thêm']] as [TabHoSo, string][]).map(([k, nhan]) =>
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="gv-chip" onClick={() => doiTab(k)}>{nhan}</button>)}
      </div>
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}

      {tab === 'tong-quan' && <>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {em.diem.chang.map((c) => (
            <div key={c.so} className="gv-k" style={{ padding: '10px 12px' }} title={TEN_PHAN[c.so]}>
              <span className="gv-t2">Phần {c.so}</span><b style={{ fontSize: 20 }}>{c.so_da_cham ? so(c.diem) : '–'}</b>
            </div>))}
        </div>
        {!ct ? <Trong>Đang tải…</Trong> : <>
          {ct.tong_quan.canh_bao.map((c, k) => <p key={k} className="gv-note vang">{c.noi_dung}</p>)}
          <div className="grid items-center gap-3 rounded-xl bg-[#f5f8f2] p-3 sm:grid-cols-[200px_1fr]">
            <Radar truc={ct.tong_quan.truc} size={190} />
            <p className="gv-t2">{ct.tien_do.khao_sat ? <>Khảo sát đầu bài (trên 7): tự tin học {ct.tien_do.khao_sat.diem.tu_hieu_qua}, thấy chủ đề có giá trị {ct.tien_do.khao_sat.diem.gia_tri}{ct.tien_do.khao_sat.diem.muc_tieu_noi_tai !== undefined ? <>, muốn hiểu sâu {ct.tien_do.khao_sat.diem.muc_tieu_noi_tai}</> : null}. {TEN_MUC_HO_TRO[ct.tien_do.muc_ho_tro.muc]}.</> : 'Em chưa làm khảo sát đầu bài.'}</p>
          </div>
        </>}
      </>}

      {tab === 'bai-nop' && (!ct ? <Trong>Đang tải…</Trong> : !ct.bai.length ? <Trong>Em chưa nộp bài nào.</Trong> : (
        <div className="grid gap-3">
          {ct.bai.map(({ ma, bai_nop }) => { const n = dm.find((x) => x.ma === ma); return n && (
            <Card key={ma} title={`${tenBai(ma)} · ${n.ten}`} action={<><Chip tone={bai_nop.so_goi_y > 0 ? 'teal' : 'green'}>{bai_nop.so_goi_y > 0 ? `${bai_nop.so_goi_y} gợi ý` : 'Tự làm'}</Chip>{bai_nop.quyet_dinh && <Chip tone={bai_nop.quyet_dinh === 'DA_DUYET' ? 'green' : 'amber'}>{TEN_TRANG_THAI_NV[bai_nop.quyet_dinh].nhan}</Chip>}</>}>
              <BaiNopXem nv={n} du_lieu={bai_nop.du_lieu} anh={bai_nop.anh} />{bai_nop.nhan_xet && <p className="mt-2 text-[12.5px] text-ink-soft"><b>Nhận xét của cô:</b> {bai_nop.nhan_xet}</p>}
              {ct.moc.some((m) => m.ma_nv === ma) && <details className="mt-3 rounded-lg bg-slate-50 px-3 py-2"><summary className="cursor-pointer text-[12.5px] font-semibold text-brand-700">Bản đầu em đã khoá (để so sánh)</summary>
                <div className="mt-2"><BaiNopXem nv={n} du_lieu={ct.moc.filter((m) => m.ma_nv === ma).reduce((a, m) => ({ ...a, ...m.du_lieu }), {})} anh={[]} /></div></details>}
              {ct.gop_y.filter((g) => g.ma_nv === ma).map((g, k) => <p key={k} className="mt-2 text-[12.5px] text-ink-soft"><b>{g.ma_hs_gui === ct.hoc_sinh.ma ? `Em góp ý cho ${tenHs(g.ma_hs_nhan)}` : `${tenHs(g.ma_hs_gui)} góp ý cho em`}:</b> {Object.values(g.noi_dung).join(' · ')}</p>)}
            </Card>) })}
        </div>))}

      {tab === 'lo-trinh' && <LoTrinhGv key={em.ma} ma={em.ma} />}
    </div>
  )
}
