import { useCallback, useEffect, useState } from 'react'
import { Card, KhoiLuuY, Nut, Trong } from '../ui/Ui'
import { layLoTrinhGv, NOI_LAM_NV, sinhLoTrinh, tenChiBao, xacNhanLoTrinh, type LoTrinh } from './hoSo'

/** Giáo viên: sinh đề xuất từ mức đã chấm, bỏ bớt, xác nhận để gửi cho em. */
export function LoTrinhGv({ ma }: { ma: string }) {
  const [d, setD] = useState<{ da_xac_nhan: LoTrinh | null; nhap: LoTrinh | null } | null>(null)
  const [bo, setBo] = useState<Set<string>>(new Set())
  const [loi, setLoi] = useState('')
  const [dang, setDang] = useState(false)
  const tai = useCallback(() => { layLoTrinhGv(ma).then((x) => { setD(x); setBo(new Set()); setLoi('') }).catch((e: Error) => setLoi(e.message)) }, [ma])
  useEffect(tai, [tai])
  const chay = async (f: () => Promise<unknown>) => { setDang(true); try { await f(); tai() } catch (e) { setLoi((e as Error).message) } finally { setDang(false) } }
  return (
    <Card className="sdt-support-card" title="Lộ trình cá nhân" sub="Hệ thống đề xuất theo mức đã chấm; em chỉ thấy bản thầy cô xác nhận.">
      {loi && <p role="alert" className="mb-2 text-sm text-amber-800">{loi}</p>}
      {!d ? <Trong>Đang tải…</Trong> : <div className="space-y-4">
        {d.da_xac_nhan && (
          <div>
            <h4 className="mb-1 text-[13px] font-bold">Em đang có ({new Date(d.da_xac_nhan.thoi_diem).toLocaleString('vi-VN')})</h4>
            <ul className="space-y-1 text-[13px]">{d.da_xac_nhan.muc.map((m) => (
              <li key={m.nhiem_vu_id}>{m.tieu_de} <span className="text-ink-soft">· {m.chi_bao} · {m.bai_lam?.length ? `em đã làm ${m.bai_lam.length} lần` : 'em chưa làm'}</span>{m.bai_lam?.at(-1) && <p className="ml-3 text-ink-soft">“{m.bai_lam.at(-1)!.noi_dung}”</p>}</li>
            ))}</ul>
          </div>
        )}
        {d.nhap ? (
          <div>
            <KhoiLuuY>Bản nháp, em chưa thấy. Bỏ dấu chọn ở việc nào thầy cô không muốn giao.</KhoiLuuY>
            <ul className="mt-2 space-y-2">{d.nhap.muc.map((m) => (
              <li key={m.nhiem_vu_id} className="text-[13px]">
                <label className="flex items-start gap-2">
                  <input type="checkbox" checked={!bo.has(m.nhiem_vu_id)} onChange={(e) => setBo((s) => { const n = new Set(s); if (e.target.checked) n.delete(m.nhiem_vu_id); else n.add(m.nhiem_vu_id); return n })} />
                  <span><b>{m.tieu_de}</b> <span className="text-ink-soft">· {m.chi_bao} đang ở mức {m.muc_hien_tai} · {NOI_LAM_NV[m.noi_lam]} · {m.phut} phút</span><br />{m.huong_dan}<br /><span className="text-ink-soft">{tenChiBao(m.chi_bao)}</span></span>
                </label>
              </li>
            ))}</ul>
            <div className="mt-3"><Nut bien="chinh" disabled={dang || bo.size >= d.nhap.muc.length} onClick={() => chay(() => xacNhanLoTrinh(d.nhap!.id, [...bo]))}>Xác nhận gửi cho em</Nut></div>
          </div>
        ) : (
          <div><Nut onClick={() => chay(() => sinhLoTrinh(ma))} disabled={dang}>{d.da_xac_nhan ? 'Đề xuất lộ trình mới theo mức hiện tại' : 'Đề xuất lộ trình'}</Nut></div>
        )}
      </div>}
    </Card>
  )
}
