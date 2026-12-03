import { useCallback, useEffect, useState } from 'react'
import { Home, School, Users, ShieldCheck } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, ProgressBar, Trong } from '../components/ui/Ui'
import { FormNv } from '../components/nv/FormNv'
import { KhaoSat } from '../components/nv/KhaoSat'
import { layDanhMuc, layTienDo, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type NvDanhMuc, type TienDo } from '../data/nv'

const VONG = { 1: 'Vòng 1 · Thiết kế, chế tạo và thử lần đầu', 2: 'Vòng 2 · Cải tiến và báo cáo' } as const

export function ManI_NhiemVu() {
  const [dm, setDm] = useState<NvDanhMuc[] | null>(null)
  const [td, setTd] = useState<TienDo | null>(null)
  const [mo, setMo] = useState<string | null>(null)
  const [loi, setLoi] = useState('')
  const tai = useCallback(() => { Promise.all([layDanhMuc(), layTienDo()]).then(([a, b]) => { setDm(a.nv); setTd(b) }).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])

  if (!dm || !td) return <><PageHead crumbs={['Em', 'Nhiệm vụ']} title="Nhiệm vụ của em" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>
  const dong = (ma: string) => td.nv.find((x) => x.ma === ma)!
  const xong = td.nv.filter((x) => x.trang_thai !== 'CHUA_NOP' && x.trang_thai !== 'CAN_SUA').length
  const tiep = td.nv.find((x) => x.trang_thai === 'CAN_SUA') ?? td.nv.find((x) => x.trang_thai === 'CHUA_NOP')

  return (
    <>
      <PageHead crumbs={['Em', 'Nhiệm vụ']} title="Cầu giấy chịu lực" sub={`${xong}/${dm.length} nhiệm vụ đã nộp · ${td.khao_sat ? TEN_MUC_HO_TRO[td.muc_ho_tro.muc] : 'làm khảo sát để bắt đầu'}`} />
      {!td.khao_sat ? <KhaoSat xong={tai} /> : mo ? <FormNv ma={mo} dong={() => setMo(null)} xong={() => { setMo(null); tai() }} /> : (
        <div className="space-y-5">
          <Card><div className="flex flex-wrap items-center gap-4"><div className="min-w-48 flex-1"><div className="mb-1.5 flex justify-between text-[12.5px] font-semibold text-ink"><span>Tiến độ</span><span>{xong}/{dm.length}</span></div><ProgressBar pct={(xong / dm.length) * 100} /></div>
            {tiep && <button onClick={() => setMo(tiep.ma)} className="rounded-xl bg-brand-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-700">{tiep.trang_thai === 'CAN_SUA' ? `Sửa ${tiep.ma}` : `Làm tiếp ${tiep.ma}`}</button>}</div></Card>
          {([1, 2] as const).map((v) => (
            <Card key={v} title={VONG[v]} pad={false}>
              <ul className="divide-y divide-line">
                {dm.filter((n) => n.vong === v).map((n) => {
                  const x = dong(n.ma), tt = TEN_TRANG_THAI_NV[x.trang_thai]
                  return (
                    <li key={n.ma}><button onClick={() => setMo(n.ma)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-left hover:bg-slate-50">
                      <span className="w-14 shrink-0 text-[12px] font-bold tabular-nums text-brand-700">{n.ma}</span>
                      <span className="min-w-52 flex-1"><span className="block text-[13.5px] font-semibold text-ink">{n.ten}</span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[11.5px] text-ink-soft">
                          <span className="flex items-center gap-1">{n.noi_lam === 'Ở nhà' ? <Home size={12} /> : <School size={12} />}{n.noi_lam}</span><span>{n.phut} phút</span>
                          {n.nhom && <span className="flex items-center gap-1"><Users size={12} />Nhóm</span>}{n.can_gv_duyet && <span className="flex items-center gap-1"><ShieldCheck size={12} />Cô duyệt</span>}</span></span>
                      {x.ho_tro && <Chip tone={x.ho_tro === 'TU_LAM' ? 'green' : 'teal'}>{x.ho_tro === 'TU_LAM' ? 'Tự làm' : 'Có gợi ý'}</Chip>}
                      <Chip tone={tt.tone} dot>{tt.nhan}</Chip></button></li>)
                })}
              </ul>
            </Card>))}
        </div>)}
    </>
  )
}
