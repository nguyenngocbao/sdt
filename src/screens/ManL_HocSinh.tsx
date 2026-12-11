import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Trong } from '../components/ui/Ui'
import { CAC_TAB_HO_SO, HoSoHocSinh, type TabHoSo } from '../components/hoso/HoSoHocSinh'
import { ganThamSo, thamSo, useApp } from '../lib/store'
import { layBangHocSinh, layDanhMuc, SU_KIEN_VIEC_DOI, type HsTrongBang, type NvDanhMuc } from '../data/nv'
import { so } from '../data/chot'

/** G20 — Màn 6 của bản thiết kế: bảng cả lớp (đã làm, điểm từng phần, cô cần) và hồ sơ em ở cột phải 440px. URL: ?em=HS…&tab=… */
export function ManL_HocSinh() {
  const { d } = useApp()
  const [x, setX] = useState<{ tong_bai: number; hoc_sinh: HsTrongBang[] } | null>(null)
  const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [em, setEm] = useState<string | null>(() => thamSo().get('em'))
  const [tab, setTab] = useState<TabHoSo>(() => { const t = thamSo().get('tab') as TabHoSo; return CAC_TAB_HO_SO.includes(t) ? t : 'tong-quan' })
  const [tim, setTim] = useState('')
  const [loi, setLoi] = useState('')
  const tai = useCallback(() => { layBangHocSinh().then(setX).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(() => { tai(); layDanhMuc().then((r) => setDm(r.nv)).catch(() => undefined) }, [tai])
  useEffect(() => { window.addEventListener(SU_KIEN_VIEC_DOI, tai); return () => window.removeEventListener(SU_KIEN_VIEC_DOI, tai) }, [tai])

  const chonEm = (m: string | null) => { setEm(m); ganThamSo({ em: m, tab: m ? tab : null }) }
  const doiTab = (t: TabHoSo) => { setTab(t); ganThamSo({ tab: t }) }
  const moBai = (h: HsTrongBang) => { const ma = h.duyet[0] ?? h.cham[0]?.ma_nv; if (ma) d({ kieu: 'DOI_MAN_HINH', man_hinh: 'P', tham_so: { bai: ma, em: h.ma } }) }

  if (!x) return loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>
  const ds = x.hoc_sinh.filter((h) => !tim.trim() || h.ho_ten.toLowerCase().includes(tim.trim().toLowerCase()))
  const emChon = x.hoc_sinh.find((h) => h.ma === em) ?? null
  if (x.hoc_sinh.length === 0) return <Trong>Lớp chưa có học sinh. Thêm học sinh ở Cài đặt lớp.</Trong>

  return (
    <div className={`grid items-start gap-[22px] ${emChon ? 'lg:grid-cols-[minmax(0,1fr)_440px]' : ''}`}>
      <div className={`grid gap-3.5 ${emChon ? 'hidden lg:grid' : ''}`}>
        <label className="w-full max-w-[260px]"><span className="sr-only">Tìm tên em</span><input id="tim-hoc-sinh" className="gv-input" value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm tên em" /></label>
        <div className="gv-card overflow-x-auto">
          <table className="gv-table is-gon min-w-[500px]">
            <thead><tr><th>Em</th><th>Đã làm</th>{[1, 2, 3, 4].map((p) => <th key={p} className="so" title={`Điểm Phần ${p}, tối đa 2,5`}>P{p}</th>)}<th className="so" title="Điểm cả bài, thang 10; có khi đã chấm đủ">Cả bài</th><th>Cần làm</th></tr></thead>
            <tbody>{ds.map((h) => {
              const can = h.duyet.length + h.cham.length
              return (
                <tr key={h.ma} onClick={() => chonEm(h.ma)} className="cursor-pointer hover:bg-[#f8fbf5]" style={em === h.ma ? { background: '#edf6e7' } : undefined}>
                  <td><button type="button" className="text-left font-bold hover:underline" onClick={(e) => { e.stopPropagation(); chonEm(h.ma) }}>{h.ho_ten}</button></td>
                  <td className="tabular-nums">{h.da_lam}/{x.tong_bai}</td>
                  {h.diem.chang.map((c) => <td key={c.so} className={`so ${c.so_da_cham ? '' : 'gv-t2'}`}>{c.so_da_cham ? so(c.diem) : '–'}</td>)}
                  <td className={`so ${h.diem.diem_chu_de === null ? 'gv-t2' : 'font-bold'}`}>{h.diem.diem_chu_de === null ? '–' : so(h.diem.diem_chu_de)}</td>
                  <td>{can ? <button type="button" className="gv-pill vang hover:underline" onClick={(e) => { e.stopPropagation(); moBai(h) }}>{h.duyet.length ? `duyệt ${h.duyet.length}` : `chấm ${h.cham.length}`}</button> : <span className="gv-t2">–</span>}</td>
                </tr>)
            })}</tbody>
          </table>
        </div>
      </div>
      {emChon && <div className="grid gap-3">
        <button type="button" onClick={() => chonEm(null)} className="gv-back lg:hidden"><ArrowLeft size={16} />Danh sách</button>
        <HoSoHocSinh em={emChon} ds={x.hoc_sinh} dm={dm} tab={tab} doiEm={chonEm} doiTab={doiTab} dong={() => chonEm(null)} />
      </div>}
    </div>
  )
}
