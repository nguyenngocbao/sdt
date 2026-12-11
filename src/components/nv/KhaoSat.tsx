import { useEffect, useRef, useState } from 'react'
import { Trong } from '../ui/Ui'
import { useApp } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { layKhaoSat, nopKhaoSat, type KhaoSatDe } from '../../data/nv'

const anhCau = new URL('../../assets/cau-giay.webp', import.meta.url).href
const CHU = ['A', 'B', 'C', 'D', 'E']

type Tin = { ai: 'bot' | 'em'; chu: string; hoi?: boolean }
const tenGoi = (ho_ten: string) => ho_ten.split(' ').slice(-2).join(' ')
const GIAM_CHUYEN_DONG = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const CHO = () => (GIAM_CHUYEN_DONG() ? 0 : 650)

/**
 * Khảo sát đầu vào dạng trò chuyện (G24, bản thiết kế “trò chuyện, đáp án theo từng câu”): 5 câu, mỗi câu 4 đáp án viết riêng.
 * “Bạn đồng hành” hỏi bằng bong bóng; em chọn một đáp án ở khung dưới rồi Gửi; câu trả lời thành bong bóng của em. Làm một lần trước bài đầu.
 * Điểm ngầm của đáp án nằm ở máy chủ (không có trong dữ liệu gửi xuống). Kết quả chỉ để chọn mức gợi ý ban đầu.
 */
export function KhaoSat({ xong }: { xong: () => void }) {
  const { d } = useApp()
  const { user } = useAuth()
  const [de, setDe] = useState<KhaoSatDe | null>(null)
  const [tin, setTin] = useState<Tin[]>([])
  const [go, setGo] = useState(true)
  const [buoc, setBuoc] = useState(0)
  const [chon, setChon] = useState<number | null>(null)
  const [tl, setTl] = useState<Record<string, number>>({})
  const [het, setHet] = useState(false)
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  const cuoi = useRef<HTMLDivElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const [cao, setCao] = useState(0)
  const batDau = useRef(false)
  const con = useRef(true)

  useEffect(() => { layKhaoSat().then(setDe).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(() => { d({ kieu: 'TOAN_MAN', che_do: 'khao_sat' }); return () => d({ kieu: 'TOAN_MAN', che_do: null }) }, [d])
  useEffect(() => { con.current = true; return () => { con.current = false } }, [])
  useEffect(() => { setCao(dock.current && getComputedStyle(dock.current).position === 'fixed' ? dock.current.offsetHeight : 0) }, [tin, go, het, chon])
  useEffect(() => { cuoi.current?.scrollIntoView({ block: 'end', behavior: GIAM_CHUYEN_DONG() ? 'auto' : 'smooth' }) }, [tin, go, het, cao])

  const sau = (ms: number, f: () => void) => { window.setTimeout(() => { if (con.current) f() }, ms) }
  /** Bot “gõ” rồi mới hiện tin kế tiếp. */
  const noi = (t: Tin[], roi?: () => void) => {
    setGo(true)
    sau(CHO(), () => { setTin((x) => [...x, t[0]]); if (t.length > 1) noi(t.slice(1), roi); else { setGo(false); roi?.() } })
  }
  const tong = de?.cau.length ?? 5
  const hoi = (i: number, d0: KhaoSatDe) => ({ ai: 'bot' as const, hoi: true, chu: `Câu ${i + 1}/${tong}. ${d0.cau[i].nd}` })

  // Lời chào rồi câu 1
  useEffect(() => {
    if (!de || batDau.current) return
    batDau.current = true
    const ten = tenGoi(user?.ho_ten ?? '')
    noi([{ ai: 'bot', chu: `Chào ${ten || 'em'}! Trước khi vào bài, mình hỏi nhanh ${de.cau.length} câu nhé. Không có đúng sai đâu, em cứ chọn đáp án giống mình nhất.` }, hoi(0, de)])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [de])

  if (!de) return <Trong>{loi || 'Đang tải khảo sát…'}</Trong>
  const cau = de.cau[buoc]

  const gui = async () => {
    if (chon === null || go || dang) return
    const moi = { ...tl, [cau.id]: chon }
    setTl(moi); setTin((x) => [...x, { ai: 'em', chu: cau.dap_an[chon] }]); setChon(null)
    if (buoc + 1 < de.cau.length) { setBuoc(buoc + 1); noi([hoi(buoc + 1, de)]); return }
    setDang(true); setLoi('')
    try { await nopKhaoSat(moi); noi([{ ai: 'bot', chu: `Cảm ơn ${tenGoi(user?.ho_ten ?? '') || 'em'}! Mình biết em một chút rồi. Vào bài học thôi.` }], () => setHet(true)) }
    catch (e) { setLoi((e as Error).message); setTin((x) => x.slice(0, -1)); setTl((x) => { const y = { ...x }; delete y[cau.id]; return y }); setChon(chon) }
    finally { setDang(false) }
  }

  const daXong = het ? tong : buoc
  return (
    <div className="hs-ksat">
      <aside className="hs-ksat-ben" aria-hidden>
        <img src={anhCau} alt="" />
        <div className="hs-ksat-ben-in">
          <p className="hs-ksat-nhan">Trước bài đầu tiên</p>
          <p className="hs-ksat-tieu">Vài câu để thầy cô hiểu em hơn</p>
          <p className="hs-t2">Không có đúng sai, không tính điểm. Em chọn đáp án giống mình nhất.</p>
          <div className="hs-ksat-tien"><span>{het ? 'Xong' : `Câu ${buoc + 1} trên ${tong}`}</span>
            <ol>{Array.from({ length: tong }, (_, i) => <li key={i} className={i < daXong ? 'xong' : i === buoc && !het ? 'nay' : ''} />)}</ol></div>
        </div>
      </aside>
      <div className="hs-ksat-chinh">
      <div className="hs-chat" role="log" aria-live="polite" aria-label="Cuộc trò chuyện khảo sát">
        {tin.map((t, i) => t.ai === 'bot'
          ? <div key={i} className="hs-hang"><div className={`hs-avt ${tin[i - 1]?.ai === 'bot' ? 'is-an' : ''}`} aria-hidden /><div className={`hs-bong ${t.hoi ? 'is-hoi' : ''}`}>{t.chu}</div></div>
          : <div key={i} className="hs-hang is-em"><div className="hs-bong is-em">{t.chu}</div></div>)}
        {go && <div className="hs-hang" aria-hidden><div className={`hs-avt ${tin[tin.length - 1]?.ai === 'bot' ? 'is-an' : ''}`} /><div className="hs-bong hs-go"><i /><i /><i /></div></div>}
        <div ref={cuoi} style={{ height: cao }} aria-hidden />
      </div>
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
      <div className="hs-dock is-chat" ref={dock}>
        {het ? <>
          <button type="button" className="hs-btn" onClick={xong}>Vào bài học →</button>
          <p className="hs-t3 text-center">Em có thể cuộn lên xem lại câu trả lời</p>
        </> : <>
          <fieldset className="hs-dapan" disabled={go || dang}>
            <legend className="sr-only">Đáp án câu {buoc + 1}</legend>
            {cau.dap_an.map((t, i) => (
              <label key={`${cau.id}-${i}`} className={chon === i ? 'on' : ''}>
                <input type="radio" name={cau.id} className="sr-only" checked={chon === i} onChange={() => setChon(i)} /><b aria-hidden>{CHU[i]}</b><span>{t}</span>
              </label>))}
          </fieldset>
          <div className="hs-ksat-gui">
            <p className="hs-t3">{chon === null ? 'Chọn một đáp án để gửi' : 'Bấm Gửi để sang câu tiếp'}</p>
            <button type="button" className={`hs-btn ${chon === null || go ? 'is-off' : ''}`} disabled={chon === null || go || dang} onClick={() => void gui()}>{dang ? 'Đang gửi…' : 'Gửi'}</button>
          </div>
        </>}
      </div>
      </div>
    </div>
  )
}
