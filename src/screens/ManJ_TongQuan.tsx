import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Donut, KhoiLuuY, Trong } from '../components/ui/Ui'
import { Radar } from '../components/nv/Radar'
import { layTongQuan, TEN_MUC_HO_TRO, type TongQuan } from '../data/nv'
import { tenChiBao } from '../components/hoso/hoSo'

export function ManJ_TongQuan() {
  const [t, setT] = useState<TongQuan | null>(null); const [loi, setLoi] = useState('')
  useEffect(() => { layTongQuan().then(setT).catch((e: Error) => setLoi(e.message)) }, [])
  if (!t) return <><PageHead crumbs={['Em', 'Tổng quan']} title="Em đang ở đâu?" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>
  return (
    <>
      <PageHead crumbs={['Em', 'Tổng quan']} title="Em đang ở đâu?" sub="Bức tranh học của em qua 12 nhiệm vụ" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Bản đồ học tập" sub="4 hợp phần của bài thiết kế"><div className="grid place-items-center"><Radar truc={t.truc} /></div></Card>
        <Card title="Em đã học thế nào" sub="Tự làm và có gợi ý đều là cách học, không hơn kém nhau">
          <div className="flex flex-wrap items-center gap-5">
            <Donut parts={[{ v: t.ho_tro.tu_lam, mau: '#0e8c93' }, { v: t.ho_tro.co_ho_tro, mau: '#7a5bd0' }, { v: Math.max(0, t.tien_do.tong - t.tien_do.da_nop), mau: '#e2eaf0' }]} giua={`${t.tien_do.da_nop}/${t.tien_do.tong}`} phu="đã nộp" />
            <ul className="space-y-2 text-[13px] text-ink">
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
      <div className="mt-4"><KhoiLuuY>Hình mạng nhện chỉ để em thấy mình đã đi tới đâu và còn chỗ nào chưa làm. Phần tím (mức thầy cô chấm) chỉ hiện khi thầy cô đã chấm. Đây không phải điểm số.</KhoiLuuY></div>
    </>
  )
}
