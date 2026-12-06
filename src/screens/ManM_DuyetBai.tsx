import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, Nut, Tabs, Trong } from '../components/ui/Ui'
import { BaiNopXem } from '../components/nv/BaiNopXem'
import { tenChiBao } from '../components/hoso/hoSo'
import { baoViecDoi, duyetBai, layDanhMuc, layHangChoDuyet, layViecCanLam, type BaiChoDuyet, type NvDanhMuc, type ViecCanLam } from '../data/nv'
import { ganThamSo, thamSo, useApp } from '../lib/store'

type Tab = 'duyet' | 'cham'

/** G19 — "Cần xử lý": hàng chờ duyệt (NV06, NV07, NV10, NV11A) và hàng chờ chấm chỉ báo của cả lớp. */
export function ManM_DuyetBai() {
  const [tab, setTab] = useState<Tab>(() => (thamSo().get('tab') === 'cham' ? 'cham' : 'duyet'))
  const [viec, setViec] = useState<ViecCanLam | null>(null)
  const taiViec = useCallback(() => { layViecCanLam().then(setViec).catch(() => undefined) }, [])
  useEffect(taiViec, [taiViec])
  const doiTab = (t: Tab) => { setTab(t); ganThamSo({ tab: t === 'cham' ? 'cham' : null }) }
  return (
    <div className="sdt-review-page">
      <PageHead crumbs={['Cần xử lý']} title="Cần xử lý" sub="Bài chờ cô duyệt thì em chưa đi tiếp được, nên duyệt trước. Chỉ báo chờ chấm là bài em đã nộp mà cô chưa chấm mức (hoặc em vừa nộp lại)." />
      <div className="mb-4"><Tabs value={tab} onChange={doiTab} tabs={[
        { id: 'duyet', nhan: `Duyệt bài${viec ? ` (${viec.cho_duyet.length})` : ''}` },
        { id: 'cham', nhan: `Chờ chấm${viec ? ` (${viec.cho_cham.length})` : ''}` },
      ]} /></div>
      {tab === 'duyet' ? <HangDuyet sauKhiDuyet={taiViec} /> : <HangCham viec={viec} />}
    </div>
  )
}

function HangDuyet({ sauKhiDuyet }: { sauKhiDuyet: () => void }) {
  const { d } = useApp()
  const [hang, setHang] = useState<BaiChoDuyet[] | null>(null); const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [nx, setNx] = useState<Record<string, string>>({}); const [loi, setLoi] = useState('')
  const tai = useCallback(() => { layHangChoDuyet().then((x) => setHang(x.hang)).catch((e: Error) => setLoi(e.message)); layDanhMuc().then((x) => setDm(x.nv)).catch(() => undefined) }, [])
  useEffect(tai, [tai])
  const quyet = async (id: string, q: 'DA_DUYET' | 'CAN_SUA') => {
    setLoi('')
    try { await duyetBai(id, q, nx[id] ?? ''); d({ kieu: 'TOAST', noi_dung: q === 'DA_DUYET' ? 'Đã duyệt.' : 'Đã gửi yêu cầu sửa.' }); tai(); sauKhiDuyet(); baoViecDoi() } catch (e) { setLoi((e as Error).message) }
  }
  return <>
    {loi && <p role="alert" className="mb-3 text-sm text-rose-700">{loi}</p>}
    {!hang ? <Trong>Đang tải…</Trong> : hang.length === 0 ? <Trong>Không có bài nào chờ duyệt.</Trong> : (
      <div className="space-y-4">{hang.map((b) => { const n = dm.find((x) => x.ma === b.ma_nv); return n && (
        <Card key={b.id} title={`${b.ho_ten} · ${n.ma} ${n.ten}`} sub={`${b.thay_the_cho ? 'nộp lại' : 'nộp lần đầu'} · ${new Date(b.thoi_diem).toLocaleString('vi-VN')}`}>
          <BaiNopXem nv={n} du_lieu={b.du_lieu} anh={b.anh} />
          <label className="mt-4 block text-[12.5px] font-semibold text-ink">Nhận xét (bắt buộc khi yêu cầu sửa)
            <textarea rows={2} value={nx[b.id] ?? ''} onChange={(e) => setNx((x) => ({ ...x, [b.id]: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-[13.5px] font-normal" /></label>
          <div className="mt-3 flex justify-end gap-2"><Nut bien="vang" onClick={() => quyet(b.id, 'CAN_SUA')}>Yêu cầu sửa</Nut><Nut bien="duyet" onClick={() => quyet(b.id, 'DA_DUYET')}>{b.ma_nv === 'NV07' ? 'Đủ điều kiện thử tải' : 'Duyệt'}</Nut></div>
        </Card>) })}</div>)}
  </>
}

function HangCham({ viec }: { viec: ViecCanLam | null }) {
  const { d } = useApp()
  const theoEm = useMemo(() => {
    const m = new Map<string, { ho_ten: string; ds: ViecCanLam['cho_cham'] }>()
    for (const c of viec?.cho_cham ?? []) { const x = m.get(c.ma_hs) ?? { ho_ten: c.ho_ten, ds: [] }; x.ds.push(c); m.set(c.ma_hs, x) }
    return [...m.entries()]
  }, [viec])
  const mo = (ma: string, cb?: string) => d({ kieu: 'DOI_MAN_HINH', man_hinh: 'L', tham_so: { em: ma, tab: 'cham', ...(cb ? { cb } : {}) } })
  if (!viec) return <Trong>Đang tải…</Trong>
  if (!theoEm.length) return <Trong>Không có chỉ báo nào chờ chấm.</Trong>
  return (
    <Card pad={false}>
      <ul className="divide-y divide-line">
        {theoEm.map(([ma, x]) => (
          <li key={ma} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <button type="button" onClick={() => mo(ma)} className="min-w-44 text-left text-[13.5px] font-semibold text-ink hover:underline">{x.ho_ten}<span className="block text-[11.5px] font-normal text-ink-mute">{x.ds.length} chỉ báo</span></button>
            <div className="flex flex-1 flex-wrap gap-1.5">
              {x.ds.map((c) => (
                <button key={c.chi_bao} type="button" onClick={() => mo(ma, c.chi_bao)} title={`${c.chi_bao} · ${tenChiBao(c.chi_bao)} (${c.ma_nv})${c.cham_lai ? ' · em nộp lại sau lần chấm trước' : ''}`}
                  className="flex min-h-9 items-center gap-1 rounded-full bg-amber-50 px-3 text-[12px] font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100">
                  {c.chi_bao}<span className="font-normal text-amber-800/80">· {c.ma_nv}</span>{c.cham_lai && <Chip tone="slate">chấm lại</Chip>}
                </button>))}
            </div>
            <Nut nho onClick={() => mo(ma, x.ds[0].chi_bao)}>Chấm<ChevronRight size={14} /></Nut>
          </li>))}
      </ul>
    </Card>
  )
}
