import { useAuth } from '../lib/auth'
import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Sparkles, BookOpen, Lightbulb, PencilLine } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Donut, KhoiLuuY, Trong } from '../components/ui/Ui'
import { Radar } from '../components/nv/Radar'
import { layTongQuan, TEN_MUC_HO_TRO, type TongQuan } from '../data/nv'
import { layHoSoCuaToi, tenChiBao, type HoSo } from '../components/hoso/hoSo'
import { ChipTrangThaiChiBao, NhanBoiCanh, TenMuc } from '../components/hoso/ChiBaoUi'
import { LoTrinhCuaEm } from '../components/hoso/LoTrinhCaNhan'
import { so } from '../data/chot'

export function ManJ_TongQuan() {
  const { user } = useAuth()
  const [t, setT] = useState<TongQuan | null>(null); const [loi, setLoi] = useState('')
  const [hs, setHs] = useState<HoSo | null>(null)
  useEffect(() => { layTongQuan().then(setT).catch((e: Error) => setLoi(e.message)); layHoSoCuaToi().then(setHs).catch(() => undefined) }, [])
  if (!t) return <><PageHead crumbs={['Em', 'Tổng quan']} title="Em đang ở đâu?" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>
  return (
    <>
      <div className="sdt-profile-intro"><PageHead crumbs={['Em', 'Tổng quan']} title="Mỗi bước tiến đều có ý nghĩa." sub={`${user?.ho_ten.split(' ').slice(-2).join(' ') ?? 'Em'}, đây là bức tranh học tập từ những bài cô đã mở.`} />
        <div className="sdt-profile-stats"><div><BookOpen size={22} /><span><strong>{t.tien_do.da_nop}</strong> bài đã nộp</span></div><div><PencilLine size={22} /><span><strong>{t.ho_tro.tu_lam}</strong> nhiệm vụ tự làm</span></div><div><Lightbulb size={22} /><span><strong>{t.ho_tro.co_ho_tro}</strong> nhiệm vụ có gợi ý</span></div></div></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Bản đồ học tập" sub="4 hợp phần của bài thiết kế"><Radar truc={t.truc} />
          <table className="mt-3 w-full text-[12.5px]"><thead><tr className="border-b border-line text-left text-ink-soft"><th className="py-1">Hợp phần</th><th>Đã nộp</th><th>Có gợi ý</th><th>Cô chấm</th></tr></thead>
            <tbody>{t.truc.map((x) => <tr key={x.ma} className="border-b border-line/60"><td className="py-1 pr-2">{x.ten}</td><td>{Math.round(x.tien_do * 100)}%</td><td>{x.ti_le_ai === null ? '—' : `${x.ti_le_ai}%`}</td><td>{x.muc_gv === null ? '—' : `${x.muc_gv}/4`}</td></tr>)}</tbody></table></Card>
        <Card title="Em đã học thế nào" sub="Tự làm và có gợi ý đều là cách học, không hơn kém nhau">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
            <Donut parts={[{ v: t.ho_tro.tu_lam, mau: '#1f7a4d' }, { v: t.ho_tro.co_ho_tro, mau: '#7a5bd0' }, { v: Math.max(0, t.tien_do.tong - t.tien_do.da_nop), mau: '#e2eaf0' }]} giua={`${t.tien_do.da_nop}`} phu="bài đã nộp" />
            <ul className="w-full space-y-2 text-[13.5px] text-ink sm:w-auto sm:flex-1 sm:text-[13px]">
              <li><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-brand-600" />Tự làm: <b>{t.ho_tro.tu_lam}</b> nhiệm vụ</li>
              <li><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#7a5bd0]" />Có gợi ý: <b>{t.ho_tro.co_ho_tro}</b> nhiệm vụ ({t.ho_tro.ti_le_ho_tro}% trong số đã nộp)</li>
              <li className="text-ink-soft">Gợi ý với em: {TEN_MUC_HO_TRO[t.muc_ho_tro.muc].toLowerCase()}. {t.muc_ho_tro.ly_do.join(' ')}</li>
            </ul>
          </div>
        </Card>
        <Card title="Cần để ý" icon={<AlertTriangle size={16} />}>
          {t.canh_bao.length === 0 ? <p className="flex items-center gap-2 text-[13px] text-ink-soft"><CheckCircle2 size={16} className="text-emerald-600" />Chưa có gì cần lưu ý. Em cứ tiếp tục nhé.</p> : (
            <ul className="space-y-2">{t.canh_bao.map((c, i) => <li key={i} className={`rounded-xl px-3 py-2 text-[13px] ${c.muc === 'can_lam' ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200' : 'bg-slate-50 text-ink ring-1 ring-slate-200'}`}>{c.noi_dung}</li>)}</ul>)}
        </Card>
        <Card title="Có thể cải thiện" icon={<Sparkles size={16} />} sub="Theo mức thầy cô đã chấm">
          {t.can_cai_thien.length === 0 ? <p className="text-[13px] text-ink-soft">Chưa có chỉ báo nào được chấm ở mức cần cải thiện.</p> : (
            <ul className="space-y-2">{t.can_cai_thien.map((c) => <li key={c.chi_bao} className="text-[13px]"><b>{c.chi_bao}</b> · {tenChiBao(c.chi_bao)} <span className="text-ink-mute">(mức {c.muc})</span>{c.li_do && <span className="block text-ink-soft">{c.li_do}</span>}</li>)}</ul>)}
        </Card>
      </div>
      {t.diem && (
        <div className="mt-4"><Card title="Điểm theo chặng" sub="Mỗi chặng tối đa 2,5 điểm. Điểm hiện ra khi thầy cô chốt xong chặng.">
          {t.diem.chang.length === 0 ? <p className="text-[13px] text-ink-soft">Chưa có chặng nào được chốt.</p> : (
            <ul className="divide-y divide-slate-100 text-[13px]">{t.diem.chang.map((c) => (
              <li key={c.so} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>Chặng {c.so}. {c.ten} <span className="text-ink-mute">({c.chi_bao.map((x) => x.chi_bao).join(', ')})</span></span>
                <span className="tabular-nums"><b>{so(c.diem)}</b>/{so(c.toi_da, 1)}</span>
              </li>))}</ul>)}
          {t.diem.chang.length > 0 && <p className="mt-2 text-[13px]">Cộng dồn: <b>{so(t.diem.luy_ke)}</b>{t.diem.diem_chu_de !== null && <> · Điểm chủ đề: <b>{so(t.diem.diem_chu_de)}/10</b></>}</p>}
          <p className="mt-1 text-[12px] text-ink-soft">Mở gợi ý không làm em bị trừ điểm.</p>
        </Card></div>
      )}
      <div className="mt-4"><LoTrinhCuaEm /></div>
      {hs && (
        <div className="mt-4"><Card title="Mức thầy cô đã chấm" sub="12 chỉ báo của bài thiết kế; “có mở gợi ý” chỉ là cách em đã học ở lượt đó">
          <ul className="divide-y divide-slate-100">{hs.chi_bao.map((o) => (
            <li key={o.chi_bao} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[13px]">
              <span><b>{o.chi_bao}</b> · {tenChiBao(o.chi_bao)} <span className="text-ink-mute">({o.ma_nv})</span></span>
              <span className="flex flex-wrap items-center gap-2"><TenMuc muc={o.muc ?? o.muc_ban_cu} /><ChipTrangThaiChiBao t={o.trang_thai} /><NhanBoiCanh b={o.boi_canh} /></span>
              {o.li_do && <p className="basis-full text-[12.5px] text-ink-soft">Thầy cô ghi: {o.li_do}</p>}
            </li>))}</ul>
        </Card></div>
      )}
      <div className="mt-4"><KhoiLuuY>Hình mạng nhện chỉ để em thấy mình đã đi tới đâu và còn chỗ nào chưa làm. Phần tím (mức thầy cô chấm) chỉ hiện khi thầy cô đã chấm. Đây không phải điểm số.</KhoiLuuY></div>
    </>
  )
}
