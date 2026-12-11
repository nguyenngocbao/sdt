import { useState } from 'react'
import { Camera, PencilRuler, Plus, Trash2 } from 'lucide-react'
import { thuNhoAnh, type Anh, type DuLieu, type GiaTri, type TruongNv } from '../../data/nv'
import { Nut } from '../ui/Ui'
import { SoDo } from './SoDo'

/* Một ô nhập của màn học sinh. `khoa` = đã khoá (bản đầu) chỉ xem. */
export function ONhap({ t, dl, anh, dat, datAnh, khoa, baoLoi }: { t: TruongNv; dl: DuLieu; anh: Anh; dat: (v: GiaTri | undefined) => void; datAnh: (a: string[]) => void; khoa?: boolean; baoLoi: (s: string) => void }) {
  const v = dl[t.khoa]
  const [veSoDo, setVeSoDo] = useState(false)
  const id = `o-${t.khoa}`
  const nhan = <span className="mb-1.5 block text-[16px] font-semibold leading-snug text-ink lg:mb-2 lg:text-[18px]">{t.nhan}{t.tuy_chon && <span className="ml-1 font-normal text-ink-mute">(không bắt buộc)</span>}</span>

  if (t.loai === 'chon' && t.kieu === 'tich') return (
    <label className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 text-[16px] text-ink">
      <input type="checkbox" disabled={khoa} checked={v === 'Có'} onChange={(e) => dat(e.target.checked ? 'Có' : undefined)} className="mt-0.5 h-4 w-4 accent-brand-600" />{t.nhan}</label>)

  if (t.loai === 'chon') {
    const the = !t.kieu || t.kieu === 'radio'   // đáp án thường: thẻ chọn to, chữ cái A/B nếu đáp án bắt đầu bằng "A – "
    return (
      <fieldset disabled={khoa}><legend>{nhan}</legend>
        <div className={the ? 'hs-opts' : t.kieu === 'muc' ? 'hs-muc flex flex-wrap gap-1.5' : 'grid gap-2 sm:grid-cols-2'}>
          {t.lua_chon!.map((x) => {
            if (the) {
              const m = /^([A-D])\s*[–-]\s*(.+)$/.exec(x)
              return (
                <label key={x} className={`hs-opt ${v === x ? 'is-on' : ''}`}>
                  <input type="radio" name={id} checked={v === x} onChange={() => dat(x)} className="sr-only" />
                  {m ? <span className="hs-opt-chip" aria-hidden="true">{m[1]}</span> : <span className="hs-opt-dot" aria-hidden="true" />}
                  <span className="min-w-0">{m ? m[2] : x}</span></label>)
            }
            return (
              <label key={x} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-[16px] transition ${v === x ? 'border-brand-600 bg-brand-50 font-semibold text-brand-800' : 'border-line bg-white text-ink hover:border-brand-400'}`}>
                <input type="radio" name={id} checked={v === x} onChange={() => dat(x)} className="sr-only" />{x}</label>)
          })}
        </div></fieldset>)
  }

  if (t.loai === 'so' && t.kieu === 'thang') return (
    <fieldset disabled={khoa}><legend>{nhan}</legend>
      <div className="flex gap-2">{[1, 2, 3, 4, 5].map((x) => (
        <label key={x} className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full text-sm font-bold ring-1 ${v === x ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink ring-slate-300'}`}>
          <input type="radio" name={id} checked={v === x} onChange={() => dat(x)} className="sr-only" />{x}</label>))}</div>
      <p className="mt-1 text-[11.5px] text-ink-mute">1 là chưa chắc, 5 là rất chắc</p></fieldset>)

  if (t.loai === 'so') return (
    <label className="block">{nhan}<input type="number" inputMode="numeric" disabled={khoa} min={t.min} max={t.max} value={(v as number | undefined) ?? ''} onChange={(e) => dat(e.target.value === '' ? undefined : Number(e.target.value))} className="field !w-40" />
      {t.canh_bao_tren !== undefined && typeof v === 'number' && v > t.canh_bao_tren && <span role="alert" className="mt-1 block text-[12px] font-semibold text-amber-700">Vượt giới hạn {t.canh_bao_tren}. Em xem lại phương án nhé.</span>}</label>)

  if (t.loai === 'van_ban') return (
    <label className="block">{nhan}<textarea rows={t.dong ?? 3} disabled={khoa} maxLength={t.toi_da} placeholder={t.goi ?? 'Nhập câu trả lời của em…'} value={(v as string) ?? ''} onChange={(e) => dat(e.target.value === '' ? undefined : e.target.value)} className="field disabled:bg-slate-50" /></label>)

  if (t.loai === 'bang') {
    const dong = (v as Record<string, string | number>[] | undefined) ?? []
    const sua = (i: number, k: string, x: string | number | undefined) => dat(dong.map((d, j) => { if (j !== i) return d; const moi = { ...d }; if (x === undefined) delete moi[k]; else moi[k] = x; return moi }))
    return (
      <div>{nhan}
        <div className="space-y-2">{dong.map((d, i) => (
          <div key={i} className="rounded-xl border border-line bg-white p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[12px] font-bold text-brand-700"><span>Mức {i + 1}</span>{!khoa && <button type="button" aria-label={`Xoá mức ${i + 1}`} onClick={() => dat(dong.filter((_, j) => j !== i))} className="-m-2 grid h-10 w-10 place-items-center text-ink-mute hover:text-rose-700 sm:m-0 sm:h-auto sm:w-auto"><Trash2 size={16} /></button>}</div>
            <div className="grid gap-2 sm:grid-cols-2">{t.cot!.map((c) => (
              <label key={c.khoa} className="text-[11.5px] font-semibold text-ink-soft">{c.nhan}
                {c.loai === 'chon' ? <select disabled={khoa} value={(d[c.khoa] as string) ?? ''} onChange={(e) => sua(i, c.khoa, e.target.value || undefined)} className="field mt-0.5"><option value="">Chọn…</option>{c.lua_chon!.map((x) => <option key={x}>{x}</option>)}</select>
                  : <input type={c.loai === 'so' ? 'number' : 'text'} disabled={khoa} min={0} max={c.max} value={d[c.khoa] ?? ''} onChange={(e) => sua(i, c.khoa, e.target.value === '' ? undefined : c.loai === 'so' ? Number(e.target.value) : e.target.value)} className="field mt-0.5" />}</label>))}</div>
          </div>))}</div>
        {!khoa && dong.length < 20 && <Nut nho type="button" className="mt-2" onClick={() => dat([...dong, {}])}><Plus size={14} />Thêm mức tải</Nut>}
      </div>)
  }

  const ds = anh[t.khoa] ?? [], toiDa = t.toi_da_anh ?? 1
  const chonAnh = async (files: FileList | null) => {
    if (!files?.length) return
    try { const moi = await Promise.all([...files].slice(0, toiDa).map(thuNhoAnh)); datAnh(toiDa === 1 ? moi : [...ds, ...moi].slice(0, toiDa)) }
    catch (e) { baoLoi((e as Error).message) }
  }
  return (
    <div>{nhan}
      <div className="flex flex-wrap gap-2">
        {ds.map((a, i) => <div key={i} className="relative"><img src={a} alt={t.nhan} className="h-28 rounded-xl border border-line bg-white object-contain" />{!khoa && <button type="button" aria-label="Bỏ ảnh" onClick={() => datAnh(ds.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 rounded-full bg-white p-2 text-rose-700 shadow ring-1 ring-line sm:-right-1.5 sm:-top-1.5 sm:p-1"><Trash2 size={14} /></button>}</div>)}
        {!khoa && (ds.length < toiDa || toiDa === 1) && (
          <label className="flex h-28 w-36 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/40 text-[12px] font-semibold text-brand-700 hover:border-brand-500">
            <Camera size={20} />{ds.length ? 'Đổi / thêm ảnh' : 'Chụp / tải ảnh'}
            <input type="file" accept="image/*" multiple={toiDa > 1} className="sr-only" onChange={(e) => { void chonAnh(e.target.files); e.target.value = '' }} /></label>)}
        {!khoa && t.ve && !veSoDo && <button type="button" onClick={() => setVeSoDo(true)} className="flex h-28 w-36 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 text-[12px] font-semibold text-brand-700 hover:border-brand-500"><PencilRuler size={20} />Vẽ trên màn hình</button>}
      </div>
      {veSoDo && <div className="mt-2"><SoDo dong={() => setVeSoDo(false)} xong={(png) => { datAnh([png]); setVeSoDo(false) }} /></div>}
    </div>)
}
