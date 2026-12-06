import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, KhoiLuuY, MaMan, Nut, Tabs, Trong } from '../components/ui/Ui'
import { ganThamSo, thamSo, useApp } from '../lib/store'
import { baoViecDoi } from '../data/nv'
import { tenChiBao } from '../components/hoso/hoSo'
import {
  ganNhanGiaThuyet, ghiChot, layChot, MAU_NHANH, moChangChoLop, so, TEN_NHANH,
  type Chot, type DuLieuChot, type EmTrongChot, type LoaiGiaThuyet, type Nhanh,
} from '../data/chot'

/** Chốt nào mở chặng nào: C1 → chặng 2, C2 → chặng 3, C3 → chặng 4. */
const CHANG_SAU: Partial<Record<Chot, number>> = { C1: 2, C2: 3, C3: 4 }

const CAC_CHOT: { id: Chot; nhan: string }[] = [
  { id: 'NHANH', nhan: 'Chốt nhanh' }, { id: 'C1', nhan: 'Chốt 1' }, { id: 'C2', nhan: 'Chốt 2' }, { id: 'C3', nhan: 'Chốt 3' }, { id: 'CUOI', nhan: 'Chốt cuối' },
]
const MO_TA: Record<Chot, string> = {
  NHANH: 'Tối trước tiết 1. Dùng tự kiểm NV02 lần đầu và loại giả thuyết NV01 (thầy cô gắn nhãn), không cần chấm mức. Nhánh dùng cho 10 phút đầu NV03.',
  C1: 'Sau NV04, trước NV05. Chặng 1: A2.3 (NV01), B1.2 (NV02), B1.3 (NV03). Nhánh dùng cho NV05–NV06.',
  C2: 'Khi duyệt NV06. Chặng 2: B2.1, B2.3 (NV05), C1.3 (NV06). Nhánh dùng cho NV07–NV09.',
  C3: 'Đầu NV10. Chặng 3: C3.1 (NV07), D1.2 (NV08), D2.3 (NV09). Nhánh dùng cho thử thách vòng 2 (NV10–NV12).',
  CUOI: 'Sau NV12. Chặng 4: D3.2 (NV11a), D3.4, D4.2 (NV12). Dùng để sinh lộ trình sau bài.',
}
const NHANH: Nhanh[] = ['CUNG_CO', 'CHUAN', 'MO_RONG']
const LOAI: LoaiGiaThuyet[] = ['LUONG_GIAY', 'HINH_DANG', 'CHUA_RO']
const TEN_LOAI_NGAN: Record<LoaiGiaThuyet, string> = { LUONG_GIAY: 'Lượng giấy', HINH_DANG: 'Hình dạng', CHUA_RO: 'Chưa rõ' }

type Chon = Record<string, { nhanh: Nhanh | null; li_do: string }>

const chotTuUrl = (): Chot => { const c = thamSo().get('chot') as Chot; return CAC_CHOT.some((x) => x.id === c) ? c : 'NHANH' }

/** Bảng chốt của cả lớp ở một chốt. G19: không còn trên menu; mở từ mốc chốt ở "Lộ trình bài" (?chot=C1…). */
export function ManN_ChotChang() {
  const { d } = useApp()
  const [chot, setChotState] = useState<Chot>(chotTuUrl)
  const setChot = (c: Chot) => { setChotState(c); ganThamSo({ chot: c }) }
  const [dl, setDl] = useState<DuLieuChot | null>(null)
  const [chon, setChon] = useState<Chon>({})
  const [loi, setLoi] = useState('')
  const [loiEm, setLoiEm] = useState<Record<string, string>>({})
  const [dangLuu, setDangLuu] = useState(false)
  const [chiChuaChot, setChiChuaChot] = useState(false)

  const tai = useCallback(() => {
    setLoi('')
    layChot(chot).then((x) => {
      setDl(x)
      setChon(Object.fromEntries(x.hoc_sinh.map((h) => [h.ma, { nhanh: h.quyet_dinh?.nhanh_gv ?? null, li_do: h.quyet_dinh?.li_do ?? '' }])))
      setLoiEm({})
    }).catch((e: Error) => setLoi(e.message))
  }, [chot])
  useEffect(() => { setDl(null); tai() }, [tai])

  const dem = useMemo(() => {
    const r = { CUNG_CO: 0, CHUAN: 0, MO_RONG: 0, chua_goi_y: 0, da_chot: 0, thay_doi: 0 }
    for (const h of dl?.hoc_sinh ?? []) {
      if (h.goi_y.nhanh) r[h.goi_y.nhanh]++; else r.chua_goi_y++
      if (h.quyet_dinh) r.da_chot++
      const c = chon[h.ma]
      if (c?.nhanh && (c.nhanh !== h.quyet_dinh?.nhanh_gv || (c.li_do.trim() || null) !== (h.quyet_dinh?.li_do ?? null))) r.thay_doi++
    }
    return r
  }, [dl, chon])

  const datTheoGoiY = () => setChon((c) => {
    const m = { ...c }
    for (const h of dl?.hoc_sinh ?? []) if (!m[h.ma]?.nhanh && h.goi_y.nhanh) m[h.ma] = { nhanh: h.goi_y.nhanh, li_do: '' }
    return m
  })

  const luu = async () => {
    if (!dl) return
    const ds = dl.hoc_sinh.filter((h) => chon[h.ma]?.nhanh).map((h) => ({ ma_hs: h.ma, nhanh: chon[h.ma].nhanh as Nhanh, li_do: chon[h.ma].li_do.trim() || undefined }))
    const thieu: Record<string, string> = {}
    for (const h of dl.hoc_sinh) {
      const c = chon[h.ma]
      if (c?.nhanh && h.goi_y.nhanh && c.nhanh !== h.goi_y.nhanh && !c.li_do.trim()) thieu[h.ma] = 'Khác gợi ý: ghi lí do một dòng.'
    }
    if (Object.keys(thieu).length) { setLoiEm(thieu); setLoi('Có học sinh chọn khác gợi ý nhưng chưa ghi lí do.'); return }
    if (!ds.length) { setLoi('Chưa chọn nhánh cho học sinh nào.'); return }
    setDangLuu(true); setLoi('')
    try {
      const r = await ghiChot(chot, ds)
      d({ kieu: 'TOAST', noi_dung: `Đã chốt ${r.so_ghi} học sinh${r.so_giu_nguyen ? `, ${r.so_giu_nguyen} giữ nguyên` : ''}.` })
      tai(); baoViecDoi()
    } catch (e) { setLoi((e as Error).message) } finally { setDangLuu(false) }
  }

  const moChang = async (n: number) => {
    setLoi('')
    try {
      const r = await moChangChoLop(n)
      d({ kieu: 'TOAST', noi_dung: r.da_mo ? `Chặng ${n} đã mở cho cả lớp từ trước.` : `Đã mở chặng ${n} cho cả lớp.` })
      tai(); baoViecDoi()
    } catch (e) { setLoi((e as Error).message) }
  }

  const ganNhan = async (ma: string, loai: LoaiGiaThuyet) => {
    try { await ganNhanGiaThuyet(ma, loai); tai() } catch (e) { setLoi((e as Error).message) }
  }

  const hs = (dl?.hoc_sinh ?? []).filter((h) => !chiChuaChot || !h.quyet_dinh)

  return (
    <div className="sdt-checkpoint-page">
      <button type="button" onClick={() => d({ kieu: 'DOI_MAN_HINH', man_hinh: 'P' })} className="mb-2 flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-brand-700 hover:bg-brand-50"><ArrowLeft size={16} />Lộ trình bài</button>
      <PageHead crumbs={['Lộ trình bài', 'Chốt chặng']} title={<><MaMan ma="N" />Chốt chặng</>}
        sub="Hệ thống tính điểm chặng và gợi ý nhánh; thầy cô quyết định nhánh cho từng em. Học sinh không thấy tên nhánh." />
      <div className="mb-3"><Tabs tabs={CAC_CHOT} value={chot} onChange={setChot} /></div>
      <p className="mb-3 text-[13px] text-ink-soft">{MO_TA[chot]}</p>
      {loi && <p role="alert" className="mb-3 text-sm text-rose-700">{loi}</p>}
      {!dl ? <Trong>Đang tải…</Trong> : !dl.hoc_sinh.length ? <Trong>Lớp chưa có học sinh.</Trong> : (
        <>
          {!dl.ap_dung && <div className="mb-3"><KhoiLuuY>{dl.lop.ten} là lớp đối chứng: không chốt chặng, không chia nhánh. Bảng dưới chỉ để thầy cô theo dõi điểm.</KhoiLuuY></div>}
          {CHANG_SAU[chot] && (
            <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-[12.5px] text-ink-soft">
              <span className="min-w-56 flex-1">Chặng {CHANG_SAU[chot]} mở cho từng em khi thầy cô chốt em đó. Đến tiết học, có thể mở cho cả lớp một lần (cũng là cách duy nhất ở lớp đối chứng).</span>
              {dl.chang_da_mo.includes(CHANG_SAU[chot]!)
                ? <Chip tone="green" dot>Chặng {CHANG_SAU[chot]} đã mở cho cả lớp</Chip>
                : <Nut onClick={() => void moChang(CHANG_SAU[chot]!)}>Mở chặng {CHANG_SAU[chot]} cho cả lớp</Nut>}
            </div>)}
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[12.5px]">
            <span className="text-ink-soft">Gợi ý:</span>
            {NHANH.map((n) => <span key={n} className={`rounded-full px-2.5 py-1 font-semibold ring-1 ${MAU_NHANH[n]}`}>{TEN_NHANH[n]} {dem[n]}</span>)}
            {dem.chua_goi_y > 0 && <Chip tone="slate">Chưa đủ dữ liệu {dem.chua_goi_y}</Chip>}
            <span className="ml-2 text-ink-soft">Đã chốt <b>{dem.da_chot}/{dl.hoc_sinh.length}</b></span>
            <label className="ml-auto flex items-center gap-1.5 text-ink-soft"><input type="checkbox" checked={chiChuaChot} onChange={(e) => setChiChuaChot(e.target.checked)} />Chỉ em chưa chốt</label>
          </div>
          <Card pad={false}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-[12.5px]">
                <thead><tr className="border-b border-line text-left text-ink-soft">
                  <th className="px-3 py-2 font-semibold">Học sinh</th>
                  {chot === 'NHANH' ? <>
                    <th className="px-2 py-2 font-semibold" title="Lần tự kiểm đầu tiên, đã khoá">Tự kiểm NV02</th>
                    <th className="px-2 py-2 font-semibold">Giả thuyết NV01 (bản đầu) và nhãn</th>
                    <th className="px-2 py-2 font-semibold">Tự tin</th>
                  </> : <>
                    <th className="px-2 py-2 font-semibold">Mức 3 chỉ báo</th>
                    <th className="px-2 py-2 font-semibold">Điểm chặng</th>
                    <th className="px-2 py-2 font-semibold">Luỹ kế</th>
                  </>}
                  <th className="px-2 py-2 font-semibold">Gợi ý của hệ thống</th>
                  {dl.ap_dung && <th className="px-2 py-2 font-semibold">Thầy cô quyết định</th>}
                </tr></thead>
                <tbody>{hs.map((h) => (
                  <Hang key={h.ma} h={h} chot={chot} apDung={dl.ap_dung} c={chon[h.ma] ?? { nhanh: null, li_do: '' }} loi={loiEm[h.ma]}
                    datChon={(c) => { setChon((x) => ({ ...x, [h.ma]: c })); setLoiEm((x) => { const y = { ...x }; delete y[h.ma]; return y }) }}
                    ganNhan={(l) => void ganNhan(h.ma, l)} />
                ))}</tbody>
              </table>
            </div>
          </Card>
          {dl.ap_dung && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Nut onClick={datTheoGoiY} disabled={dangLuu}>Chọn theo gợi ý cho em chưa chọn</Nut>
              <Nut bien="chinh" onClick={() => void luu()} disabled={dangLuu || dem.thay_doi === 0}>{dangLuu ? 'Đang lưu…' : `Xác nhận chốt (${dem.thay_doi} thay đổi)`}</Nut>
              <span className="text-[12px] text-ink-soft">Có thể xác nhận nhánh trước rồi chấm mức sau; khi chưa chấm đủ, gợi ý chỉ là tạm. Luật {dl.luat.phien_ban}.</span>
            </div>
          )}
          <p className="mt-3 text-[11.5px] text-ink-soft">
            Củng cố khi trung bình mức dưới {so(dl.luat.nguong.cung_co_duoi, 1)} hoặc có M1 · Mở rộng khi từ {so(dl.luat.nguong.mo_rong_tu, 1)}, không chỉ báo nào dưới M{dl.luat.nguong.mo_rong_muc_toi_thieu} và ít nhất {dl.luat.nguong.mo_rong_so_tu_lam} chỉ báo tự làm · chỉ báo M1–M2 kèm một bài bù. Điểm chặng tối đa 2,5; điểm chủ đề = trung bình mức 12 chỉ báo × 2,5. Xin gợi ý không bị trừ điểm.
          </p>
        </>
      )}
    </div>
  )
}

function Hang({ h, chot, apDung, c, loi, datChon, ganNhan }: {
  h: EmTrongChot; chot: Chot; apDung: boolean; c: { nhanh: Nhanh | null; li_do: string }; loi?: string
  datChon: (c: { nhanh: Nhanh | null; li_do: string }) => void; ganNhan: (l: LoaiGiaThuyet) => void
}) {
  const khac = !!(c.nhanh && h.goi_y.nhanh && c.nhanh !== h.goi_y.nhanh)
  const n = h.chot_nhanh
  return (
    <tr className="border-b border-line/70 align-top">
      <td className="px-3 py-2"><div className="font-medium text-ink">{h.ho_ten}</div><div className="text-[11px] text-ink-mute">{h.ma}{h.nhom ? ` · nhóm ${h.nhom}` : ''}</div></td>
      {chot === 'NHANH' ? <>
        <td className="px-2 py-2 tabular-nums">{n?.tu_kiem ? <b>{n.tu_kiem.so_dung}/{n.tu_kiem.tong}</b> : <span className="text-ink-mute">chưa làm</span>}</td>
        <td className="max-w-[340px] px-2 py-2">
          {n?.gia_thuyet ? <p className="text-ink">{n.gia_thuyet}</p> : <p className="text-ink-mute">Chưa viết giả thuyết</p>}
          {n?.gia_thuyet_sau && <p className="mt-0.5 text-[11.5px] text-ink-soft">Sau gợi mở: {n.gia_thuyet_sau}</p>}
          <div className="mt-1.5 flex flex-wrap gap-1" role="group" aria-label={`Nhãn giả thuyết của ${h.ho_ten}`}>
            {LOAI.map((l) => (
              <button key={l} type="button" onClick={() => ganNhan(l)} aria-pressed={n?.loai_gia_thuyet === l}
                className={`rounded-md px-2 py-0.5 text-[11.5px] font-semibold ring-1 ${n?.loai_gia_thuyet === l ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink-soft ring-slate-300 hover:bg-slate-50'}`}>{TEN_LOAI_NGAN[l]}</button>
            ))}
          </div>
        </td>
        <td className="px-2 py-2 tabular-nums">{n?.tu_tin ?? '—'}{n?.tu_tin ? '/5' : ''}</td>
      </> : <>
        <td className="px-2 py-2">
          <div className="flex flex-wrap gap-1">{h.chang?.chi_bao.map((x) => (
            <span key={x.chi_bao} title={`${x.chi_bao} · ${tenChiBao(x.chi_bao)}${x.boi_canh === 'CO_HO_TRO' ? ' · có mở gợi ý' : x.boi_canh === 'DOC_LAP' ? ' · tự làm' : ''}`}
              className={`rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ring-1 ${x.muc === null ? 'bg-slate-50 text-ink-mute ring-slate-200' : x.muc <= 2 ? 'bg-amber-50 text-amber-900 ring-amber-200' : 'bg-emerald-50 text-emerald-900 ring-emerald-200'} ${x.boi_canh === 'CO_HO_TRO' ? 'outline outline-2 outline-[#7a5bd0]/50' : ''}`}>
              {x.chi_bao} {x.muc === null ? '—' : `M${x.muc}`}
            </span>))}</div>
        </td>
        <td className="px-2 py-2 tabular-nums"><b>{so(h.chang?.diem)}</b><span className="text-ink-mute">/{so(h.chang?.toi_da, 1)}</span>{h.chang && !h.chang.du && <div className="text-[11px] text-ink-mute">chấm {h.chang.so_da_cham}/3</div>}</td>
        <td className="px-2 py-2 tabular-nums">{so(h.luy_ke)}{h.diem_chu_de !== null && <div className="text-[11px] text-ink-soft">Chủ đề {so(h.diem_chu_de)}/10</div>}</td>
      </>}
      <td className="max-w-[260px] px-2 py-2">
        {h.goi_y.nhanh ? <span className={`inline-block rounded-full px-2 py-0.5 text-[11.5px] font-bold ring-1 ${MAU_NHANH[h.goi_y.nhanh]}`}>{TEN_NHANH[h.goi_y.nhanh]}{!h.goi_y.du_du_lieu && ' (tạm)'}</span> : <span className="text-ink-mute">Chưa đủ dữ liệu</span>}
        {h.goi_y.co === 'CHAC_MA_SAI' && <span className="ml-1 inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-800 ring-1 ring-rose-200">Hiểu sai nhưng chắc chắn</span>}
        <ul className="mt-1 space-y-0.5 text-[11.5px] text-ink-soft">{h.goi_y.ly_do.map((l, i) => <li key={i}>{l}</li>)}</ul>
        {!!h.goi_y.bai_bu?.length && <ul className="mt-1 space-y-0.5 text-[11.5px]">{h.goi_y.bai_bu.map((b) => <li key={b.nhiem_vu_id}>Bài bù <b>{b.nhiem_vu_id}</b>: {b.tieu_de} ({b.phut}′)</li>)}</ul>}
      </td>
      {apDung && (
        <td className="px-2 py-2">
          <div className="flex gap-1" role="radiogroup" aria-label={`Nhánh cho ${h.ho_ten}`}>
            {NHANH.map((x) => (
              <button key={x} type="button" role="radio" aria-checked={c.nhanh === x} onClick={() => datChon({ ...c, nhanh: x })}
                className={`rounded-md px-2 py-1 text-[11.5px] font-semibold ring-1 ${c.nhanh === x ? MAU_NHANH[x] + ' ring-2' : 'bg-white text-ink-soft ring-slate-300 hover:bg-slate-50'}`}>{TEN_NHANH[x]}</button>
            ))}
          </div>
          {(khac || c.li_do) && (
            <input aria-label={`Lí do cho ${h.ho_ten}`} value={c.li_do} maxLength={500} onChange={(e) => datChon({ ...c, li_do: e.target.value })}
              placeholder={khac ? 'Khác gợi ý: vì sao?' : 'Lí do (không bắt buộc)'} className={`mt-1.5 w-full rounded-md px-2 py-1 text-[12px] ring-1 ${loi ? 'ring-rose-400' : 'ring-slate-300'}`} />
          )}
          {loi && <p className="mt-0.5 text-[11px] text-rose-700">{loi}</p>}
          {h.quyet_dinh && <p className="mt-1 text-[11px] text-ink-mute">Đã chốt: {TEN_NHANH[h.quyet_dinh.nhanh_gv]} · {new Date(h.quyet_dinh.thoi_diem).toLocaleString('vi-VN')}</p>}
        </td>
      )}
    </tr>
  )
}
