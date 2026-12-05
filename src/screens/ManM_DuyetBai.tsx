import { useCallback, useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Nut, Trong } from '../components/ui/Ui'
import { BaiNopXem } from '../components/nv/BaiNopXem'
import { duyetBai, layDanhMuc, layHangChoDuyet, type BaiChoDuyet, type NvDanhMuc } from '../data/nv'
import { CongBoNv03 } from '../components/nv/CongBoNv03'
import { useApp } from '../lib/store'

export function ManM_DuyetBai() {
  const { d } = useApp()
  const [hang, setHang] = useState<BaiChoDuyet[] | null>(null); const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [nx, setNx] = useState<Record<string, string>>({}); const [loi, setLoi] = useState('')
  const tai = useCallback(() => { layHangChoDuyet().then((x) => setHang(x.hang)).catch((e: Error) => setLoi(e.message)); layDanhMuc().then((x) => setDm(x.nv)).catch(() => undefined) }, [])
  useEffect(tai, [tai])
  const quyet = async (id: string, q: 'DA_DUYET' | 'CAN_SUA') => {
    setLoi('')
    try { await duyetBai(id, q, nx[id] ?? ''); d({ kieu: 'TOAST', noi_dung: q === 'DA_DUYET' ? 'Đã duyệt.' : 'Đã gửi yêu cầu sửa.' }); tai() } catch (e) { setLoi((e as Error).message) }
  }
  return (
    <div className="sdt-review-page">
      <PageHead crumbs={['Lớp', 'Duyệt bài']} title="Việc cần duyệt" sub="NV06 (bản vẽ), NV07 (đủ điều kiện thử tải), NV10 (kế hoạch vòng 2), NV11A (bản vẽ cải tiến). Duyệt xong, bước sau của học sinh mới mở." />
      <div className="mb-4"><CongBoNv03 /></div>
      {loi && <p role="alert" className="mb-3 text-sm text-rose-700">{loi}</p>}
      {!hang ? <Trong>Đang tải…</Trong> : hang.length === 0 ? <Trong>Không có bài nào chờ duyệt.</Trong> : (
        <div className="space-y-4">{hang.map((b) => { const n = dm.find((x) => x.ma === b.ma_nv); return n && (
          <Card key={b.id} title={`${b.ho_ten} · ${n.ma} ${n.ten}`} sub={`${b.thay_the_cho ? 'nộp lại' : 'nộp lần đầu'} · ${new Date(b.thoi_diem).toLocaleString('vi-VN')}`}>
            <BaiNopXem nv={n} du_lieu={b.du_lieu} anh={b.anh} />
            <label className="mt-4 block text-[12.5px] font-semibold text-ink">Nhận xét (bắt buộc khi yêu cầu sửa)
              <textarea rows={2} value={nx[b.id] ?? ''} onChange={(e) => setNx((x) => ({ ...x, [b.id]: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-[13.5px] font-normal" /></label>
            <div className="mt-3 flex justify-end gap-2"><Nut bien="vang" onClick={() => quyet(b.id, 'CAN_SUA')}>Yêu cầu sửa</Nut><Nut bien="duyet" onClick={() => quyet(b.id, 'DA_DUYET')}>{b.ma_nv === 'NV07' ? 'Đủ điều kiện thử tải' : 'Duyệt'}</Nut></div>
          </Card>) })}</div>)}
    </div>
  )
}
