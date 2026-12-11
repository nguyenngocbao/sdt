import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Lightbulb, Check, Lock, Film, Inbox, Users, RefreshCw, PencilLine } from 'lucide-react'
import { batDauNv, guiGopY, layChiTietNv, luuMoc, luuNhap, nopNv, xinGoiY, tenBaiHs, type Anh, type ChiTietNv, type DuLieu, type GiaTri, type Khoi, type Man, type NvDanhMuc, type TruongNv } from '../../data/nv'
import { Trong } from '../ui/Ui'
import { useApp } from '../../lib/store'
import { layHoSoCuaToi, tenChiBao, type HoSo } from '../hoso/hoSo'
import { BaiNopXem } from '../nv/BaiNopXem'
import { HinhCau } from './HinhCau'
import { ONhap } from './O'

/* Một nhiệm vụ = chuỗi màn theo nguyên mẫu. Tự lưu nháp; màn "khoá" giữ bản đầu ở máy chủ. */
const DUNG_LAU_MS = 90_000, HOAN_MS = 5 * 60_000

/** Học sinh thấy "bài 5", không thấy mã NV5 (mã còn nằm trong chữ của bài ở máy chủ). "Bài NV5" → "Bài 5", "NV5" → "bài 5". */
const thuong = (t: string) => t.replace(/Bài NV0?(\d+[AB]?)/g, 'Bài $1').replace(/NV0?(\d+[AB]?)/g, 'bài $1')

const dangCan = (t: TruongNv, dl: DuLieu) => !t.neu || (t.neu.bang !== undefined ? dl[t.neu.khoa] === t.neu.bang : dl[t.neu.khoa] !== t.neu.khac)
const anhTu = (ds: { khoa: string; data_url: string }[]) => ds.reduce<Anh>((a, x) => ({ ...a, [x.khoa]: [...(a[x.khoa] ?? []), x.data_url] }), {})
const anhRa = (a: Anh) => Object.entries(a).flatMap(([khoa, ds]) => ds.map((data_url) => ({ khoa, data_url })))
const thieu = (man: Man, dl: DuLieu, anh: Anh) => man.khoi.find((b) => {
  if (b.k !== 'truong' || b.tuy_chon || !dangCan(b, dl)) return false
  if (b.loai === 'anh') return !anh[b.khoa]?.length
  const v = dl[b.khoa]
  if (b.loai === 'bang') return !Array.isArray(v) || !v.length || v.some((d) => b.cot!.some((c) => !c.tuy_chon && d[c.khoa] === undefined))
  return v === undefined || String(v).trim() === ''
}) as TruongNv | undefined

const batBuoc = (t: TruongNv, dl: DuLieu) => !t.tuy_chon && dangCan(t, dl)
const daDien = (t: TruongNv, dl: DuLieu, anh: Anh) => {
  if (t.loai === 'anh') return !!anh[t.khoa]?.length
  const v = dl[t.khoa]
  if (t.loai === 'bang') return Array.isArray(v) && v.length > 0
  return v !== undefined && String(v).trim() !== ''
}

const TONE = { xanh: 'border-brand-200 bg-brand-50 text-brand-800', vang: 'border-amber-200 bg-amber-50 text-amber-900', do: 'border-rose-200 bg-rose-50 text-rose-800', tim: 'border-violet-200 bg-violet-50 text-violet-900' }

/** Trạng thái trống của một khối đọc: biểu tượng, một dòng chính, một câu giải thích, tuỳ chọn nút tải lại. */
function KhoiTrong({ icon, tieu_de, mo_ta, taiLai }: { icon: ReactNode; tieu_de: string; mo_ta: string; taiLai?: () => void }) {
  return (
    <div className="hs-trong">
      <span className="hs-trong-i" aria-hidden="true">{icon}</span>
      <div className="min-w-0"><p className="hs-trong-t">{tieu_de}</p><p className="hs-trong-m">{mo_ta}</p>
        {taiLai && <button type="button" className="hs-trong-nut" onClick={taiLai}><RefreshCw size={15} />Tải lại</button>}</div>
    </div>)
}

/** Máy tính (từ 1024px): màn làm bài chia hai cột đọc / làm. Nhỏ hơn: giữ một cột theo thứ tự khối gốc. */
function useMayTinh() {
  const q = '(min-width: 1024px)'
  const [v, setV] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => { const m = window.matchMedia(q); const f = () => setV(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return v
}
/** Khối để em làm (nhập, chọn, xin gợi ý) nằm ở cột phải; mọi khối còn lại để đọc / xem nằm ở cột trái. */
const KHOI_LAM = new Set(['truong', 'goi_mo', 'ai', 'de_xuat'])

/** Khung phát video của nhiệm vụ. Chưa có tệp hoặc tệp không phát được thì hiện khung chờ, em vẫn đi tiếp. Không dùng thẻ figure (CSS chung đã gán nền và padding). */
function VideoNv({ nguon, moTa }: { nguon: string | null; moTa: string }) {
  const [hong, setHong] = useState(false)
  return (
    <div>
      {nguon && !hong
        ? <video controls playsInline preload="metadata" aria-label={moTa} src={nguon} onError={() => setHong(true)} className="hs-video" />
        : <div className="hs-video is-trong"><div><Film size={36} className="mx-auto" aria-hidden="true" /><p className="mt-1.5 text-[16px] font-bold">Video đang được chuẩn bị</p><p className="hs-t2">Em có thể sang bước tiếp theo.</p></div></div>}
      <p className="hs-t3 mx-1 mt-2">{moTa}</p>
    </div>)
}

export function Wizard({ ma, dm, dong, xong }: { ma: string; dm: NvDanhMuc[]; dong: () => void; xong: () => void }) {
  const { d: dispatch } = useApp()
  const [hs, setHs] = useState<HoSo | null>(null)
  const [bay, setBay] = useState(() => Date.now())
  const mayTinh = useMayTinh()
  useEffect(() => { dispatch({ kieu: 'TOAN_MAN', che_do: 'lam_bai' }); return () => dispatch({ kieu: 'TOAN_MAN', che_do: null }) }, [dispatch])
  useEffect(() => { const t = setInterval(() => setBay(Date.now()), 30_000); return () => clearInterval(t) }, [])
  useEffect(() => { layHoSoCuaToi().then(setHs).catch(() => undefined) }, [ma])
  const [ct, setCt] = useState<ChiTietNv | null>(null)
  const [i, setI] = useState(0)
  const [dl, setDl] = useState<DuLieu>({}); const [anh, setAnh] = useState<Anh>({})
  const [gopY, setGopY] = useState<Record<string, string>>({})
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  const [che, setChe] = useState<'lam' | 'xem' | 'xong'>('lam')
  const [luuLuc, setLuuLuc] = useState('')
  const [goiY, setGoiY] = useState<string[]>([]); const [goiYBao, setGoiYBao] = useState('')
  const [nhac, setNhac] = useState(false)
  const daSua = useRef(false)
  const maGui = useRef(`${ma}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`)
  const hoanDen = useRef(0)

  useEffect(() => {
    layChiTietNv(ma).then((c) => {
      const goc = c.nhap ?? (c.bai_nop ? { man: 0, du_lieu: c.bai_nop.du_lieu, anh: anhTu(c.bai_nop.anh) } : { man: 0, du_lieu: {}, anh: {} })
      let d: DuLieu = { ...goc.du_lieu }, a: Anh = { ...goc.anh }
      if (c.trang_thai !== 'CAN_SUA') for (const m of c.moc) { d = { ...d, ...m.du_lieu }; a = { ...a, ...anhTu(m.anh) } }
      setCt(c); setDl(d); setAnh(a); setI(c.nhap ? Math.min(goc.man, c.nv.man.length - 1) : 0)
      if (c.bai_nop && !c.nhap) setChe('xem')
      else if (!c.chua_mo) void batDauNv(ma).catch(() => undefined)
    }).catch((e: Error) => setLoi(e.message))
  }, [ma])

  // Tự lưu nháp sau khi em ngừng gõ.
  useEffect(() => {
    if (!daSua.current || che !== 'lam') return
    const t = setTimeout(() => { luuNhap(ma, i, dl, anh).then(() => setLuuLuc(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }))).catch(() => setLuuLuc('chưa lưu được')) }, 1200)
    return () => clearTimeout(t)
  }, [ma, i, dl, anh, che])

  // Dừng lâu: hỏi em có cần gợi ý không (không áp dụng khi em đang làm tay, và lớp đối chứng).
  useEffect(() => {
    if (!ct?.nv.dung_lau || !ct.goi_y.bat || che !== 'lam') return
    const t = setTimeout(() => {
      const batDau = ct.goi_y.bat_dau ? new Date(ct.goi_y.bat_dau).getTime() : Date.now()
      if (Date.now() >= hoanDen.current && Date.now() - batDau >= ct.goi_y.sau_phut * 60_000) setNhac(true)
    }, DUNG_LAU_MS)
    return () => clearTimeout(t)
  }, [ct, i, dl, anh, che])

  const lamMoi = useCallback(async () => setCt(await layChiTietNv(ma)), [ma])
  useEffect(() => { window.scrollTo({ top: 0 }); setLoi(''); setGoiYBao(''); setNhac(false) }, [i, che])

  if (!ct) return <Trong>{loi || 'Đang mở nhiệm vụ…'}</Trong>
  const nv = ct.nv, man = nv.man[i]
  const khoaSan = new Set(ct.trang_thai === 'CAN_SUA' ? [] : ct.moc.flatMap((m) => [...Object.keys(m.du_lieu), ...m.anh.map((a) => a.khoa)]))
  const dat = (k: string, v: GiaTri | undefined) => { daSua.current = true; setDl((x) => { const m = { ...x }; if (v === undefined) delete m[k]; else m[k] = v; return m }) }
  const datAnh = (k: string, a: string[]) => { daSua.current = true; setAnh((x) => ({ ...x, [k]: a })) }

  const xin = async () => {
    setGoiYBao(''); setNhac(false)
    if (!Object.keys(dl).length && !Object.keys(anh).length) return setGoiYBao('Em hãy tự thử ghi một ý trước, rồi mới mở gợi ý.')
    try {
      if (daSua.current && che === 'lam') await luuNhap(ma, i, dl, anh)   // máy chủ xét "đã tự thử" trên bản đã lưu
      const g = await xinGoiY(ma); setGoiY((x) => (x.includes(g.noi_dung) ? x : [...x, g.noi_dung]))
    } catch (e) { setGoiYBao((e as Error).message) }
  }

  const tiep = async () => {
    setLoi('')
    const t = thieu(man, dl, anh)
    if (t) return setLoi(`Em còn thiếu: ${t.nhan}`)
    if (man.can_chot && !ct.cong_bo?.ket_luan) { await lamMoi(); return setLoi('Thầy cô chưa công bố phần chốt. Em chờ một chút rồi bấm lại.') }
    setDang(true)
    try {
      const bh = man.khoi.find((b) => b.k === 'ban_hoc') as Extract<Khoi, { k: 'ban_hoc' }> | undefined
      if (man.gui_gop_y && bh && ct.ban_hoc && !ct.ban_hoc.da_gui) await guiGopY(ma, Object.fromEntries(bh.o.map(([k]) => [k, gopY[k] ?? ''])))
      if (man.nop) {
        const sach: DuLieu = {}, anhSach: Anh = {}
        for (const f of nv.truong) { if (!dangCan(f, dl)) continue; if (f.loai === 'anh') { if (anh[f.khoa]?.length) anhSach[f.khoa] = anh[f.khoa] } else if (dl[f.khoa] !== undefined) sach[f.khoa] = dl[f.khoa] }
        await nopNv(ma, sach, anhSach, maGui.current)
        daSua.current = false; setChe('xong'); await lamMoi(); return
      }
      if (man.khoa) await luuMoc(ma, i, dl, anh)
      await luuNhap(ma, i + 1, dl, anh)
      await lamMoi(); setI(i + 1); setGoiY([])
    } catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }

  const buocN = man ? man.buoc : 0
  const soMan = nv.man.length
  const dauTrang = (conBuoc: boolean) => (
    <div className="hs-wtop">
      <div className="flex items-center gap-2 lg:gap-3.5">
        <button onClick={dong} aria-label="Về danh sách bài" className="hs-wback"><ArrowLeft size={22} /></button>
        <h1 className="hs-wtitle">{tenBaiHs(nv.ma)}. {nv.ten}</h1>
        {conBuoc && mayTinh && <span className="hs-t3 shrink-0" role="status">Bước {buocN + 1}/{nv.buoc.length}, màn {i + 1}/{soMan}{luuLuc && `, đã tự lưu ${luuLuc}`}</span>}
      </div>
      {conBuoc && !mayTinh && <>
        <div className="flex items-baseline px-1 text-[13px] text-ink-soft"><b className="text-ink">Bước {buocN + 1}/{nv.buoc.length}, {thuong(nv.buoc[buocN] ?? man.tieu_de)}, Màn {i + 1}/{soMan}</b><span className="ml-auto" role="status">{luuLuc && `đã tự lưu ${luuLuc}`}</span></div>
        <div className="hs-bar mx-1" role="progressbar" aria-label="Tiến độ theo màn" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={soMan}><i style={{ width: `${((i + 1) / soMan) * 100}%` }} /></div>
      </>}
      {conBuoc && mayTinh && (
        <ol className="hs-steps" aria-label="Các bước của bài">
          {nv.buoc.map((ten, k) => <li key={k} className={k < buocN ? 'is-xong' : k === buocN ? 'is-nay' : ''} aria-current={k === buocN ? 'step' : undefined}>{k + 1}. {thuong(ten)}</li>)}
        </ol>)}
    </div>)

  if (ct.chua_mo) return (
    <>{dauTrang(false)}
      <div className="hs-card grid justify-items-center gap-2 p-6 text-center"><Lock className="text-ink-mute" /><p className="text-[16px]">{ct.chua_mo}</p></div>
      <div className="hs-dock"><button type="button" className="hs-btn" onClick={dong}>Về danh sách bài</button></div>
    </>)

  if (che !== 'lam') {
    const b = ct.bai_nop
    const duocSua = ct.trang_thai === 'CAN_SUA' || (ct.trang_thai === 'DA_NOP' && !nv.can_gv_duyet)
    const chamBai = (hs?.chi_bao ?? []).filter((o) => o.ma_nv === ma && o.muc !== null && (o.trang_thai === 'DOC_LAP' || o.trang_thai === 'CO_HO_TRO'))
    const tieuDe = che === 'xong' ? `Em đã nộp ${tenBaiHs(ma).toLowerCase()}` : ct.trang_thai === 'CAN_SUA' ? 'Thầy cô nhắc em sửa bài này' : `${tenBaiHs(ma)} em đã nộp`
    const mo = ct.trang_thai === 'CHO_DUYET' ? 'Thầy cô sẽ xem bài của em. Duyệt xong thì bài tiếp theo mới mở.' : ct.trang_thai === 'CAN_SUA' ? 'Em đọc nhận xét của thầy cô rồi sửa và nộp lại. Bản cũ vẫn được giữ.' : null
    return (
      <>{dauTrang(false)}
        <div className="hs-card grid justify-items-center gap-2.5 p-5 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-[#edf6e7] text-[#176c3e]"><Check size={30} /></span>
          <b className="text-[20px]">{tieuDe}</b>
          {mo && <p className="hs-t2">{mo}</p>}
          {ct.trang_thai === 'CHO_DUYET' && <span className="hs-pill duong">Chờ duyệt</span>}
          {b && b.so_goi_y > 0 && <span className="hs-pill tim">Có xin {b.so_goi_y} gợi ý</span>}
        </div>
        {b?.nhan_xet && <p className="hs-note-vang"><b>Thầy cô nhận xét:</b> {b.nhan_xet}</p>}
        {chamBai.length > 0 && (
          <div className="hs-card grid gap-2 p-3.5"><b className="text-[15px]">Thầy cô chấm bài này</b>
            {chamBai.map((o) => <div key={o.chi_bao} className="flex items-start gap-2"><span className={`hs-pill flex-none ${o.muc! >= 3 ? 'xanh' : 'vang'}`}>Mức {o.muc}/4</span><span className="hs-t2">{tenChiBao(o.chi_bao)}{o.li_do ? `, “${o.li_do}”` : ''}</span></div>)}
          </div>)}
        {ct.gop_y.length > 0 && <div className="hs-note-tim"><span><b>Bạn góp ý:</b> {ct.gop_y.flatMap((g) => Object.values(g)).join('; ')}</span></div>}
        {b && <details className="hs-card group overflow-hidden"><summary className="flex h-14 cursor-pointer list-none items-center px-4 text-[15px] font-semibold">Bài em đã nộp<span className="hs-t3 ml-auto group-open:hidden">xem ▾</span></summary><div className="border-t border-line p-4"><BaiNopXem nv={nv} du_lieu={b.du_lieu} anh={b.anh} /></div></details>}
        <div className="hs-dock">
          {duocSua && <button type="button" className="hs-btn is-line is-sm" onClick={() => { maGui.current = `${ma}-${Date.now()}`; setI(0); setChe('lam'); void batDauNv(ma).then(lamMoi) }}>Sửa và nộp bản mới</button>}
          <button type="button" className="hs-btn" onClick={xong}>Về danh sách bài</button>
        </div>
      </>)
  }

  const veKhoi = (b: Khoi, j: number) => {
    switch (b.k) {
      case 'truong': return dangCan(b, dl) ? <ONhap key={b.khoa} t={b} dl={dl} anh={anh} khoa={khoaSan.has(b.khoa)} dat={(v) => dat(b.khoa, v)} datAnh={(a) => datAnh(b.khoa, a)} baoLoi={setLoi} /> : null
      case 'chu': return <p key={j} className="text-[16px] lg:text-[18px]">{thuong(b.nd)}</p>
      case 'nhac': return <p key={j} className={`rounded-xl border px-3.5 py-2.5 text-[14px] lg:text-[16px] ${TONE[b.tone]}`}>{thuong(b.nd)}</p>
      case 'hinh': return <div key={j} className={`hs-hinh ${b.ten.length > 2 ? 'is-4' : b.ten.length === 2 ? 'is-2' : 'is-1'}`}>{b.ten.map((t) => <HinhCau key={t} ten={t} />)}</div>
      case 'video': return <VideoNv key={j} nguon={b.nguon} moTa={b.mo_ta} />
      case 'xem': {
        const nguon = b.ma ? ct.lien_quan[b.ma] : { du_lieu: dl, anh: anhRa(anh) }
        const dmNguon = b.ma ? dm.find((x) => x.ma === b.ma) : nv
        return <div key={j} className="hs-ev"><p className="hs-lab mb-1.5">{thuong(b.nhan)}</p>
          {nguon && dmNguon ? <BaiNopXem nv={dmNguon} du_lieu={nguon.du_lieu} anh={nguon.anh} chi={b.khoa} /> : <KhoiTrong icon={<Inbox size={22} />} tieu_de={`Chưa có ${b.ma ? tenBaiHs(b.ma).toLowerCase() : 'bài này'} để xem lại`} mo_ta={`Em chưa nộp ${b.ma ? tenBaiHs(b.ma).toLowerCase() : 'bài này'}, nên ở đây chưa có số liệu. Em vẫn đi tiếp được.`} />}</div>
      }
      case 'goi_mo': return ct.goi_y.bat && ct.goi_mo ? <div key={j} className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-violet-900"><p className="flex items-center gap-1.5 text-[12px] font-bold"><Lightbulb size={15} />Gợi mở theo bài của em</p><p className="mt-1 text-[14px]">{ct.goi_mo.cau}</p></div> : null
      case 'ai': {
        if (!ct.goi_y.bat) return null
        const denLuc = ct.goi_y.bat_dau ? Date.parse(ct.goi_y.bat_dau) + ct.goi_y.sau_phut * 60_000 : null
        const phutCon = denLuc ? Math.max(0, Math.ceil((denLuc - bay) / 60_000)) : ct.goi_y.sau_phut
        if (!goiY.length) return (
          <div key={j} className="grid gap-1.5">
            {phutCon > 0
              ? <p className="flex items-center gap-1.5 text-[13.5px] text-[#5b3aa6]"><Lightbulb size={15} aria-hidden="true" />Bí ý? Khoảng {phutCon} phút nữa em có thể xin một câu gợi ý.</p>
              : <button type="button" onClick={xin} className="hs-btn is-line is-sm" style={{ color: '#5b3aa6', boxShadow: 'inset 0 0 0 1px #ddd0f3' }}><Lightbulb size={18} />Xin một câu gợi ý</button>}
            {goiYBao && <p role="status" className="text-[13.5px] text-[#5b3aa6]">{goiYBao}</p>}
          </div>)
        return (
          <div key={j} className="grid gap-2.5 rounded-2xl border border-[#ddd0f3] bg-[#f3edfb] p-3.5">
            <p className="flex items-center gap-2 font-bold text-[#5b3aa6]"><Lightbulb size={18} />Gợi ý cho em</p>
            {goiY.map((g) => <p key={g} className="rounded-xl bg-white p-3 text-[15px] text-[#3b2470]">{g}</p>)}
            <p className="text-[13px] text-[#5b3aa6]">Gợi ý là câu hỏi, không phải đáp án. Không bị trừ điểm.</p>
            {goiYBao && <p role="status" className="text-[13.5px] text-[#5b3aa6]">{goiYBao}</p>}
            <button type="button" onClick={xin} className="hs-btn is-line is-sm" style={{ color: '#5b3aa6', boxShadow: 'inset 0 0 0 1px #ddd0f3' }}>Xin thêm một gợi ý</button>
          </div>)
      }
      case 'ket_qua_tu_kiem': return ct.tu_kiem ? (
        <div key={j} className="space-y-2"><p className="text-[14px] font-bold text-ink">Em đúng {ct.tu_kiem.so_dung}/{ct.tu_kiem.tong} câu</p>
          {ct.tu_kiem.cau.map((c) => <div key={c.khoa} className={`rounded-xl border px-3 py-2 text-[13px] ${c.dung ? TONE.xanh : TONE.vang}`}><b>{c.dung ? '✓' : '↻ Xem lại:'}</b> {c.cau}{!c.dung && ct.goi_y.bat && <span className="mt-0.5 block">{c.goi_y}</span>}</div>)}</div>) : <p key={j} className="text-[13px] text-ink-mute">Chưa có kết quả tự kiểm.</p>
      case 'hai_du_doan': return <div key={j} className="grid gap-2 sm:grid-cols-2">{ct.cong_bo?.du_doan.length ? ct.cong_bo.du_doan.map((x, n) => <div key={n} className="rounded-xl border border-line bg-sky p-3 text-[13px]"><p className="font-bold text-ink">Dự đoán {n + 1} (ẩn tên): {x.mau}</p><p className="mt-1 text-ink-soft">{x.li_do}</p></div>) : <p className="text-[13px] text-ink-mute sm:col-span-2">Thầy cô chưa chiếu hai dự đoán. Em vẫn ghi ý của mình trước.</p>}</div>
      case 'chot': return ct.cong_bo?.ket_luan ? <div key={j} className="rounded-xl border border-brand-200 bg-brand-50 p-3"><p className="text-[12px] font-bold uppercase text-brand-700">Phần chốt kiến thức</p><p className="mt-1 whitespace-pre-wrap text-[14px] text-ink">{ct.cong_bo.ket_luan}</p></div> : <div key={j} className="rounded-xl border border-dashed border-line p-4 text-center text-[13px] text-ink-soft">Đang chờ thầy cô công bố phần chốt. <button type="button" className="font-semibold text-brand-700 underline" onClick={lamMoi}>Tải lại</button></div>
      case 'ban_hoc': {
        const bh = ct.ban_hoc
        if (!bh) return <KhoiTrong key={j} icon={<Users size={22} />} tieu_de="Chưa có bài của bạn nào để đánh giá" mo_ta="Khi có bạn nộp, bài của một bạn (ẩn tên) sẽ hiện ở đây. Em cứ đi tiếp, thầy cô sẽ góp ý trực tiếp." taiLai={lamMoi} />
        const nguon = dm.find((x) => x.ma === (ma === 'NV09' ? 'NV08' : ma)) ?? nv   // danh mục học sinh chỉ có bài em thấy (G17)
        return <div key={j} className="space-y-3"><div className="student-evidence rounded-xl border border-line bg-slate-50 p-4"><p className="mb-2 text-[12px] font-bold uppercase text-brand-700">Sản phẩm của một bạn (ẩn tên)</p>
          <BaiNopXem nv={nguon} du_lieu={bh.san_pham.du_lieu} anh={bh.san_pham.anh} chi={ma === 'NV06' ? ['ban_ve_1', 'cach_che_tao', 'ly_do_ca_nhan'] : ma === 'NV09' ? ['anh_sau', 'cac_muc', 'hien_tuong'] : ['thay_doi_gi', 'bang_chung', 'gioi_han']} /></div>
          {b.o.map(([k, nhan]) => <label key={k} className="block text-[13.5px] font-semibold text-ink">{nhan}<textarea rows={2} maxLength={600} disabled={!!bh.da_gui} value={bh.da_gui?.[k] ?? gopY[k] ?? ''} onChange={(e) => setGopY((x) => ({ ...x, [k]: e.target.value }))} className="field mt-1 font-normal" /></label>)}</div>
      }
      case 'gop_y_nhan': {
        const nhanO = Object.fromEntries((nv.man.flatMap((m) => m.khoi).find((x) => x.k === 'ban_hoc') as Extract<Khoi, { k: 'ban_hoc' }> | undefined)?.o ?? [])
        return <div key={j} className="space-y-2">{ct.gop_y.length ? ct.gop_y.map((g, n) => <div key={n} className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-[13px] text-violet-900"><b>Bạn {n + 1}</b>{Object.entries(g).map(([k, v]) => <p key={k}><span className="text-violet-700">{nhanO[k] ?? k}:</span> {v}</p>)}</div>) : <KhoiTrong icon={<Users size={22} />} tieu_de="Chưa có bạn nào góp ý bài của em" mo_ta="Góp ý của bạn sẽ hiện ở đây. Nếu chưa có, em chọn “Chưa có nhận xét” ở bên cạnh." taiLai={lamMoi} />}</div>
      }
      case 'phan_hoi_gv': return ct.bai_nop?.nhan_xet ? <p key={j} className="rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-900"><b>Thầy cô nhận xét:</b> {ct.bai_nop.nhan_xet}</p> : null
      case 'so_sanh_lan': {
        const lan = (x: DuLieu | undefined) => { const m = (x?.cac_muc as Record<string, string | number>[] | undefined) ?? []; const on = m.filter((d) => d.du_gio === 'Có').map((d) => Number(d.tai)); return { cao: on.length ? `${Math.max(...on)} g` : '—', hong: [...new Set(m.map((d) => d.hien_tuong).filter((h) => h !== 'Ổn định'))].join(', ') || '—' } }
        const m1 = ct.lien_quan.NV08?.du_lieu, m2 = ma === 'NV11B' ? dl : ct.lien_quan.NV11B?.du_lieu
        const a = lan(m1), c = lan(m2)
        const vatLieu = (g: unknown, k: unknown) => (g === undefined ? '—' : `${g} tờ, ${k ?? '?'} cm`)
        const nv07 = ct.lien_quan.NV07?.du_lieu
        return <table key={j} className="w-full text-[13px]"><thead><tr className="border-b border-line text-left text-ink-soft"><th className="py-1.5">Chỉ số</th><th>Lần 1</th><th>Lần 2</th></tr></thead><tbody>
          {[['Tải giữ ổn định cao nhất', a.cao, c.cao], ['Hiện tượng', a.hong, c.hong], ...(nv07 ? [['Vật liệu', vatLieu(nv07.giay_thuc, nv07.keo_thuc), vatLieu(m2?.giay_thuc, m2?.keo_thuc)]] : [])].map(([x, y, z]) => <tr key={x} className="border-b border-line/60"><td className="py-1.5 font-semibold">{x}</td><td>{y}</td><td>{z}</td></tr>)}
        </tbody></table>
      }
      case 'de_xuat': return ct.goi_y.bat && ct.de_xuat ? <div key={j} className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-violet-900"><p className="flex items-center gap-1.5 text-[12px] font-bold"><Lightbulb size={15} />Gợi ý theo hồ sơ của riêng em</p><p className="mt-1 text-[14px] font-semibold">{ct.de_xuat.chon}</p><p className="text-[12.5px]">{ct.de_xuat.li_do} Em có quyền chọn khác.</p></div> : null
      case 'tong_hop': return <div key={j} className="hs-tong">{nv.buoc.map((ten, k) => {
        const dsMan = nv.man.map((m, n) => ({ m, n })).filter((x) => x.m.buoc === k && !x.m.nop)
        const khoa = dsMan.flatMap((x) => x.m.khoi.filter((q) => q.k === 'truong').map((q) => (q as TruongNv).khoa))
        if (!khoa.length) return null
        return <section key={k} className="hs-tong-b">
          <div className="hs-tong-h"><h3>{k + 1}. {thuong(ten)}</h3><button type="button" className="hs-tong-sua" onClick={() => setI(dsMan[0].n)}><PencilLine size={15} />Sửa</button></div>
          <BaiNopXem nv={nv} du_lieu={dl} anh={anhRa(anh)} chi={khoa} /></section>
      })}</div>
    }
  }

  const coAi = man.ai && !man.khoi.some((b) => b.k === 'ai')
  /** Gom các ô liền nhau cùng nhãn `nhom` thành một thẻ có tiêu đề và đếm ô; khối khác giữ nguyên. */
  const veKhoiGom = (khoi: Khoi[]) => {
    const out: { b: Khoi; node: ReactNode }[] = []
    for (let j = 0; j < khoi.length; j++) {
      const b = khoi[j]
      if (b.k === 'truong' && b.nhom && dangCan(b, dl)) {
        const ds: Extract<Khoi, { k: 'truong' }>[] = []; let e = j
        while (e < khoi.length) { const x = khoi[e]; if (x.k !== 'truong' || x.nhom !== b.nhom) break; ds.push(x); e++ }
        const can = ds.filter((t) => batBuoc(t, dl)); const xong = can.filter((t) => daDien(t, dl, anh)).length
        out.push({ b, node: (
          <section key={`nhom${j}`} className="hs-nhom">
            <div className="hs-nhom-h"><h3>{b.nhom}</h3>{can.length > 0 && <span className={`hs-cnt ${xong === can.length ? 'is-du' : ''}`}>{xong}/{can.length}</span>}</div>
            <div className="hs-nhom-b">{ds.map((t) => veKhoi(t, j))}</div>
          </section>) })
        j = e - 1; continue
      }
      const node = veKhoi(b, j)
      if (node !== null && node !== undefined) out.push({ b, node })
    }
    return out
  }
  const canTrang = man.khoi.filter((b): b is Extract<Khoi, { k: 'truong' }> => b.k === 'truong' && batBuoc(b, dl))
  const conThieu = canTrang.filter((t) => !daDien(t, dl, anh)).length
  const coNhom = man.khoi.some((b) => b.k === 'truong' && !!b.nhom)
  const goiYRoi = goiY.length > 0 && !man.ai && !man.khoi.some((b) => b.k === 'ai') && (
    <div className="grid gap-2.5 rounded-2xl border border-[#ddd0f3] bg-[#f3edfb] p-3.5"><p className="flex items-center gap-2 font-bold text-[#5b3aa6]"><Lightbulb size={18} />Gợi ý cho em</p>
      {goiY.map((g) => <p key={g} className="rounded-xl bg-white p-3 text-[15px] text-[#3b2470]">{g}</p>)}<p className="text-[13px] text-[#5b3aa6]">Gợi ý là câu hỏi, không phải đáp án. Không bị trừ điểm.</p></div>)
  const chanTin = man.chan && <p className="hs-t2 flex items-center gap-1.5"><Lock size={13} />{man.chan}</p>
  const loiTin = loi && <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-[14px] text-rose-800">{loi}</p>
  const nutBuoc = (
    <div className="hs-dock">
      {conThieu > 0 && <p className="hs-t3 hidden lg:block" role="status">Còn {conThieu} ô chưa điền.</p>}
      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <button type="button" className={`hs-btn is-line is-sm ${i === 0 ? 'is-off' : ''}`} disabled={i === 0 || dang} onClick={() => setI(i - 1)}>Quay lại</button>
        <button type="button" className="hs-btn is-sm" disabled={dang} onClick={tiep}>{dang ? 'Đang lưu…' : man.nop ? 'Nộp bài' : <>Tiếp tục<ArrowRight size={18} aria-hidden="true" /></>}</button>
      </div>
    </div>)

  // Máy tính: đọc bên trái, làm bên phải. Nhỏ hơn: một cột theo đúng thứ tự khối gốc.
  const tuyen = veKhoiGom(man.khoi)
  const traiNode = tuyen.filter((x) => !KHOI_LAM.has(x.b.k)).map((x) => x.node)
  const phaiNode = [...tuyen.filter((x) => KHOI_LAM.has(x.b.k)).map((x) => x.node), coAi ? veKhoi({ k: 'ai', nhan: 'Xin một câu gợi ý' }, 999) : null]
  const coPhai = phaiNode.some(Boolean) || !!goiYRoi
  const coTrai = traiNode.length > 0
  const kieu = coPhai && coTrai ? 'is-hai' : coPhai ? 'is-phai' : 'is-trai'
  return (
    <>
      {dauTrang(true)}
      {mayTinh ? (
        <div className={`hs-work ${kieu} ${coNhom ? 'has-nhom' : ''}`} key={i}>
          <div className="hs-doc">
            <h2 className="hs-q">{thuong(man.tieu_de)}</h2>
            {traiNode}
            {!coPhai && chanTin}
            {!coPhai && loiTin}
          </div>
          <aside className="hs-lam" aria-label="Phần em làm">
            {!coPhai && <div className="hs-lam-goi"><p className="hs-lam-goi-t">{man.nop ? 'Xem lại rồi nộp' : 'Màn này để đọc'}</p><p className="hs-t2">{man.nop ? 'Em kiểm tra từng phần bên trái. Thấy chỗ nào chưa ổn thì bấm “Sửa” ở phần đó.' : 'Em đọc phần bên trái, xong thì bấm Tiếp tục.'}</p></div>}
            {coPhai && <>
              {!coNhom && <div className="hs-ch hs-lam-ch"><h2 className="hs-h2">Câu trả lời của em</h2>{canTrang.length >= 3 && <span className={`hs-cnt ${conThieu === 0 ? 'is-du' : ''}`}>Đã điền {canTrang.length - conThieu}/{canTrang.length}</span>}</div>}
              <div className="hs-lam-body">{phaiNode}{goiYRoi}{chanTin}{loiTin}</div>
            </>}
            {nutBuoc}
          </aside>
        </div>
      ) : (
        <>
          <div className="grid gap-3.5" key={i}>
            <h2 className="hs-q">{thuong(man.tieu_de)}</h2>
            {veKhoiGom(man.khoi).map((x) => x.node)}
            {coAi && veKhoi({ k: 'ai', nhan: 'Xin một câu gợi ý' }, 999)}
            {chanTin}
            {goiYRoi}
            {loiTin}
          </div>
          {nutBuoc}
        </>)}
      {nhac && (
        <div role="dialog" aria-label="Gợi ý" className="hs-sheet" style={{ bottom: 'var(--chan-duoi)' }}>
          <p className="flex items-center gap-2 text-[16px] font-bold text-[#5b3aa6]"><Lightbulb size={18} />Em cần một gợi ý không?</p>
          <div className="grid grid-cols-2 gap-2"><button type="button" className="hs-btn is-sm" onClick={xin}>Cho em gợi ý</button><button type="button" className="hs-btn is-line is-sm" onClick={() => { hoanDen.current = Date.now() + HOAN_MS; setNhac(false) }}>Em đang suy nghĩ</button></div>
          {!coAi && !man.khoi.some((b) => b.k === 'ai') && !man.ai && <p className="hs-t3">Gợi ý sẽ hiện ngay phía dưới.</p>}
        </div>)}
    </>
  )
}
