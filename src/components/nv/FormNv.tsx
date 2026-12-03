import { useCallback, useEffect, useRef, useState } from 'react'
import { ImagePlus, Lightbulb, Users, X } from 'lucide-react'
import { Card, Chip, KhoiLuuY, Nut, Trong } from '../ui/Ui'
import { batDauNv, layChiTietNv, nopNv, thuNhoAnh, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, xinGoiY, type ChiTietNv, type TruongNv } from '../../data/nv'
import { useApp } from '../../lib/store'

type Gia = Record<string, string>
const maGui = () => `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function FormNv({ ma, dong, xong }: { ma: string; dong: () => void; xong: () => void }) {
  const { d } = useApp()
  const [ct, setCt] = useState<ChiTietNv | null>(null)
  const [gia, setGia] = useState<Gia>({})
  const [anh, setAnh] = useState<Record<string, string[]>>({})
  const [goiY, setGoiY] = useState<string[]>([])
  const [loi, setLoi] = useState('')
  const [thongBaoGoiY, setThongBaoGoiY] = useState('')
  const [dang, setDang] = useState(false)
  const guiMa = useRef(maGui())

  const tai = useCallback(async () => {
    try {
      await batDauNv(ma)
      const x = await layChiTietNv(ma); setCt(x)
      const b = x.bai_nop
      setGia(b ? Object.fromEntries(Object.entries(b.du_lieu).map(([k, v]) => [k, String(v)])) : {})
      setAnh(b ? b.anh.reduce<Record<string, string[]>>((a, i) => ({ ...a, [i.khoa]: [...(a[i.khoa] ?? []), i.data_url] }), {}) : {})
    } catch (e) { setLoi((e as Error).message) }
  }, [ma])
  useEffect(() => { setCt(null); setGoiY([]); setLoi(''); setThongBaoGoiY(''); guiMa.current = maGui(); void tai() }, [tai])

  if (loi && !ct) return <Trong>{loi}</Trong>
  if (!ct) return <Trong>Đang mở nhiệm vụ…</Trong>
  const { nv } = ct
  const khoa = ct.trang_thai === 'CHO_DUYET' || ct.trang_thai === 'DA_DUYET'
  const coThu = nv.truong.some((t) => (t.loai === 'anh' ? (anh[t.khoa]?.length ?? 0) > 0 : (gia[t.khoa] ?? '').trim() !== ''))

  const layNhom = () => {
    if (!ct.nhom_chung) return
    const g: Gia = { ...gia }, a = { ...anh }
    for (const t of nv.truong.filter((x) => x.chung)) {
      if (t.loai === 'anh') a[t.khoa] = ct.nhom_chung.anh.filter((i) => i.khoa === t.khoa).map((i) => i.data_url)
      else if (ct.nhom_chung.du_lieu[t.khoa] !== undefined) g[t.khoa] = String(ct.nhom_chung.du_lieu[t.khoa])
    }
    setGia(g); setAnh(a)
  }
  const xin = async () => {
    setThongBaoGoiY('')
    try { const r = await xinGoiY(ma); setGoiY((x) => [...x, r.noi_dung]); const x = await layChiTietNv(ma); setCt(x) }
    catch (e) { setThongBaoGoiY((e as Error).message) }
  }
  const nop = async () => {
    setDang(true); setLoi('')
    try {
      const du_lieu: Record<string, unknown> = {}
      for (const t of nv.truong) if (t.loai !== 'anh' && (gia[t.khoa] ?? '').trim() !== '') du_lieu[t.khoa] = t.loai === 'so' ? Number(gia[t.khoa]) : gia[t.khoa]
      await nopNv(ma, du_lieu, anh, guiMa.current)
      d({ kieu: 'TOAST', noi_dung: nv.can_gv_duyet ? 'Đã nộp. Cô sẽ xem và duyệt.' : 'Đã nộp bài.' }); xong()
    } catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }
  const nhanGoiY = ct.goi_y.da_xin < ct.goi_y.toi_da

  return (
    <div className="space-y-4">
      <Card title={`${nv.ma} · ${nv.ten}`} sub={`${nv.noi_lam} · khoảng ${nv.phut} phút · ${nv.nhom ? 'làm nhóm, nộp phần của em' : 'cá nhân'}`}
        action={<><Chip tone={TEN_TRANG_THAI_NV[ct.trang_thai].tone}>{TEN_TRANG_THAI_NV[ct.trang_thai].nhan}</Chip><Nut nho bien="nhat" onClick={dong} aria-label="Đóng"><X size={14} /></Nut></>}>
        <p className="text-[13px] text-ink-soft">{nv.mo_ta}</p>
        {ct.trang_thai === 'CAN_SUA' && ct.bai_nop?.nhan_xet && <div role="status" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13px] text-amber-900"><b>Cô nhận xét:</b> {ct.bai_nop.nhan_xet}</div>}
        {khoa && <KhoiLuuY className="mt-3">{ct.trang_thai === 'CHO_DUYET' ? 'Bài của em đang chờ cô duyệt, em chưa sửa được.' : 'Cô đã duyệt bài này. Em có thể xem lại nhưng không sửa.'}</KhoiLuuY>}
      </Card>

      {ct.nhom_chung && !khoa && <KhoiLuuY><span className="flex flex-wrap items-center gap-2">Bạn cùng nhóm {ct.nhom} đã nộp phần chung. <Nut nho bien="xanh" onClick={layNhom}><Users size={13} />Lấy phần chung của nhóm</Nut></span></KhoiLuuY>}

      <Card>
        <div className="space-y-4">
          {nv.truong.map((t) => <Truong key={t.khoa} t={t} khoa={khoa} gia={gia[t.khoa] ?? ''} anh={anh[t.khoa] ?? []}
            doi={(v) => setGia((g) => ({ ...g, [t.khoa]: v }))} doiAnh={(a) => setAnh((x) => ({ ...x, [t.khoa]: a }))} />)}
        </div>
      </Card>

      {!khoa && ct.goi_y.bat && (
        <Card icon={<Lightbulb size={16} />} title="Gợi ý" sub={`${TEN_MUC_HO_TRO[ct.goi_y.muc]} · sau khoảng ${ct.goi_y.sau_phut} phút kể từ lúc em mở nhiệm vụ`}>
          <p className="mb-2 text-[12.5px] text-ink-soft">Gợi ý là câu hỏi để em nghĩ tiếp, không phải đáp án. Em hãy tự thử một lượt trước. Khi em nhận gợi ý, hệ thống ghi lại để em và cô thấy cách em học.</p>
          {goiY.map((g, i) => <p key={i} className="mb-2 rounded-xl bg-sky/70 px-3 py-2 text-[13px] text-ink"><b className="text-[11px] uppercase tracking-wide text-ink-soft">Từ hệ thống · gợi ý {i + 1}</b><br />{g}</p>)}
          <div className="flex flex-wrap items-center gap-2">
            <Nut nho bien="xanh" onClick={xin} disabled={!coThu || !nhanGoiY}>{nhanGoiY ? 'Cho em một gợi ý' : 'Hết gợi ý cho nhiệm vụ này'}</Nut>
            {!coThu && <span className="text-[12px] text-ink-mute">Em điền một phần trước đã nhé.</span>}
          </div>
          {thongBaoGoiY && <p role="status" className="mt-2 text-[12.5px] text-amber-800">{thongBaoGoiY}</p>}
        </Card>
      )}

      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
      {!khoa && <div className="flex justify-end gap-2"><Nut bien="nhat" onClick={dong}>Để sau</Nut><Nut bien="chinh" onClick={nop} disabled={dang}>{dang ? 'Đang nộp…' : ct.bai_nop ? 'Nộp lại' : 'Nộp bài'}</Nut></div>}
    </div>
  )
}

function Truong({ t, khoa, gia, anh, doi, doiAnh }: { t: TruongNv; khoa: boolean; gia: string; anh: string[]; doi: (v: string) => void; doiAnh: (a: string[]) => void }) {
  const id = `f-${t.khoa}`
  const nhan = <label htmlFor={id} className="mb-1 block text-[13px] font-semibold text-ink">{t.nhan}{t.tuy_chon && <span className="ml-1 font-normal text-ink-mute">(không bắt buộc)</span>}{t.chung && <span className="ml-1 font-normal text-ink-mute">· phần chung của nhóm</span>}</label>
  const cls = 'w-full rounded-lg border border-line bg-white px-3 py-2 text-[13.5px] text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 disabled:bg-slate-50'
  if (t.loai === 'van_ban') return <div>{nhan}<textarea id={id} rows={3} maxLength={t.toi_da} disabled={khoa} value={gia} onChange={(e) => doi(e.target.value)} className={cls} /></div>
  if (t.loai === 'so') return <div>{nhan}<input id={id} type="number" inputMode="numeric" min={t.min} max={t.max} disabled={khoa} value={gia} onChange={(e) => doi(e.target.value)} className={`${cls} max-w-40`} /></div>
  if (t.loai === 'chon') return <div>{nhan}<select id={id} disabled={khoa} value={gia} onChange={(e) => doi(e.target.value)} className={cls}><option value="">Chọn…</option>{t.lua_chon!.map((o) => <option key={o}>{o}</option>)}</select></div>
  const toiDa = t.toi_da_anh ?? 1
  const chon = async (files: FileList | null) => {
    if (!files) return
    const ra: string[] = []
    for (const f of Array.from(files).slice(0, toiDa - anh.length)) { try { ra.push(await thuNhoAnh(f)) } catch { /* bỏ ảnh lỗi */ } }
    doiAnh([...anh, ...ra])
  }
  return (
    <div>{nhan}
      <div className="flex flex-wrap gap-2">
        {anh.map((a, i) => <div key={i} className="relative"><img src={a} alt={`${t.nhan} ${i + 1}`} className="h-24 w-32 rounded-lg border border-line object-cover" />
          {!khoa && <button type="button" onClick={() => doiAnh(anh.filter((_, j) => j !== i))} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-white text-ink shadow ring-1 ring-slate-300" aria-label="Xoá ảnh"><X size={11} /></button>}</div>)}
        {!khoa && anh.length < toiDa && (
          <label className="grid h-24 w-32 cursor-pointer place-items-center rounded-lg border-2 border-dashed border-slate-300 text-center text-[12px] text-ink-soft hover:border-brand-400 hover:text-brand-700">
            <span><ImagePlus size={20} className="mx-auto mb-1" />Chụp hoặc chọn ảnh</span>
            <input id={id} type="file" accept="image/*" multiple={toiDa > 1} className="sr-only" onChange={(e) => { void chon(e.target.files); e.target.value = '' }} />
          </label>)}
      </div>
    </div>
  )
}
