import { useCallback, useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, KhoiLuuY, Nut, Trong } from '../components/ui/Ui'
import { Radar } from '../components/nv/Radar'
import { BaiNopXem } from '../components/nv/BaiNopXem'
import { datNhom, layChiTietEm, layDanhMuc, layTienDoLop, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type NvDanhMuc, type TrangThaiNv } from '../data/nv'

const KY: Record<TrangThaiNv, string> = { CHUA_NOP: '·', DA_NOP: '✓', CHO_DUYET: '⏳', DA_DUYET: '✓✓', CAN_SUA: '!' }
const MAU: Record<TrangThaiNv, string> = { CHUA_NOP: 'bg-slate-100 text-slate-400', DA_NOP: 'bg-emerald-50 text-emerald-700', CHO_DUYET: 'bg-sky-100 text-sky-800', DA_DUYET: 'bg-emerald-100 text-emerald-800', CAN_SUA: 'bg-amber-100 text-amber-800' }

export function ManL_TienDoLop() {
  const [lop, setLop] = useState<Awaited<ReturnType<typeof layTienDoLop>> | null>(null)
  const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [chon, setChon] = useState<string | null>(null)
  const [ct, setCt] = useState<Awaited<ReturnType<typeof layChiTietEm>> | null>(null)
  const [nhom, setNhom] = useState(''); const [loi, setLoi] = useState('')
  const tai = useCallback(() => { layTienDoLop().then(setLop).catch((e: Error) => setLoi(e.message)); layDanhMuc().then((x) => setDm(x.nv)).catch(() => undefined) }, [])
  useEffect(tai, [tai])
  useEffect(() => { if (chon) layChiTietEm(chon).then((x) => { setCt(x); setNhom(x.hoc_sinh.nhom ?? '') }).catch((e: Error) => setLoi(e.message)); else setCt(null) }, [chon])
  if (!lop) return <><PageHead crumbs={['Lớp', 'Tiến độ nhiệm vụ']} title="Tiến độ nhiệm vụ" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>
  const luuNhom = async () => { if (!chon) return; await datNhom(chon, nhom.trim() || null); tai(); setCt(await layChiTietEm(chon)) }

  return (
    <>
      <PageHead crumbs={['Lớp', 'Tiến độ nhiệm vụ']} title="Tiến độ nhiệm vụ" sub="Mỗi hàng là một học sinh, mỗi cột là một nhiệm vụ" />
      <Card pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-[12.5px]">
            <thead><tr className="border-b border-line text-left text-ink-soft"><th className="px-3 py-2 font-semibold">Học sinh</th><th className="px-2 py-2 font-semibold">Nhóm</th><th className="px-2 py-2 font-semibold">Gợi ý</th>
              {lop.nv.map((n) => <th key={n.ma} title={n.ten} className="px-1 py-2 text-center font-semibold">{n.ma.replace('NV', '')}{n.can_gv_duyet && <span title="Cần cô duyệt"> *</span>}</th>)}</tr></thead>
            <tbody>
              {lop.hoc_sinh.map((h) => (
                <tr key={h.ma} onClick={() => setChon(h.ma)} className={`cursor-pointer border-b border-line/70 hover:bg-slate-50 ${chon === h.ma ? 'bg-brand-50/60' : ''}`}>
                  <td className="px-3 py-2 font-medium text-ink">{h.ho_ten}</td><td className="px-2 py-2 text-ink-soft">{h.nhom ?? '—'}</td>
                  <td className="px-2 py-2 text-ink-soft">{h.khao_sat ? ({ NHIEU: 'sớm', VUA: 'vừa', IT: 'muộn' } as const)[h.khao_sat.muc] : 'chưa KS'}</td>
                  {h.nv.map((x) => <td key={x.ma} className="px-1 py-1.5 text-center"><span title={`${x.ma}: ${TEN_TRANG_THAI_NV[x.trang_thai].nhan}${x.ho_tro === 'CO_HO_TRO' ? ' · có gợi ý' : ''}`} className={`inline-grid h-7 w-7 place-items-center rounded-md text-[11px] font-bold ${MAU[x.trang_thai]} ${x.ho_tro === 'CO_HO_TRO' ? 'ring-2 ring-[#7a5bd0]/60' : ''}`}>{KY[x.trang_thai]}</span></td>)}
                </tr>))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-2 text-[11.5px] text-ink-soft">✓ đã nộp · ✓✓ cô đã duyệt · ⏳ chờ duyệt · ! cần sửa · viền tím: có dùng gợi ý · * nhiệm vụ cần cô duyệt · "Gợi ý" là mức mở gợi ý ban đầu theo khảo sát.</p>

      {ct && (
        <div className="mt-5 space-y-4">
          <Card title={`${ct.hoc_sinh.ho_ten} (${ct.hoc_sinh.ma})`} action={<div className="flex items-center gap-2"><input aria-label="Nhóm" value={nhom} onChange={(e) => setNhom(e.target.value)} maxLength={20} placeholder="Nhóm" className="w-24 rounded-lg border border-line px-2 py-1 text-[13px]" /><Nut nho onClick={luuNhom}>Lưu nhóm</Nut></div>}
            sub={ct.tien_do.khao_sat ? `Khảo sát (trên 7): tự tin học ${ct.tien_do.khao_sat.diem.tu_hieu_qua}, muốn hiểu sâu ${ct.tien_do.khao_sat.diem.muc_tieu_noi_tai}, thấy chủ đề có giá trị ${ct.tien_do.khao_sat.diem.gia_tri} · ${TEN_MUC_HO_TRO[ct.tien_do.muc_ho_tro.muc].toLowerCase()}` : 'Chưa làm khảo sát'}>
            <div className="grid gap-4 md:grid-cols-[280px_1fr]">
              <Radar truc={ct.tong_quan.truc} size={260} />
              <div className="space-y-2 text-[13px]">
                <p>Đã nộp <b>{ct.tong_quan.tien_do.da_nop}/{ct.tong_quan.tien_do.tong}</b> · tự làm <b>{ct.tong_quan.ho_tro.tu_lam}</b> · có gợi ý <b>{ct.tong_quan.ho_tro.co_ho_tro}</b> ({ct.tong_quan.ho_tro.ti_le_ho_tro}%)</p>
                {ct.tong_quan.canh_bao.map((c, i) => <p key={i} className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-amber-900">{c.noi_dung}</p>)}
                <KhoiLuuY>Mức độ chấm theo chỉ báo làm ở mục "Chấm". Ở đây là bài nộp theo nhiệm vụ.</KhoiLuuY>
              </div>
            </div>
          </Card>
          {ct.bai.map(({ ma, bai_nop }) => { const n = dm.find((x) => x.ma === ma); return n && (
            <Card key={ma} title={`${ma} · ${n.ten}`} action={<><Chip tone={bai_nop.so_goi_y > 0 ? 'teal' : 'green'}>{bai_nop.so_goi_y > 0 ? `${bai_nop.so_goi_y} gợi ý` : 'Tự làm'}</Chip>{bai_nop.quyet_dinh && <Chip tone={bai_nop.quyet_dinh === 'DA_DUYET' ? 'green' : 'amber'}>{TEN_TRANG_THAI_NV[bai_nop.quyet_dinh].nhan}</Chip>}</>}>
              <BaiNopXem nv={n} du_lieu={bai_nop.du_lieu} anh={bai_nop.anh} />{bai_nop.nhan_xet && <p className="mt-2 text-[12.5px] text-ink-soft"><b>Nhận xét của cô:</b> {bai_nop.nhan_xet}</p>}</Card>) })}
        </div>)}
    </>
  )
}
