import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Trong } from '../components/ui/Ui'
import { CAC_TAB_HO_SO, HoSoHocSinh, type TabHoSo } from '../components/hoso/HoSoHocSinh'
import { ganThamSo, thamSo, useApp } from '../lib/store'
import { layDanhMuc, layTienDoLop, layViecCanLam, TEN_TRANG_THAI_NV, type NvDanhMuc, type TrangThaiNv, type ViecCanLam } from '../data/nv'

const KY: Record<TrangThaiNv, string> = { CHUA_NOP: '·', DA_NOP: '✓', CHO_DUYET: '⏳', DA_DUYET: '✓✓', CAN_SUA: '!' }
const MAU: Record<TrangThaiNv, string> = { CHUA_NOP: 'bg-slate-100 text-slate-400', DA_NOP: 'bg-emerald-50 text-emerald-700', CHO_DUYET: 'bg-sky-100 text-sky-800', DA_DUYET: 'bg-emerald-100 text-emerald-800', CAN_SUA: 'bg-amber-100 text-amber-800' }
const CHU_GIAI: [TrangThaiNv, string][] = [['DA_NOP', 'đã nộp'], ['DA_DUYET', 'cô đã duyệt'], ['CHO_DUYET', 'chờ duyệt'], ['CAN_SUA', 'cần sửa']]

const tiLeAi = (nv: { ho_tro: string | null }[]) => { const n = nv.filter((x) => x.ho_tro); return n.length ? `${Math.round((n.filter((x) => x.ho_tro === 'CO_HO_TRO').length / n.length) * 100)}%` : '—' }
const tabTuUrl = (): TabHoSo => { const t = thamSo().get('tab') as TabHoSo; return CAC_TAB_HO_SO.includes(t) ? t : 'tong-quan' }

/** G19 — màn "Học sinh": bảng tiến độ cả lớp; bấm một em mở hồ sơ em (tổng quan, bài nộp, chấm chỉ báo, lộ trình). */
export function ManL_TienDoLop() {
  const { s, d } = useApp()
  const [lop, setLop] = useState<Awaited<ReturnType<typeof layTienDoLop>> | null>(null)
  const [viec, setViec] = useState<ViecCanLam | null>(null)
  const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [em, setEm] = useState<string | null>(() => thamSo().get('em'))
  const [tab, setTab] = useState<TabHoSo>(tabTuUrl)
  const [moChiBao] = useState(() => thamSo().get('cb') ?? undefined)
  const [loi, setLoi] = useState('')
  const tai = useCallback(() => {
    layTienDoLop().then(setLop).catch((e: Error) => setLoi(e.message))
    layViecCanLam().then(setViec).catch(() => undefined)
    layDanhMuc().then((x) => setDm(x.nv)).catch(() => undefined)
  }, [])
  useEffect(tai, [tai])

  const viecCuaEm = useMemo(() => {
    const m = new Map<string, { duyet: number; cham: number }>()
    for (const b of viec?.cho_duyet ?? []) { const x = m.get(b.ma_hs) ?? { duyet: 0, cham: 0 }; x.duyet++; m.set(b.ma_hs, x) }
    for (const c of viec?.cho_cham ?? []) { const x = m.get(c.ma_hs) ?? { duyet: 0, cham: 0 }; x.cham++; m.set(c.ma_hs, x) }
    return m
  }, [viec])

  const chonEm = (ma: string | null, t: TabHoSo = 'tong-quan') => {
    setEm(ma); setTab(t); ganThamSo({ em: ma, tab: ma ? t : null, cb: null }, true); window.scrollTo({ top: 0 })
    if (!ma) tai()
  }
  const doiTab = (t: TabHoSo) => { setTab(t); ganThamSo({ tab: t, cb: null }) }

  if (!lop) return <><PageHead crumbs={['Học sinh']} title="Học sinh" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>

  if (em) return (
    <div className="sdt-progress-page">
      <HoSoHocSinh ma={em} ds={lop.hoc_sinh} dm={dm} tab={tab} moChiBao={moChiBao} doiEm={(m) => chonEm(m, tab)} doiTab={doiTab} dong={() => chonEm(null)} />
    </div>
  )

  const nghienCuu = s.che_do_nghien_cuu
  const soMo = lop.nv.filter((n) => n.mo).length

  return (
    <div className="sdt-progress-page">
      <PageHead crumbs={['Học sinh']} title="Học sinh" sub="Tiến độ cả lớp theo nhiệm vụ. Bấm vào một em để xem bài nộp, chấm chỉ báo và giao lộ trình." />
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-line bg-white px-4 py-3 text-[13px]">
        <span className="text-ink-soft">Đang mở cho lớp <b className="text-ink">{soMo}/{lop.nv.length}</b> bài{viec?.bai_mo.tiep ? <> · bài tiếp theo <b className="text-ink">{viec.bai_mo.tiep.ma}</b></> : null}</span>
        <button type="button" onClick={() => d({ kieu: 'DOI_MAN_HINH', man_hinh: 'P' })} className="ml-auto flex min-h-11 items-center gap-1 rounded-full px-3 font-semibold text-brand-700 hover:bg-brand-50">Mở bài ở Lộ trình bài<ArrowRight size={15} /></button>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] text-ink-soft" aria-label="Chú giải">
        {CHU_GIAI.map(([t, nhan]) => <span key={t} className="flex items-center gap-1"><span className={`inline-grid h-5 w-5 place-items-center rounded text-[10px] font-bold ${MAU[t]}`}>{KY[t]}</span>{nhan}</span>)}
        <span className="flex items-center gap-1"><span className="inline-block h-5 w-5 rounded ring-2 ring-[#7a5bd0]/60" />có gợi ý hệ thống</span>
        <span>* cần cô duyệt · số mờ: bài chưa mở</span>
      </div>
      <Card pad={false}>
        <div className="overflow-x-auto">
          <table className="sdt-progress-table w-full min-w-[820px] text-[12.5px]">
            <thead><tr className="border-b border-line text-left text-ink-soft">
              <th className="px-3 py-2 font-semibold">Học sinh</th>
              <th className="px-2 py-2 font-semibold" title="Bài chờ duyệt và chỉ báo chờ chấm của em">Cần xử lý</th>
              {lop.nv.map((n) => <th key={n.ma} title={`${n.ten}${n.mo ? '' : ' (chưa mở cho lớp)'}`} className={`px-1 py-2 text-center font-semibold ${n.mo ? '' : 'text-ink-mute/60'}`}>{n.ma.replace('NV', '')}{n.can_gv_duyet && <span title="Cần cô duyệt"> *</span>}</th>)}
              {nghienCuu && <><th className="px-2 py-2 font-semibold" title="Tỉ lệ phần đã nộp có xem gợi ý hệ thống">Có gợi ý</th><th className="px-2 py-2 font-semibold" title="Mức mở gợi ý ban đầu theo khảo sát">Mức gợi ý</th></>}
            </tr></thead>
            <tbody>
              {lop.hoc_sinh.map((h) => { const v = viecCuaEm.get(h.ma); return (
                <tr key={h.ma} onClick={() => chonEm(h.ma, v?.cham ? 'cham' : 'tong-quan')} className="cursor-pointer border-b border-line/70 hover:bg-slate-50">
                  <td className="px-3 py-2 font-medium text-ink"><button type="button" className="text-left hover:underline" onClick={(e) => { e.stopPropagation(); chonEm(h.ma) }}>{h.ho_ten}</button></td>
                  <td className="px-2 py-2 whitespace-nowrap">
                    {v?.duyet ? <span className="mr-1 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800" title="Bài chờ duyệt">{v.duyet} duyệt</span> : null}
                    {v?.cham ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800" title="Chỉ báo chờ chấm">{v.cham} chấm</span> : null}
                    {!v && <span className="text-ink-mute">—</span>}
                  </td>
                  {h.nv.map((x) => <td key={x.ma} className="px-1 py-1.5 text-center"><span title={`${x.ma}: ${TEN_TRANG_THAI_NV[x.trang_thai].nhan}${x.ho_tro === 'CO_HO_TRO' ? ' · có gợi ý' : ''}`} className={`inline-grid h-7 w-7 place-items-center rounded-md text-[11px] font-bold ${MAU[x.trang_thai]} ${x.ho_tro === 'CO_HO_TRO' ? 'ring-2 ring-[#7a5bd0]/60' : ''}`}>{KY[x.trang_thai]}</span></td>)}
                  {nghienCuu && <><td className="px-2 py-2 tabular-nums text-ink-soft">{tiLeAi(h.nv)}</td>
                    <td className="px-2 py-2 text-ink-soft">{h.khao_sat ? ({ NHIEU: 'sớm', VUA: 'vừa', IT: 'muộn' } as const)[h.khao_sat.muc] : 'chưa KS'}</td></>}
                </tr>) })}
            </tbody>
          </table>
        </div>
      </Card>
      {!nghienCuu && <p className="mt-2 text-[11.5px] text-ink-soft">Bật "Chế độ nghiên cứu" ở menu tài khoản để xem thêm cột tỉ lệ có gợi ý và mức gợi ý theo khảo sát.</p>}
    </div>
  )
}
