import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Lightbulb, CheckCircle2, ChevronRight, Lock } from 'lucide-react'
import { batDauNv, guiGopY, layChiTietNv, luuMoc, luuNhap, nopNv, xinGoiY, TEN_TRANG_THAI_NV, type Anh, type ChiTietNv, type DuLieu, type GiaTri, type Khoi, type Man, type NvDanhMuc, type TruongNv } from '../../data/nv'
import { Chip, Nut, Trong } from '../ui/Ui'
import { BaiNopXem } from '../nv/BaiNopXem'
import { HinhCau } from './HinhCau'
import { ONhap } from './O'

/* Một nhiệm vụ = chuỗi màn theo nguyên mẫu. Tự lưu nháp; màn "khoá" giữ bản đầu ở máy chủ. */
const DUNG_LAU_MS = 90_000, HOAN_MS = 5 * 60_000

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

const TONE = { xanh: 'border-brand-200 bg-brand-50 text-brand-800', vang: 'border-amber-200 bg-amber-50 text-amber-900', do: 'border-rose-200 bg-rose-50 text-rose-800', tim: 'border-violet-200 bg-violet-50 text-violet-900' }

export function Wizard({ ma, dm, dong, xong }: { ma: string; dm: NvDanhMuc[]; dong: () => void; xong: () => void }) {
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
    if (man.can_chot && !ct.cong_bo?.ket_luan) { await lamMoi(); return setLoi('Cô chưa công bố phần chốt. Em chờ cô rồi bấm lại.') }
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

  const dauTrang = (
    <div className="student-task-heading mb-6 flex items-start gap-2 sm:items-center sm:gap-4">
      <button onClick={dong} aria-label="Về danh sách nhiệm vụ" className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-brand-700 active:bg-brand-50 sm:ml-0 sm:flex sm:h-auto sm:w-auto sm:gap-1 sm:rounded-lg sm:px-2 sm:py-1.5 sm:text-[13px] sm:font-semibold sm:hover:bg-brand-50"><ArrowLeft size={20} className="sm:h-[15px] sm:w-[15px]" /><span className="hidden sm:inline">Danh sách</span></button>
      <div className="min-w-0 flex-1 pt-1.5 sm:pt-0"><h1 className="text-[22px] font-extrabold leading-snug text-ink sm:text-[30px]">{nv.ma} · {nv.ten}</h1>
        <p className="mt-0.5 text-[12px] text-ink-soft sm:text-[11.5px]">{nv.noi_lam} · khoảng {nv.phut} phút · {nv.can_gv_duyet ? 'cô duyệt' : 'tự làm'} · Gợi ý hệ thống: {ct.goi_y.bat ? nv.ai.charAt(0).toLowerCase() + nv.ai.slice(1) : 'không dùng ở lớp này'}</p></div>
    </div>)

  if (ct.chua_mo) return <div className="student-wizard mx-auto max-w-4xl">{dauTrang}<div className="card p-6 text-center"><Lock className="mx-auto text-ink-mute" /><p className="mt-2 text-sm text-ink">{ct.chua_mo}</p><Nut className="mt-4" onClick={dong}>Về danh sách</Nut></div></div>

  if (che !== 'lam') {
    const b = ct.bai_nop, tt = TEN_TRANG_THAI_NV[ct.trang_thai]
    const duocSua = ct.trang_thai === 'CAN_SUA' || (ct.trang_thai === 'DA_NOP' && !nv.can_gv_duyet)
    return (
      <div className="student-wizard mx-auto max-w-4xl">{dauTrang}
        <div className="card rise p-4 sm:p-5">
          {che === 'xong' && <div className="mb-4 text-center"><CheckCircle2 size={40} className="mx-auto text-brand-600" /><p className="mt-2 text-[17px] font-extrabold text-ink">Đã nộp bài!</p></div>}
          <div className="mb-3 flex flex-wrap items-center gap-2"><Chip tone={tt.tone} dot>{tt.nhan}</Chip>{b && <Chip tone={b.so_goi_y > 0 ? 'violet' : 'green'}>{b.so_goi_y > 0 ? `${b.so_goi_y} lần xem gợi ý` : 'Tự làm'}</Chip>}</div>
          {ct.trang_thai === 'CHO_DUYET' && <p className="mb-3 text-[13px] text-ink-soft">Bài đang chờ cô xem. Cô duyệt xong thì bước tiếp theo mới mở.</p>}
          {b?.nhan_xet && <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-900"><b>Cô nhận xét:</b> {b.nhan_xet}</p>}
          {ct.gop_y.length > 0 && <div className="mb-3 rounded-xl bg-violet-50 px-3 py-2 text-[13px] text-violet-900"><b>Bạn góp ý:</b> {ct.gop_y.flatMap((g) => Object.values(g)).join(' · ')}</div>}
          {b && <BaiNopXem nv={nv} du_lieu={b.du_lieu} anh={b.anh} />}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
            {duocSua && <Nut onClick={() => { maGui.current = `${ma}-${Date.now()}`; setI(0); setChe('lam'); void batDauNv(ma).then(lamMoi) }}>Sửa và nộp bản mới</Nut>}
            <Nut bien="chinh" onClick={xong}>Về danh sách</Nut>
          </div>
        </div>
      </div>)
  }

  const veKhoi = (b: Khoi, j: number) => {
    switch (b.k) {
      case 'truong': return dangCan(b, dl) ? <ONhap key={b.khoa} t={b} dl={dl} anh={anh} khoa={khoaSan.has(b.khoa)} dat={(v) => dat(b.khoa, v)} datAnh={(a) => datAnh(b.khoa, a)} baoLoi={setLoi} /> : null
      case 'chu': return <p key={j} className="text-[14px] text-ink">{b.nd}</p>
      case 'nhac': return <p key={j} className={`rounded-xl border px-3 py-2 text-[12.5px] ${TONE[b.tone]}`}>{b.nd}</p>
      case 'hinh': return <div key={j} className={`grid gap-2 ${b.ten.length > 2 ? 'grid-cols-2 sm:grid-cols-4' : b.ten.length === 2 ? 'grid-cols-2' : 'mx-auto max-w-xs'}`}>{b.ten.map((t) => <HinhCau key={t} ten={t} />)}</div>
      case 'xem': {
        const nguon = b.ma ? ct.lien_quan[b.ma] : { du_lieu: dl, anh: anhRa(anh) }
        const dmNguon = b.ma ? dm.find((x) => x.ma === b.ma) : nv
        return <div key={j} className="student-evidence rounded-xl border border-line bg-slate-50 p-4"><p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-brand-700">{b.nhan}</p>
          {nguon && dmNguon ? <BaiNopXem nv={dmNguon} du_lieu={nguon.du_lieu} anh={nguon.anh} chi={b.khoa} /> : <p className="text-[12.5px] text-ink-mute">Em chưa nộp {b.ma}.</p>}</div>
      }
      case 'goi_mo': return ct.goi_y.bat && ct.goi_mo ? <div key={j} className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-violet-900"><p className="flex items-center gap-1.5 text-[12px] font-bold"><Lightbulb size={15} />Gợi mở theo bài của em</p><p className="mt-1 text-[14px]">{ct.goi_mo.cau}</p></div> : null
      case 'ai': return ct.goi_y.bat ? (
        <div key={j} className="student-hint rounded-xl border border-violet-200 bg-violet-50 p-4 sm:p-5">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-violet-700">Gợi ý hệ thống</p>
          <button type="button" onClick={xin} className="flex items-center gap-1.5 text-[13px] font-bold text-violet-800"><Lightbulb size={16} />{b.nhan}</button>
          {goiY.map((g) => <p key={g} className="mt-2 rounded-lg bg-white px-3 py-2 text-[13.5px] text-violet-900">{g}</p>)}
          {goiYBao && <p role="status" className="mt-1.5 text-[12.5px] text-violet-800">{goiYBao}</p>}
          <p className="mt-1.5 text-[11px] text-violet-700/80">Gợi ý được soạn sẵn, chỉ hỏi gợi mở, không viết đáp án thay em.</p>
        </div>) : null
      case 'ket_qua_tu_kiem': return ct.tu_kiem ? (
        <div key={j} className="space-y-2"><p className="text-[14px] font-bold text-ink">Em đúng {ct.tu_kiem.so_dung}/{ct.tu_kiem.tong} câu</p>
          {ct.tu_kiem.cau.map((c) => <div key={c.khoa} className={`rounded-xl border px-3 py-2 text-[13px] ${c.dung ? TONE.xanh : TONE.vang}`}><b>{c.dung ? '✓' : '↻ Xem lại:'}</b> {c.cau}{!c.dung && ct.goi_y.bat && <span className="mt-0.5 block">{c.goi_y}</span>}</div>)}</div>) : <p key={j} className="text-[13px] text-ink-mute">Chưa có kết quả tự kiểm.</p>
      case 'hai_du_doan': return <div key={j} className="grid gap-2 sm:grid-cols-2">{ct.cong_bo?.du_doan.length ? ct.cong_bo.du_doan.map((x, n) => <div key={n} className="rounded-xl border border-line bg-sky p-3 text-[13px]"><p className="font-bold text-ink">Dự đoán {n + 1} (ẩn tên): {x.mau}</p><p className="mt-1 text-ink-soft">{x.li_do}</p></div>) : <p className="text-[13px] text-ink-mute sm:col-span-2">Cô chưa chiếu hai dự đoán. Em vẫn ghi ý của mình trước.</p>}</div>
      case 'chot': return ct.cong_bo?.ket_luan ? <div key={j} className="rounded-xl border border-brand-200 bg-brand-50 p-3"><p className="text-[12px] font-bold uppercase text-brand-700">Phần cô chốt</p><p className="mt-1 whitespace-pre-wrap text-[14px] text-ink">{ct.cong_bo.ket_luan}</p></div> : <div key={j} className="rounded-xl border border-dashed border-line p-4 text-center text-[13px] text-ink-soft">Đang chờ cô công bố phần chốt. <button type="button" className="font-semibold text-brand-700 underline" onClick={lamMoi}>Tải lại</button></div>
      case 'ban_hoc': {
        const bh = ct.ban_hoc
        if (!bh) return <p key={j} className="rounded-xl border border-dashed border-line p-4 text-[13px] text-ink-soft">Chưa có bạn nào nộp sản phẩm. Em có thể đi tiếp; cô sẽ góp ý trực tiếp.</p>
        const nguon = dm.find((x) => x.ma === (ma === 'NV09' ? 'NV08' : ma)) ?? nv   // danh mục học sinh chỉ có bài em thấy (G17)
        return <div key={j} className="space-y-3"><div className="student-evidence rounded-xl border border-line bg-slate-50 p-4"><p className="mb-2 text-[12px] font-bold uppercase text-brand-700">Sản phẩm của một bạn (ẩn tên)</p>
          <BaiNopXem nv={nguon} du_lieu={bh.san_pham.du_lieu} anh={bh.san_pham.anh} chi={ma === 'NV06' ? ['ban_ve_1', 'cach_che_tao', 'ly_do_ca_nhan'] : ma === 'NV09' ? ['anh_sau', 'cac_muc', 'hien_tuong'] : ['thay_doi_gi', 'bang_chung', 'gioi_han']} /></div>
          {b.o.map(([k, nhan]) => <label key={k} className="block text-[13.5px] font-semibold text-ink">{nhan}<textarea rows={2} maxLength={600} disabled={!!bh.da_gui} value={bh.da_gui?.[k] ?? gopY[k] ?? ''} onChange={(e) => setGopY((x) => ({ ...x, [k]: e.target.value }))} className="field mt-1 font-normal" /></label>)}</div>
      }
      case 'gop_y_nhan': {
        const nhanO = Object.fromEntries((nv.man.flatMap((m) => m.khoi).find((x) => x.k === 'ban_hoc') as Extract<Khoi, { k: 'ban_hoc' }> | undefined)?.o ?? [])
        return <div key={j} className="space-y-2">{ct.gop_y.length ? ct.gop_y.map((g, n) => <div key={n} className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-[13px] text-violet-900"><b>Bạn {n + 1}</b>{Object.entries(g).map(([k, v]) => <p key={k}><span className="text-violet-700">{nhanO[k] ?? k}:</span> {v}</p>)}</div>) : <p className="rounded-xl border border-dashed border-line p-3 text-[13px] text-ink-soft">Chưa có bạn nào góp ý bài của em. <button type="button" className="font-semibold text-brand-700 underline" onClick={lamMoi}>Tải lại</button></p>}</div>
      }
      case 'phan_hoi_gv': return ct.bai_nop?.nhan_xet ? <p key={j} className="rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-900"><b>Cô nhận xét:</b> {ct.bai_nop.nhan_xet}</p> : null
      case 'so_sanh_lan': {
        const lan = (x: DuLieu | undefined) => { const m = (x?.cac_muc as Record<string, string | number>[] | undefined) ?? []; const on = m.filter((d) => d.du_gio === 'Có').map((d) => Number(d.tai)); return { cao: on.length ? `${Math.max(...on)} g` : '—', hong: [...new Set(m.map((d) => d.hien_tuong).filter((h) => h !== 'Ổn định'))].join(', ') || '—' } }
        const m1 = ct.lien_quan.NV08?.du_lieu, m2 = ma === 'NV11B' ? dl : ct.lien_quan.NV11B?.du_lieu
        const a = lan(m1), c = lan(m2)
        const vatLieu = (g: unknown, k: unknown) => (g === undefined ? '—' : `${g} tờ · ${k ?? '?'} cm`)
        const nv07 = ct.lien_quan.NV07?.du_lieu
        return <table key={j} className="w-full text-[13px]"><thead><tr className="border-b border-line text-left text-ink-soft"><th className="py-1.5">Chỉ số</th><th>Lần 1</th><th>Lần 2</th></tr></thead><tbody>
          {[['Tải giữ ổn định cao nhất', a.cao, c.cao], ['Hiện tượng', a.hong, c.hong], ...(nv07 ? [['Vật liệu', vatLieu(nv07.giay_thuc, nv07.keo_thuc), vatLieu(m2?.giay_thuc, m2?.keo_thuc)]] : [])].map(([x, y, z]) => <tr key={x} className="border-b border-line/60"><td className="py-1.5 font-semibold">{x}</td><td>{y}</td><td>{z}</td></tr>)}
        </tbody></table>
      }
      case 'de_xuat': return ct.goi_y.bat && ct.de_xuat ? <div key={j} className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-violet-900"><p className="flex items-center gap-1.5 text-[12px] font-bold"><Lightbulb size={15} />Gợi ý theo hồ sơ của riêng em</p><p className="mt-1 text-[14px] font-semibold">{ct.de_xuat.chon}</p><p className="text-[12.5px]">{ct.de_xuat.li_do} Em có quyền chọn khác.</p></div> : null
      case 'tong_hop': return <div key={j} className="student-evidence rounded-xl border border-line bg-slate-50 p-4"><BaiNopXem nv={nv} du_lieu={dl} anh={anhRa(anh)} /></div>
    }
  }

  return (
    <div className="student-wizard mx-auto max-w-4xl">
      {dauTrang}
      <ol className="student-steps -mx-4 mb-5 flex items-center gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" aria-label="Các bước">
        {nv.buoc.map((b, n) => (
          <li key={b} className="flex items-center gap-1 whitespace-nowrap">
            <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold ${n === man.buoc ? 'bg-brand-600 text-white' : n < man.buoc ? 'bg-brand-100 text-brand-800' : 'bg-white text-ink-mute ring-1 ring-line'}`}><b>{n + 1}</b>{b}</span>
            {n < nv.buoc.length - 1 && <ChevronRight size={13} className="text-ink-mute" />}
          </li>))}
      </ol>
      <section className="card student-task-sheet rise p-5 sm:p-8" key={i}>
        <header className="mb-4 flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 text-[13px] font-extrabold text-white">{String(i + 1).padStart(2, '0')}</span>
          <div className="flex-1"><h2 className="text-[22px] font-extrabold leading-snug text-ink sm:text-[26px]">{man.tieu_de}</h2><p className="text-[11.5px] text-ink-mute">Màn {i + 1}/{nv.man.length}{man.phut ? ` · ${man.phut.startsWith('phút') ? '' : 'phút '}${man.phut.replace(/ phút$/, '')}` : ''}</p></div>
        </header>
        <div className="space-y-4">
          {man.khoi.map(veKhoi)}
          {man.ai && !man.khoi.some((b) => b.k === 'ai') && veKhoi({ k: 'ai', nhan: 'Xin một câu gợi mở' }, 999)}
        </div>
        {man.chan && <p className="mt-3 flex items-center gap-1.5 text-[12px] text-ink-soft"><Lock size={12} />{man.chan}</p>}
        {loi && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{loi}</p>}
        {/* Điện thoại: thanh nút dính đáy, ngay trên thanh tab, để em không phải cuộn tìm nút đi tiếp. */}
        <p className="mt-4 text-center text-[11.5px] text-ink-mute sm:hidden" role="status">{luuLuc && `Đã tự lưu ${luuLuc}`}</p>
        <div className="sticky z-20 -mx-2 mt-2 flex items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-lg ring-1 ring-line backdrop-blur sm:static sm:mx-0 sm:mt-5 sm:justify-between sm:bg-transparent sm:p-0 sm:shadow-none sm:ring-0" style={{ bottom: 'calc(var(--chan-duoi, 0px) + 0.5rem)' }}>
          <Nut bien="nhat" disabled={i === 0 || dang} onClick={() => setI(i - 1)}>Quay lại</Nut>
          <span className="hidden text-[11px] text-ink-mute sm:inline" role="status">{luuLuc && `Đã tự lưu ${luuLuc}`}</span>
          <Nut bien="chinh" className="flex-1 sm:flex-none" disabled={dang} onClick={tiep}>{dang ? 'Đang lưu…' : man.nut}</Nut>
        </div>
      </section>
      {nhac && (
        <div role="dialog" aria-label="Gợi ý" className="rise fixed inset-x-3 z-40 rounded-2xl border border-violet-200 bg-white p-4 shadow-2xl sm:left-auto sm:right-4 sm:w-72" style={{ bottom: 'calc(var(--chan-duoi, 0px) + 0.75rem)' }}>
          <p className="flex items-center gap-1.5 text-[13.5px] font-bold text-violet-800"><Lightbulb size={16} />Em cần một gợi ý không?</p>
          <div className="mt-3 flex gap-2"><Nut bien="chinh" className="flex-1 sm:flex-none" onClick={xin}>Cho em gợi ý</Nut><Nut className="flex-1 sm:flex-none" onClick={() => { hoanDen.current = Date.now() + HOAN_MS; setNhac(false) }}>Em đang suy nghĩ</Nut></div>
          {!man.khoi.some((b) => b.k === 'ai') && !man.ai && <p className="mt-2 text-[11.5px] text-ink-soft">Gợi ý sẽ hiện ngay dưới đây.</p>}
        </div>)}
      {goiY.length > 0 && !man.ai && !man.khoi.some((b) => b.k === 'ai') && <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50 p-3 text-[13.5px] text-violet-900"><p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-violet-700">Gợi ý hệ thống</p>{goiY.map((g) => <p key={g}>{g}</p>)}</div>}
    </div>
  )
}
