import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Trong } from '../components/ui/Ui'
import { request, useAuth } from '../lib/auth'
import { useApp, type ManHinh } from '../lib/store'
import { layTrangChu, tenBai, TEN_KET_QUA, type LopTrangChu, type ViecTrangChu } from '../data/nv'

/** G20 — Màn 1 của bản thiết kế: lời chào, thẻ các lớp, việc cần làm của mọi lớp (gấp nhất lên trước). */
export function ManT_TrangChu() {
  const { d } = useApp()
  const { user, doi_lop, lam_moi_lop } = useAuth()
  const [x, setX] = useState<{ lop: LopTrangChu[]; viec: ViecTrangChu[] } | null>(null)
  const [loi, setLoi] = useState('')
  const [moForm, setMoForm] = useState(false)
  const [ten, setTen] = useState(''); const [nam, setNam] = useState('2025–2026'); const [dang, setDang] = useState(false)
  const tai = useCallback(() => { layTrangChu().then(setX).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])

  const vao = (lopId: string, man: ManHinh = 'O', tham_so?: Record<string, string>) => { doi_lop(lopId); d({ kieu: 'DOI_MAN_HINH', man_hinh: man, tham_so }) }
  const tao = async (e: FormEvent) => {
    e.preventDefault(); setDang(true); setLoi('')
    try { const r = await request('/api/lop', { method: 'POST', body: JSON.stringify({ ten, nam_hoc: nam }) }); await lam_moi_lop(); vao(r.lop.id, 'F') }
    catch (er) { setLoi((er as Error).message) } finally { setDang(false) }
  }
  const laGv = user?.vai_tro === 'GIAO_VIEN'

  return (
    <div className="mx-auto grid max-w-[1120px] gap-7">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="gv-h1">Chào {laGv ? 'cô ' : ''}{user?.ho_ten}</h1>
          {x && <p className="gv-sub mt-1">{x.lop.length} lớp · {x.viec.length ? `${x.viec.length} việc đang chờ${laGv ? ' cô' : ''}` : 'không có việc đang chờ'}</p>}
        </div>
        <button type="button" className="gv-btn" onClick={() => setMoForm((v) => !v)}><Plus size={16} />Tạo lớp mới</button>
      </div>
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
      {moForm && (
        <form onSubmit={(e) => void tao(e)} className="gv-card grid gap-3 p-5 sm:grid-cols-[1fr_200px_auto] sm:items-end">
          <label className="grid gap-1"><span className="gv-label">Tên lớp</span><input id="ten-lop-moi" className="gv-input" value={ten} onChange={(e) => setTen(e.target.value)} placeholder="Lớp 10A2" required /></label>
          <label className="grid gap-1"><span className="gv-label">Năm học</span><input id="nam-hoc-moi" className="gv-input" value={nam} onChange={(e) => setNam(e.target.value)} required /></label>
          <button type="submit" className="gv-btn is-main" disabled={dang || !ten.trim()}>Tạo lớp</button>
        </form>)}

      {!x ? <Trong>Đang tải…</Trong> : <>
        <section className="grid gap-3">
          <h2 className="gv-h2">Các lớp của {laGv ? 'cô' : 'hệ thống'}</h2>
          {x.lop.length === 0 ? <Trong>Chưa có lớp nào. Bấm “Tạo lớp mới” để bắt đầu.</Trong> : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{x.lop.map((l) => <li key={l.id}><TheLop l={l} vao={() => vao(l.id, l.si_so ? 'O' : 'F')} /></li>)}</ul>)}
        </section>
        <section className="grid gap-3">
          <div className="flex items-baseline justify-between gap-3"><h2 className="gv-h2">Việc cần làm</h2><span className="gv-t2">gấp nhất lên trước</span></div>
          {x.viec.length === 0 ? <div className="gv-card p-5 text-[15px] text-ink-soft">Không có việc nào đang chờ.</div> : (
            <ul className="gv-card">{x.viec.map((v, i) => <li key={i} className="gv-row"><DongViec v={v} vao={vao} /></li>)}</ul>)}
        </section>
      </>}
    </div>
  )
}

function TheLop({ l, vao }: { l: LopTrangChu; vao: () => void }) {
  return (
    <div className="gv-card grid h-full gap-2.5 p-5" style={l.si_so ? undefined : { borderStyle: 'dashed' }}>
      <div className="flex items-start justify-between gap-2">
        <div><h3 className="text-[20px] font-extrabold">{l.ten}</h3><p className="gv-t2">{l.si_so} em · {l.che_do === 'DOI_CHUNG' ? 'Đối chứng' : 'Thực nghiệm'}</p></div>
        {l.so_viec > 0 && <span className="gv-pill vang">{l.so_viec} việc</span>}
      </div>
      <p className="text-[14px]">{l.bai_dang_hoc ? <>Đang học: <b>Phần {l.bai_dang_hoc.chang} · {tenBai(l.bai_dang_hoc.ma)}</b></> : <span className="text-ink-mute">{l.si_so ? 'Chưa mở bài nào' : 'Chưa có học sinh'}</span>}</p>
      <div className="gv-bar" aria-label={`Đã mở ${l.so_bai_mo}/${l.tong_bai} bài`}><i style={{ width: `${Math.round((l.so_bai_mo / l.tong_bai) * 100)}%` }} /></div>
      <div className="mt-1 flex justify-end">{l.si_so ? <button type="button" className="gv-btn is-main is-sm" onClick={vao}>Vào lớp</button> : <button type="button" className="gv-btn is-sm" onClick={vao}>Thêm học sinh</button>}</div>
    </div>)
}

const LOAI: Record<ViecTrangChu['loai'], { nhan: string; mau: string }> = {
  DUYET: { nhan: 'Duyệt', mau: 'vang' }, KET_QUA_PHAN: { nhan: 'Kết quả', mau: 'duong' }, CHAM: { nhan: 'Chấm', mau: 'xam' }, MO_BAI: { nhan: 'Mở bài', mau: 'xam' }, THEM_HOC_SINH: { nhan: 'Lớp', mau: 'xam' },
}

function DongViec({ v, vao }: { v: ViecTrangChu; vao: (lop: string, man?: ManHinh, tham_so?: Record<string, string>) => void }) {
  let chinh: string, phu: string, nut: string, di: () => void
  switch (v.loai) {
    case 'DUYET': chinh = `${tenBai(v.ma_nv)} của ${v.ho_ten}${v.nop_lai ? ' (nộp lại)' : ''}`; phu = 'em đang chờ cô duyệt để làm tiếp'; nut = 'Duyệt'; di = () => vao(v.lop_id, 'P', { bai: v.ma_nv, em: v.ma_hs }); break
    case 'KET_QUA_PHAN': chinh = `${TEN_KET_QUA[v.chot]}: chọn hướng đi cho em`; phu = `${v.so_em} em đã xong ${tenBai(v.nv_moc)}`; nut = 'Xem'; di = () => vao(v.lop_id, 'P', { chot: v.chot }); break
    case 'CHAM': chinh = `Chấm ${v.so} mục bài đã nộp`; phu = v.ma_nv.map(tenBai).join(', '); nut = 'Chấm'; di = () => vao(v.lop_id, 'P', { bai: v.ma_nv[0], loc: 'can-co' }); break
    case 'MO_BAI': chinh = v.dau_tien ? `Mở ${tenBai(v.ma_nv)} cho lớp` : `Mở ${tenBai(v.ma_nv)} cho tiết tới`; phu = v.dau_tien ? 'lớp chưa có bài nào để làm' : 'cả lớp đã nộp bài trước'; nut = 'Mở bài'; di = () => vao(v.lop_id, 'P', { bai: v.ma_nv }); break
    case 'THEM_HOC_SINH': chinh = 'Thêm học sinh vào lớp'; phu = 'lớp chưa có em nào'; nut = 'Thêm'; di = () => vao(v.lop_id, 'F'); break
  }
  const l = LOAI[v.loai]
  return <>
    <span className={`gv-pill ${l.mau} w-[72px] shrink-0 justify-center`}>{l.nhan}</span>
    <span className="min-w-0 flex-1"><span className="block font-semibold">{chinh}</span><span className="gv-t2 block">{v.lop_ten} · {phu}</span></span>
    <button type="button" className={`gv-btn is-sm ${v.loai === 'DUYET' ? 'is-main' : ''}`} onClick={di}>{nut}</button>
  </>
}
