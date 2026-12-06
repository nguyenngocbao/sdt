import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Trong } from '../components/ui/Ui'
import { useApp, type ManHinh } from '../lib/store'
import { baoViecDoi, ghiMoBai, layMoBai, layViecCanLam, tenBai, TEN_KET_QUA, TEN_PHAN, type DuLieuMoBai, type ViecCanLam } from '../data/nv'

interface Viec { tieu_de: string; mo_ta: string; nut: string; lam: () => void }

/** G20 — màn đầu khi vào một lớp: lớp đang ở phần nào, một việc tiếp theo, số việc chờ, bài đang mở. */
export function ManO_TongQuanLop() {
  const { d } = useApp()
  const [mb, setMb] = useState<DuLieuMoBai | null>(null)
  const [v, setV] = useState<ViecCanLam | null>(null)
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  const tai = useCallback(() => {
    layMoBai().then(setMb).catch((e: Error) => setLoi(e.message))
    layViecCanLam().then(setV).catch((e: Error) => setLoi(e.message))
  }, [])
  useEffect(tai, [tai])
  const di = (man: ManHinh, tham_so?: Record<string, string>) => d({ kieu: 'DOI_MAN_HINH', man_hinh: man, tham_so })
  const moBai = async (ma: string) => {
    setDang(true); setLoi('')
    try { await ghiMoBai(ma, true); d({ kieu: 'TOAST', noi_dung: `Đã mở ${tenBai(ma)} cho lớp.` }); tai(); baoViecDoi() } catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }

  if (!mb || !v) return loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>

  const daMo = mb.bai.filter((b) => b.mo)
  const dangHoc = daMo.at(-1) ?? null
  const phanHienTai = dangHoc?.chang ?? 1
  const tiep = mb.bai.find((b) => b.ma === mb.tiep) ?? null
  const chotToiLuc = v.chot.filter((c) => c.so_toi_luc > 0)

  // Việc tiếp theo: một việc, theo thứ tự cô cần làm.
  let viec: Viec
  if (mb.si_so === 0) viec = { tieu_de: 'Thêm học sinh vào lớp', mo_ta: 'Lớp chưa có em nào. Thêm danh sách lớp rồi phát tài khoản cho em.', nut: 'Thêm học sinh', lam: () => di('F') }
  else if (!dangHoc && tiep) viec = { tieu_de: `Mở ${tenBai(tiep.ma)} cho lớp`, mo_ta: `Học sinh chỉ thấy bài cô đã mở. Bài đầu tiên: ${tiep.ten}.`, nut: `Mở ${tenBai(tiep.ma)}`, lam: () => void moBai(tiep.ma) }
  else if (v.cho_duyet.length) viec = { tieu_de: `Duyệt ${v.cho_duyet.length} bài đang chờ`, mo_ta: 'Em chưa làm tiếp được cho tới khi cô duyệt.', nut: 'Duyệt ngay', lam: () => di('P', { bai: v.cho_duyet[0].ma_nv, em: v.cho_duyet[0].ma_hs }) }
  else if (chotToiLuc.length) { const c = chotToiLuc[0]; viec = { tieu_de: `Xem ${TEN_KET_QUA[c.chot].toLowerCase()} và chọn hướng đi cho từng em`, mo_ta: `${c.so_toi_luc} em đã xong ${tenBai(c.nv_moc)}. Hệ thống đã gợi ý sẵn hướng đi; cô xem và xác nhận.`, nut: `Xem ${TEN_KET_QUA[c.chot].toLowerCase()}`, lam: () => di('P', { chot: c.chot }) } }
  else if (v.cho_cham.length) viec = { tieu_de: `Chấm ${v.cho_cham.length} mục bài đã nộp`, mo_ta: 'Điểm từng phần và gợi ý hướng đi cần các mức này.', nut: 'Chấm', lam: () => di('P', { bai: v.cho_cham[0].ma_nv, loc: 'can-co' }) }
  else if (dangHoc && tiep && dangHoc.so_da_nop >= mb.si_so) viec = { tieu_de: `Mở ${tenBai(tiep.ma)} cho tiết tới`, mo_ta: `Cả lớp đã nộp ${tenBai(dangHoc.ma)}. Bài tiếp: ${tiep.ten}.`, nut: `Mở ${tenBai(tiep.ma)}`, lam: () => void moBai(tiep.ma) }
  else if (dangHoc) viec = { tieu_de: `Lớp đang làm ${tenBai(dangHoc.ma)} · ${dangHoc.ten}`, mo_ta: `${dangHoc.so_da_nop}/${mb.si_so} em đã nộp. Chưa có việc nào cần cô.`, nut: `Xem ${tenBai(dangHoc.ma)}`, lam: () => di('P', { bai: dangHoc.ma }) }
  else viec = { tieu_de: 'Lớp đã học xong cả bài', mo_ta: 'Xem điểm từng em ở mục Học sinh.', nut: 'Xem học sinh', lam: () => di('L') }

  return (
    <div className="grid gap-[22px]">
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
      <section>
        <h2 className="gv-label mb-2">Lớp đang ở đâu</h2>
        <ol className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {[1, 2, 3, 4].map((so) => {
            const xong = !!dangHoc && so < phanHienTai, dangO = !!dangHoc && so === phanHienTai
            return (
              <li key={so} aria-current={dangO ? 'step' : undefined} className="rounded-[14px] px-4 py-3.5"
                style={xong ? { background: '#edf6e7', color: '#0f4e2d' } : dangO ? { background: '#e8f1fb', color: '#1c4f86', boxShadow: 'inset 0 0 0 2px #b9d3f0' } : { background: '#eef1ec', color: '#57685d' }}>
                <b className="text-[15px]">Phần {so}</b><span className="block text-[14px]">{TEN_PHAN[so]}</span><span className="mt-1 block text-[13px]">{xong ? '✓ xong' : dangO ? '● đang học' : 'chưa tới'}</span>
              </li>)
          })}
        </ol>
      </section>

      <div className="gv-card px-[22px] py-5" style={{ border: '2px solid #176c3e' }}>
        <p className="gv-t2">Việc tiếp theo</p>
        <h2 className="mb-1 mt-0.5 text-[21px] font-extrabold">{viec.tieu_de}</h2>
        <p className="gv-sub">{viec.mo_ta}</p>
        <div className="mt-3.5"><button type="button" className="gv-btn is-main" disabled={dang} onClick={viec.lam}>{viec.nut}<ArrowRight size={16} /></button></div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ODem nhan="Chờ duyệt" so={v.cho_duyet.length} gap onClick={v.cho_duyet.length ? () => di('P', { bai: v.cho_duyet[0].ma_nv, em: v.cho_duyet[0].ma_hs }) : undefined} />
        <ODem nhan="Chờ chấm" so={v.cho_cham.length} onClick={v.cho_cham.length ? () => di('P', { bai: v.cho_cham[0].ma_nv, loc: 'can-co' }) : undefined} />
        <ODem nhan={dangHoc ? `Chưa nộp ${tenBai(dangHoc.ma)}` : 'Chưa nộp'} so={dangHoc ? mb.si_so - dangHoc.so_da_nop : 0} onClick={dangHoc ? () => di('P', { bai: dangHoc.ma }) : undefined} />
      </div>

      <section>
        <h2 className="gv-label mb-2">Bài đang mở cho lớp</h2>
        <ul className="gv-card">
          {daMo.length === 0 && <li className="gv-row gv-t2" style={{ minHeight: 54 }}>Chưa mở bài nào: học sinh vào sẽ không có bài để làm.</li>}
          {daMo.map((b) => (
            <li key={b.ma} className="gv-row cursor-pointer hover:bg-[#f8fbf5]" style={{ minHeight: 54 }} onClick={() => di('P', { bai: b.ma })}>
              <span className="min-w-0 flex-1"><b>{tenBai(b.ma)}</b> · {b.ten}</span><span className="gv-t2 tabular-nums">{b.so_da_nop}/{mb.si_so} đã nộp</span></li>))}
          {tiep && dangHoc && (
            <li className="gv-row" style={{ minHeight: 54 }}>
              <span className="min-w-0 flex-1 text-ink-soft"><b className="text-ink">{tenBai(tiep.ma)}</b> · {tiep.ten} · chưa mở</span>
              <button type="button" className="gv-btn is-sm" disabled={dang} onClick={() => void moBai(tiep.ma)}>Mở cho lớp</button></li>)}
        </ul>
      </section>
    </div>
  )
}

function ODem({ nhan, so, gap, onClick }: { nhan: string; so: number; gap?: boolean; onClick?: () => void }) {
  const noi: ReactNode = <><span className="gv-t2">{nhan}</span><b style={so && gap ? { color: '#7a4f05' } : undefined}>{so}</b></>
  return onClick ? <button type="button" onClick={onClick} className="gv-k">{noi}</button> : <div className="gv-k">{noi}</div>
}
