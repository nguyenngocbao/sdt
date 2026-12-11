import { useEffect, useMemo, useState } from 'react'
import { Trong } from '../components/ui/Ui'
import { layTongQuan, tenBaiHs, type TongQuan } from '../data/nv'
import { layHoSoCuaToi, type HoSo } from '../components/hoso/hoSo'
import { CHI_BAO_NV } from '../data/nv'
import { TEN_NGAN } from '../data/khbd'
import { so } from '../data/chot'

/** Hợp phần A–D gọi bằng lời thường cho học sinh. */
const TEN_THUONG: Record<string, string> = { A: 'Hiểu vấn đề', B: 'Tìm hiểu, ý tưởng', C: 'Chọn và làm cầu', D: 'Thử và cải tiến' }

/**
 * G21 — "Kết quả của em" (Màn 6 của bản thiết kế): chỉ để xem. Điểm từng phần, Cô nhận xét (các mục cô đã chấm), Em đã đi tới đâu.
 * Việc cần làm (bài luyện thêm, cần để ý) nằm ở màn Bài học.
 */
export function ManJ_TongQuan() {
  const [t, setT] = useState<TongQuan | null>(null); const [loi, setLoi] = useState('')
  const [hs, setHs] = useState<HoSo | null>(null)
  useEffect(() => { layTongQuan().then(setT).catch((e: Error) => setLoi(e.message)); layHoSoCuaToi().then(setHs).catch(() => undefined) }, [])
  const daCham = useMemo(() => (hs?.chi_bao ?? [])
    .filter((o) => (o.trang_thai === 'DOC_LAP' || o.trang_thai === 'CO_HO_TRO') && o.muc !== null)
    .sort((a, b) => b.ma_nv.localeCompare(a.ma_nv) || a.chi_bao.localeCompare(b.chi_bao)), [hs])
  if (!t) return <><h1 className="hs-h1">Kết quả <em>của em</em></h1>{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>
  const diemPhan = (n: number) => t.diem?.chang.find((c) => c.so === n)

  return (
    <>
      <h1 className="hs-h1">Kết quả <em>của em</em></h1>

      <section className="hs-card overflow-hidden">
        <div className="hs-ch"><h2 className="hs-h2">Điểm từng phần</h2></div>
        <div className="hs-ks">
          {[1, 2, 3, 4].map((n) => <div key={n} className="hs-k"><span className="hs-t3">Phần {n}</span>{diemPhan(n) ? <b>{so(diemPhan(n)!.diem)}</b> : <span className="hs-k-chua">Chưa có điểm</span>}</div>)}
        </div>
        <p className="hs-t3 px-[18px] py-3 md:px-[22px]">Mỗi phần tối đa 2,5 điểm, hiện khi thầy cô xem xong phần đó. Xin gợi ý không bị trừ điểm.</p>
      </section>

      <div className="hs-cols is-kq">
      <section className="hs-card overflow-hidden">
        <div className="hs-ch"><h2 className="hs-h2">Thầy cô nhận xét</h2></div>
        {!hs ? <p className="hs-body">Đang tải…</p> : daCham.length === 0 ? <p className="hs-body">Thầy cô chưa chấm bài nào của em. Khi có bài được chấm, nhận xét sẽ hiện ở đây.</p> : (
          <ul>{daCham.map((o) => (
            <li key={o.chi_bao} className="hs-li" style={{ alignItems: 'flex-start' }}>
              <span className={`hs-pill flex-none ${o.muc! >= 3 ? 'xanh' : 'vang'}`}>Mức {o.muc}/4</span>
              <span className="min-w-0 flex-1"><span className="ten block">{TEN_NGAN[o.chi_bao] ?? o.chi_bao}</span>
                <span className="hs-t3 block">{tenBaiHs(CHI_BAO_NV[o.chi_bao] ?? o.ma_nv)}{o.li_do ? `, “${o.li_do}”` : ''}</span></span>
            </li>))}</ul>)}
      </section>

      <section className="hs-card hs-td overflow-hidden">
        <div className="hs-ch"><h2 className="hs-h2">Em đã đi tới đâu</h2></div>
        {t.truc.every((x) => x.tien_do === 0) ? <p className="hs-body">Em chưa làm xong bài nào. Làm xong bài đầu, phần này sẽ bắt đầu đầy lên.</p> : <>
        <div className="pb-1 pt-2.5">
          {t.truc.map((x) => (
            <div key={x.ma} className="hs-pb">
              <span>{TEN_THUONG[x.ma] ?? x.ten}</span>
              <div className="hs-bar" role="progressbar" aria-valuenow={Math.round(x.tien_do * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={TEN_THUONG[x.ma] ?? x.ten}><i style={{ width: `${Math.round(x.tien_do * 100)}%` }} /></div>
              <span className="hs-pct">{Math.round(x.tien_do * 100)}%</span>
            </div>))}
        </div>
        <p className="hs-t3 px-[18px] pb-4 pt-1.5 md:px-[22px]">Đây không phải điểm số, chỉ để em thấy mình đã đi tới đâu.</p>
        </>}
      </section>
      </div>
    </>
  )
}
