import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowRight, CheckCheck, Flag, ListChecks, Route } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Nut, Trong } from '../components/ui/Ui'
import { useApp, type ManHinh } from '../lib/store'
import { baoViecDoi, ghiMoBai, layViecCanLam, type ViecCanLam } from '../data/nv'

/** G19 — trang mặc định của giáo viên: việc cần làm ở lớp đang chọn, mỗi ô dẫn thẳng tới chỗ xử lý. */
export function ManT_HomNay() {
  const { d } = useApp()
  const [v, setV] = useState<ViecCanLam | null>(null)
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  const tai = useCallback(() => { layViecCanLam().then(setV).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])
  const di = (man: ManHinh, tham_so?: Record<string, string>) => d({ kieu: 'DOI_MAN_HINH', man_hinh: man, tham_so })

  const chamTheoEm = useMemo(() => {
    const m = new Map<string, { ho_ten: string; so: number }>()
    for (const c of v?.cho_cham ?? []) { const x = m.get(c.ma_hs) ?? { ho_ten: c.ho_ten, so: 0 }; x.so++; m.set(c.ma_hs, x) }
    return [...m.entries()]
  }, [v])

  if (!v) return <><PageHead crumbs={['Hôm nay']} title="Hôm nay" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>

  const chotToiLuc = v.chot.filter((c) => c.so_toi_luc > 0)
  const khongCoViec = !v.cho_duyet.length && !v.cho_cham.length && !chotToiLuc.length
  const moTiep = async () => {
    if (!v.bai_mo.tiep) return
    setDang(true); setLoi('')
    try { await ghiMoBai(v.bai_mo.tiep.ma, true); d({ kieu: 'TOAST', noi_dung: `Đã mở ${v.bai_mo.tiep.ma} cho lớp.` }); tai(); baoViecDoi() } catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }

  return (
    <div className="sdt-today-page">
      <PageHead crumbs={['Hôm nay']} title={`Hôm nay ở ${v.lop.ten}`}
        sub={`${v.si_so} học sinh · ${v.lop.che_do === 'DOI_CHUNG' ? 'lớp đối chứng' : 'lớp thực nghiệm'}. Việc nào chặn học sinh đi tiếp được xếp trước.`} />
      {loi && <p role="alert" className="mb-3 text-sm text-rose-700">{loi}</p>}
      {khongCoViec && <div className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-900">Không có việc tồn đọng: chưa có bài chờ duyệt, chỉ báo chờ chấm hay chốt nào tới lúc.</div>}

      <div className="grid gap-4 lg:grid-cols-2">
        <OViec icon={<CheckCheck size={18} />} tieuDe="Bài chờ duyệt" so={v.cho_duyet.length} gap
          moTa="Em chưa đi tiếp được cho tới khi cô duyệt."
          hanhDong={v.cho_duyet.length ? <Nut bien="chinh" nho onClick={() => di('M')}>Duyệt ngay<ArrowRight size={14} /></Nut> : undefined}>
          {v.cho_duyet.length === 0 ? <p className="text-[12.5px] text-ink-mute">Không có bài nào.</p> : (
            <ul className="space-y-1 text-[13px]">{v.cho_duyet.slice(0, 5).map((b) => <li key={b.id}><b>{b.ho_ten}</b> · {b.ma_nv}{b.nop_lai && <span className="text-ink-soft"> (nộp lại)</span>}</li>)}
              {v.cho_duyet.length > 5 && <li className="text-ink-soft">và {v.cho_duyet.length - 5} bài nữa</li>}</ul>)}
        </OViec>

        <OViec icon={<ListChecks size={18} />} tieuDe="Chỉ báo chờ chấm" so={v.cho_cham.length}
          moTa="Bài em đã nộp mà cô chưa chấm mức. Điểm chặng và gợi ý nhánh cần các mức này."
          hanhDong={v.cho_cham.length ? <Nut nho onClick={() => di('M', { tab: 'cham' })}>Xem hàng chấm<ArrowRight size={14} /></Nut> : undefined}>
          {chamTheoEm.length === 0 ? <p className="text-[12.5px] text-ink-mute">Không có chỉ báo nào.</p> : (
            <ul className="flex flex-wrap gap-1.5">{chamTheoEm.slice(0, 8).map(([ma, x]) => (
              <li key={ma}><button type="button" onClick={() => di('L', { em: ma, tab: 'cham' })} className="min-h-9 rounded-full bg-amber-50 px-3 text-[12px] font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100">{x.ho_ten} · {x.so}</button></li>))}
              {chamTheoEm.length > 8 && <li className="self-center text-[12px] text-ink-soft">và {chamTheoEm.length - 8} em nữa</li>}</ul>)}
        </OViec>

        {v.ap_dung_chot && (
          <OViec icon={<Flag size={18} />} tieuDe="Chốt tới lúc" so={chotToiLuc.length}
            moTa="Em đã nộp nhiệm vụ cuối của chặng nhưng chưa được chốt; chốt xong em mới vào chặng sau.">
            {chotToiLuc.length === 0 ? <p className="text-[12.5px] text-ink-mute">Chưa có chốt nào tới lúc.</p> : (
              <ul className="space-y-2">{chotToiLuc.map((c) => (
                <li key={c.chot} className="flex flex-wrap items-center gap-2 text-[13px]"><span className="flex-1"><b>{c.ten}</b><span className="block text-[11.5px] text-ink-soft">{c.so_toi_luc} em đã nộp {c.nv_moc}, chờ chốt · đã chốt {c.so_da_chot}/{v.si_so}</span></span>
                  <Nut nho bien="chinh" onClick={() => di('N', { chot: c.chot })}>Mở bảng chốt</Nut></li>))}</ul>)}
          </OViec>
        )}

        <OViec icon={<Route size={18} />} tieuDe="Bài đang mở cho lớp" so={v.bai_mo.so_dang_mo} tren={v.bai_mo.tong}
          moTa={v.bai_mo.so_dang_mo === 0 ? 'Chưa mở bài nào: học sinh vào sẽ không có bài để làm.' : 'Tới tiết học thì mở bài tiếp theo; mở trước được bài làm ở nhà.'}
          hanhDong={<Nut nho onClick={() => di('P')}>Lộ trình bài<ArrowRight size={14} /></Nut>}>
          {v.bai_mo.tiep ? (
            <div className="flex flex-wrap items-center gap-2 text-[13px]"><span className="flex-1">Tiếp theo: <b>{v.bai_mo.tiep.ma}</b> · {v.bai_mo.tiep.ten}</span>
              <Nut nho bien="chinh" disabled={dang} onClick={() => void moTiep()}>{dang ? 'Đang mở…' : `Mở ${v.bai_mo.tiep.ma}`}</Nut></div>
          ) : <p className="text-[12.5px] text-ink-mute">Đã mở hết các bài.</p>}
        </OViec>
      </div>
    </div>
  )
}

function OViec({ icon, tieuDe, so, tren, moTa, hanhDong, gap, children }: { icon: ReactNode; tieuDe: string; so: number; tren?: number; moTa: string; hanhDong?: ReactNode; gap?: boolean; children: ReactNode }) {
  return (
    <Card title={<span className="flex items-center gap-2"><span className={so && gap ? 'text-amber-700' : 'text-brand-700'}>{icon}</span>{tieuDe}<span className={`ml-1 rounded-full px-2 py-0.5 text-[12px] font-bold tabular-nums ${so ? (gap ? 'bg-amber-100 text-amber-900' : 'bg-brand-50 text-brand-800') : 'bg-slate-100 text-ink-mute'}`}>{so}{tren !== undefined ? `/${tren}` : ''}</span></span>}
      sub={moTa} action={hanhDong}>
      {children}
    </Card>
  )
}
