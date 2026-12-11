import { useCallback, useEffect, useMemo, useState } from 'react'
import { KhoiLuuY, Trong } from '../ui/Ui'
import { useApp } from '../../lib/store'
import { baoViecDoi, CHI_BAO_NV, tenBai, TEN_KET_QUA } from '../../data/nv'
import { tenChiBao } from '../hoso/hoSo'
import {
  ganNhanGiaThuyet, ghiChot, layChot, moChangChoLop, so, TEN_NHANH,
  type Chot, type DuLieuChot, type EmTrongChot, type LoaiGiaThuyet, type Nhanh,
} from '../../data/chot'

/** Chốt nào mở chặng nào: C1 → chặng 2, C2 → chặng 3, C3 → chặng 4. */
const CHANG_SAU: Partial<Record<Chot, number>> = { C1: 2, C2: 3, C3: 4 }

const MO_TA: Record<Chot, string> = {
  NHANH: 'Trước tiết có bài 03. Dựa vào lần tự kiểm đầu ở bài 02 và giả thuyết em viết ở bài 01 (đã gắn nhãn), không cần chấm mức. Hướng đi dùng cho 10 phút đầu bài 03.',
  C1: 'Sau bài 04. Điểm Phần 1 tính từ mức đã chấm ở bài 01, 02, 03. Hướng đi dùng cho Phần 2 (bài 05, 06).',
  C2: 'Khi duyệt bài 06. Điểm Phần 2 tính từ bài 05 và 06. Hướng đi dùng cho Phần 3 (bài 07–09).',
  C3: 'Đầu bài 10. Điểm Phần 3 tính từ bài 07, 08, 09. Hướng đi dùng cho Phần 4 (bài 10–12).',
  CUOI: 'Sau bài 12. Điểm Phần 4 tính từ bài 11A và 12. Dùng để giao bài luyện thêm sau bài.',
}
const NHANH: Nhanh[] = ['CUNG_CO', 'CHUAN', 'MO_RONG']
const LOAI: LoaiGiaThuyet[] = ['LUONG_GIAY', 'HINH_DANG', 'CHUA_RO']
const TEN_LOAI_NGAN: Record<LoaiGiaThuyet, string> = { LUONG_GIAY: 'Lượng giấy', HINH_DANG: 'Hình dạng', CHUA_RO: 'Chưa rõ' }

type Chon = Record<string, { nhanh: Nhanh | null; li_do: string }>

/** G20 — kết quả một phần (chốt) trong màn Bài học: điểm phần của từng em, gợi ý hướng đi, cô chọn và xác nhận.
 *  Hệ thống gợi ý, giáo viên quyết định; học sinh chỉ thấy điểm, không thấy tên hướng đi. */
export function KetQuaPhan({ chot, chamBai }: { chot: Chot; chamBai?: (ma_nv: string) => void }) {
  const { s, d } = useApp()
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
    if (Object.keys(thieu).length) { setLoiEm(thieu); setLoi('Có em được chọn khác gợi ý nhưng chưa ghi lí do.'); return }
    if (!ds.length) { setLoi('Chưa chọn hướng đi cho em nào.'); return }
    setDangLuu(true); setLoi('')
    try {
      const r = await ghiChot(chot, ds)
      d({ kieu: 'TOAST', noi_dung: `Đã xác nhận ${r.so_ghi} em${r.so_giu_nguyen ? `, ${r.so_giu_nguyen} giữ nguyên` : ''}.` })
      tai(); baoViecDoi()
    } catch (e) { setLoi((e as Error).message) } finally { setDangLuu(false) }
  }

  const moChang = async (n: number) => {
    setLoi('')
    try {
      const r = await moChangChoLop(n)
      d({ kieu: 'TOAST', noi_dung: r.da_mo ? `Phần ${n} đã mở cho cả lớp từ trước.` : `Đã mở Phần ${n} cho cả lớp.` })
      tai(); baoViecDoi()
    } catch (e) { setLoi((e as Error).message) }
  }

  const ganNhan = async (ma: string, loai: LoaiGiaThuyet) => {
    try { await ganNhanGiaThuyet(ma, loai); tai() } catch (e) { setLoi((e as Error).message) }
  }

  const hs = (dl?.hoc_sinh ?? []).filter((h) => !chiChuaChot || !h.quyet_dinh)
  const nghienCuu = s.che_do_nghien_cuu

  return (
    <div className="grid min-w-0 gap-4">
      <div>
        <h2 className="gv-title">{TEN_KET_QUA[chot]}</h2>
        <p className="gv-sub max-w-[70ch]">{MO_TA[chot]} Hệ thống gợi ý hướng đi, giáo viên quyết định. Học sinh chỉ thấy điểm.</p>
      </div>
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
      {!dl ? <Trong>Đang tải…</Trong> : !dl.hoc_sinh.length ? <Trong>Lớp chưa có học sinh.</Trong> : <>
        {!dl.ap_dung && <KhoiLuuY>{dl.lop.ten} là lớp đối chứng: không chọn hướng đi cho em. Bảng dưới chỉ để theo dõi điểm.</KhoiLuuY>}
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {NHANH.map((n) => <div key={n} className="gv-k"><span className="gv-t2">{TEN_NHANH[n]}</span><b>{dem[n]}</b></div>)}
          <div className="gv-k"><span className="gv-t2">{chot === 'NHANH' ? 'Chưa đủ dữ liệu' : 'Chưa đủ bài chấm'}</span><b>{dem.chua_goi_y}</b></div>
        </div>
        {dl.ap_dung && (
          <div className="flex flex-wrap items-center gap-3 text-[14px]">
            <span className="flex-1">Đã xác nhận <b>{dem.da_chot}/{dl.hoc_sinh.length}</b> em</span>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-ink-soft"><input id={`chi-chua-xac-nhan-${chot}`} type="checkbox" className="h-[18px] w-[18px]" checked={chiChuaChot} onChange={(e) => setChiChuaChot(e.target.checked)} />Chỉ em chưa xác nhận</label>
          </div>)}
        <div className="gv-card overflow-x-auto">
          <table className="gv-table is-gon min-w-[640px]">
            <thead><tr>
              <th>Học sinh</th>
              {chot === 'NHANH' ? <><th>Tự kiểm bài 02</th><th>Giả thuyết bài 01 và nhãn</th><th>Tự tin</th></>
                : <><th>Điểm {TEN_KET_QUA[chot].replace('Kết quả ', '')}</th><th>Mức đã chấm</th>{nghienCuu && <th className="so">Luỹ kế</th>}</>}
              <th>Hệ thống gợi ý</th>
              {dl.ap_dung && <th style={{ minWidth: 262 }}>Hướng đi chọn</th>}
            </tr></thead>
            <tbody>{hs.map((h) => (
              <Hang key={h.ma} h={h} chot={chot} apDung={dl.ap_dung} c={chon[h.ma] ?? { nhanh: null, li_do: '' }} loi={loiEm[h.ma]}
                datChon={(c) => { setChon((x) => ({ ...x, [h.ma]: c })); setLoiEm((x) => { const y = { ...x }; delete y[h.ma]; return y }) }}
                ganNhan={(l) => void ganNhan(h.ma, l)} nghienCuu={nghienCuu} chamBai={chamBai} />
            ))}</tbody>
          </table>
        </div>
        {dl.ap_dung && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" className="gv-btn" onClick={datTheoGoiY} disabled={dangLuu}>Chọn theo gợi ý cho em còn lại</button>
            <span className="flex-1" />
            <button type="button" className="gv-btn is-main" onClick={() => void luu()} disabled={dangLuu || dem.thay_doi === 0}>{dangLuu ? 'Đang lưu…' : `Xác nhận hướng đi (${dem.thay_doi} em)`}</button>
          </div>)}
        {CHANG_SAU[chot] && (
          <div className="gv-card flex flex-wrap items-center gap-3 px-[18px] py-3.5">
            <span className="gv-t2 min-w-[14rem] flex-1">Phần {CHANG_SAU[chot]} mở cho em nào đã được xác nhận. Tới tiết học có thể mở cho cả lớp một lần{dl.ap_dung ? '' : ' (cách duy nhất ở lớp đối chứng)'}.</span>
            {dl.chang_da_mo.includes(CHANG_SAU[chot]!)
              ? <span className="gv-pill xanh">Phần {CHANG_SAU[chot]} đã mở cho cả lớp</span>
              : <button type="button" className="gv-btn is-sm" onClick={() => void moChang(CHANG_SAU[chot]!)}>Mở Phần {CHANG_SAU[chot]} cho cả lớp</button>}
          </div>)}
        {nghienCuu && (
          <p className="gv-t2">
            Luật {dl.luat.phien_ban}. Củng cố khi trung bình mức dưới {so(dl.luat.nguong.cung_co_duoi, 1)} hoặc có M1, Mở rộng khi từ {so(dl.luat.nguong.mo_rong_tu, 1)}, không chỉ báo nào dưới M{dl.luat.nguong.mo_rong_muc_toi_thieu} và ít nhất {dl.luat.nguong.mo_rong_so_tu_lam} chỉ báo tự làm, chỉ báo M1–M2 kèm một bài bù. Điểm mỗi phần tối đa 2,5; điểm chủ đề = trung bình mức 12 chỉ báo × 2,5. Xin gợi ý không bị trừ điểm.
          </p>)}
      </>}
    </div>
  )
}

function Hang({ h, chot, apDung, c, loi, datChon, ganNhan, nghienCuu, chamBai }: {
  h: EmTrongChot; chot: Chot; apDung: boolean; c: { nhanh: Nhanh | null; li_do: string }; loi?: string; nghienCuu: boolean; chamBai?: (ma_nv: string) => void
  datChon: (c: { nhanh: Nhanh | null; li_do: string }) => void; ganNhan: (l: LoaiGiaThuyet) => void
}) {
  const khac = !!(c.nhanh && h.goi_y.nhanh && c.nhanh !== h.goi_y.nhanh)
  const n = h.chot_nhanh
  const chuaDu = chot !== 'NHANH' && !h.goi_y.nhanh
  return (
    <tr className="align-top">
      <td style={{ paddingTop: 14 }}><b>{h.ho_ten}</b>{nghienCuu && <div className="gv-t2">{h.ma}</div>}</td>
      {chot === 'NHANH' ? <>
        <td style={{ paddingTop: 14 }} className="tabular-nums">{n?.tu_kiem ? <b>{n.tu_kiem.so_dung}/{n.tu_kiem.tong}</b> : <span className="gv-t2">chưa làm</span>}</td>
        <td className="max-w-[320px]" style={{ paddingTop: 12, paddingBottom: 12 }}>
          {n?.gia_thuyet ? <p>{n.gia_thuyet}</p> : <p className="gv-t2">Chưa viết giả thuyết</p>}
          {n?.gia_thuyet_sau && <p className="gv-t2 mt-0.5">Sau gợi mở: {n.gia_thuyet_sau}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Nhãn giả thuyết của ${h.ho_ten}`}>
            {LOAI.map((l) => <button key={l} type="button" onClick={() => ganNhan(l)} aria-pressed={n?.loai_gia_thuyet === l} className="gv-chip" style={{ height: 32 }}>{TEN_LOAI_NGAN[l]}</button>)}
          </div>
        </td>
        <td style={{ paddingTop: 14 }} className="tabular-nums">{n?.tu_tin ?? '—'}{n?.tu_tin ? '/5' : ''}</td>
      </> : <>
        <td style={{ paddingTop: 14 }} className="tabular-nums">{h.chang && h.chang.so_da_cham ? <>{so(h.chang.diem)} <span className="gv-t2">/{so(h.chang.toi_da, 1)}</span></> : <span className="gv-t2">chưa đủ</span>}</td>
        <td style={{ paddingTop: 12, paddingBottom: 12 }}>
          <div className="flex flex-wrap gap-1.5">{h.chang?.chi_bao.map((x) => {
            const ma = CHI_BAO_NV[x.chi_bao]
            const nhan = `${nghienCuu ? x.chi_bao : tenBai(ma)} ${x.muc === null ? '–' : `M${x.muc}`}`
            const tieuDe = `${tenBai(ma)}. ${tenChiBao(x.chi_bao)}${x.boi_canh === 'CO_HO_TRO' ? ', có mở gợi ý' : x.boi_canh === 'DOC_LAP' ? ', tự làm' : ''}`
            const mau = x.muc === null ? 'xam' : x.muc <= 2 ? 'vang' : 'xanh'
            return x.muc === null && chamBai
              ? <button key={x.chi_bao} type="button" title={`${tieuDe}, bấm để chấm`} onClick={() => chamBai(ma)} className={`gv-pill ${mau} underline underline-offset-2`}>{nhan} chấm</button>
              : <span key={x.chi_bao} title={tieuDe} className={`gv-pill ${mau}`}>{nhan}</span>
          })}</div>
        </td>
        {nghienCuu && <td style={{ paddingTop: 14 }} className="so">{so(h.luy_ke)}</td>}
      </>}
      <td className="max-w-[240px]" style={{ paddingTop: 14, paddingBottom: 12 }}>
        {h.goi_y.nhanh ? <b>{TEN_NHANH[h.goi_y.nhanh]}{!h.goi_y.du_du_lieu && ' (tạm)'}</b> : <span className="gv-t2">Chưa đủ dữ liệu</span>}
        {h.goi_y.co === 'CHAC_MA_SAI' && <span className="gv-pill vang ml-1.5">Hiểu sai nhưng chắc chắn</span>}
        {h.goi_y.nhanh && <ul className="gv-t2 mt-0.5">{h.goi_y.ly_do.map((l, i) => <li key={i}>{l}</li>)}</ul>}
        {!!h.goi_y.bai_bu?.length && <ul className="gv-t2 mt-1">{h.goi_y.bai_bu.map((b) => <li key={b.nhiem_vu_id}>Bài bù: {b.tieu_de} ({b.phut}′)</li>)}</ul>}
      </td>
      {apDung && (
        <td style={{ paddingTop: 10, paddingBottom: 12 }}>
          <>
            <div className="flex flex-nowrap gap-1.5" role="radiogroup" aria-label={`Hướng đi cho ${h.ho_ten}`}>
              {NHANH.map((x) => <button key={x} type="button" role="radio" aria-checked={c.nhanh === x} aria-pressed={c.nhanh === x} onClick={() => datChon({ ...c, nhanh: x })} className="gv-chip" style={{ height: 32 }}>{TEN_NHANH[x]}</button>)}
            </div>
            {(khac || c.li_do) && <input aria-label={`Lí do cho ${h.ho_ten}`} value={c.li_do} maxLength={500} onChange={(e) => datChon({ ...c, li_do: e.target.value })}
              placeholder={khac ? 'Khác gợi ý: vì sao?' : 'Lí do (không bắt buộc)'} className="gv-input mt-2" style={loi ? { borderColor: '#e15b6a' } : undefined} />}
            {loi && <p className="mt-1 text-[12.5px] text-rose-700">{loi}</p>}
            {chuaDu && <p className="gv-t2 mt-1">Chưa đủ bài chấm: chọn theo nhận định của giáo viên</p>}
            {h.quyet_dinh && <p className="gv-t2 mt-1">Đã xác nhận: {TEN_NHANH[h.quyet_dinh.nhanh_gv]}</p>}
          </>
        </td>)}
    </tr>
  )
}
