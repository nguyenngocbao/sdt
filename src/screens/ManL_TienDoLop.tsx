import { useCallback, useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, KhoiLuuY, Trong } from '../components/ui/Ui'
import { Radar } from '../components/nv/Radar'
import { BaiNopXem } from '../components/nv/BaiNopXem'
import { MoBai } from '../components/nv/MoBai'
import { layChiTietEm, layDanhMuc, layTienDoLop, TEN_MUC_HO_TRO, TEN_TRANG_THAI_NV, type NvDanhMuc, type TrangThaiNv } from '../data/nv'

const KY: Record<TrangThaiNv, string> = { CHUA_NOP: '·', DA_NOP: '✓', CHO_DUYET: '⏳', DA_DUYET: '✓✓', CAN_SUA: '!' }
const MAU: Record<TrangThaiNv, string> = { CHUA_NOP: 'bg-slate-100 text-slate-400', DA_NOP: 'bg-emerald-50 text-emerald-700', CHO_DUYET: 'bg-sky-100 text-sky-800', DA_DUYET: 'bg-emerald-100 text-emerald-800', CAN_SUA: 'bg-amber-100 text-amber-800' }

const tiLeAi = (nv: { ho_tro: string | null }[]) => { const n = nv.filter((x) => x.ho_tro); return n.length ? `${Math.round((n.filter((x) => x.ho_tro === 'CO_HO_TRO').length / n.length) * 100)}%` : '—' }

export function ManL_TienDoLop() {
  const [lop, setLop] = useState<Awaited<ReturnType<typeof layTienDoLop>> | null>(null)
  const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [chon, setChon] = useState<string | null>(null)
  const [ct, setCt] = useState<Awaited<ReturnType<typeof layChiTietEm>> | null>(null)
  const [loi, setLoi] = useState('')
  const tai = useCallback(() => { layTienDoLop().then(setLop).catch((e: Error) => setLoi(e.message)); layDanhMuc().then((x) => setDm(x.nv)).catch(() => undefined) }, [])
  useEffect(tai, [tai])
  useEffect(() => { if (chon) layChiTietEm(chon).then(setCt).catch((e: Error) => setLoi(e.message)); else setCt(null) }, [chon])
  if (!lop) return <><PageHead crumbs={['Lớp', 'Tiến độ nhiệm vụ']} title="Tiến độ nhiệm vụ" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>

  const tenHs = (ma: string) => lop.hoc_sinh.find((h) => h.ma === ma)?.ho_ten ?? ma

  return (
    <div className="sdt-progress-page">
      <PageHead crumbs={['Lớp', 'Tiến độ nhiệm vụ']} title="Tiến độ nhiệm vụ" sub="Mỗi hàng là một học sinh, mỗi cột là một nhiệm vụ" />
      <div className="mb-4"><MoBai sauKhiDoi={tai} /></div>
      <Card pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-[12.5px]">
            <thead><tr className="border-b border-line text-left text-ink-soft"><th className="px-3 py-2 font-semibold">Học sinh</th><th className="px-2 py-2 font-semibold" title="Tỉ lệ phần đã nộp có xem gợi ý hệ thống">Có gợi ý</th><th className="px-2 py-2 font-semibold">Mức gợi ý</th>
              {lop.nv.map((n) => <th key={n.ma} title={`${n.ten}${n.mo ? '' : ' (chưa mở cho lớp)'}`} className={`px-1 py-2 text-center font-semibold ${n.mo ? '' : 'text-ink-mute/60'}`}>{n.ma.replace('NV', '')}{n.can_gv_duyet && <span title="Cần cô duyệt"> *</span>}</th>)}</tr></thead>
            <tbody>
              {lop.hoc_sinh.map((h) => (
                <tr key={h.ma} onClick={() => setChon(h.ma)} className={`cursor-pointer border-b border-line/70 hover:bg-slate-50 ${chon === h.ma ? 'bg-brand-50/60' : ''}`}>
                  <td className="px-3 py-2 font-medium text-ink">{h.ho_ten}</td><td className="px-2 py-2 tabular-nums text-ink-soft">{tiLeAi(h.nv)}</td>
                  <td className="px-2 py-2 text-ink-soft">{h.khao_sat ? ({ NHIEU: 'sớm', VUA: 'vừa', IT: 'muộn' } as const)[h.khao_sat.muc] : 'chưa KS'}</td>
                  {h.nv.map((x) => <td key={x.ma} className="px-1 py-1.5 text-center"><span title={`${x.ma}: ${TEN_TRANG_THAI_NV[x.trang_thai].nhan}${x.ho_tro === 'CO_HO_TRO' ? ' · có gợi ý' : ''}`} className={`inline-grid h-7 w-7 place-items-center rounded-md text-[11px] font-bold ${MAU[x.trang_thai]} ${x.ho_tro === 'CO_HO_TRO' ? 'ring-2 ring-[#7a5bd0]/60' : ''}`}>{KY[x.trang_thai]}</span></td>)}
                </tr>))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-2 text-[11.5px] text-ink-soft">số mờ: bài chưa mở cho lớp · ✓ đã nộp · ✓✓ cô đã duyệt · ⏳ chờ duyệt · ! cần sửa · viền tím: có gợi ý hệ thống · * nhiệm vụ cần cô duyệt · "Mức gợi ý" là mức mở gợi ý ban đầu theo khảo sát.</p>

      {ct && (
        <div className="mt-5 space-y-4">
          <Card title={`${ct.hoc_sinh.ho_ten} (${ct.hoc_sinh.ma})`}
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
              <BaiNopXem nv={n} du_lieu={bai_nop.du_lieu} anh={bai_nop.anh} />{bai_nop.nhan_xet && <p className="mt-2 text-[12.5px] text-ink-soft"><b>Nhận xét của cô:</b> {bai_nop.nhan_xet}</p>}
              {ct.moc.some((m) => m.ma_nv === ma) && <details className="mt-3 rounded-lg bg-slate-50 px-3 py-2"><summary className="cursor-pointer text-[12.5px] font-semibold text-brand-700">Bản đầu em đã khoá (để so sánh)</summary>
                <div className="mt-2"><BaiNopXem nv={n} du_lieu={ct.moc.filter((m) => m.ma_nv === ma).reduce((a, m) => ({ ...a, ...m.du_lieu }), {})} anh={[]} /></div></details>}
              {ct.gop_y.filter((g) => g.ma_nv === ma).map((g, i) => <p key={i} className="mt-2 text-[12.5px] text-ink-soft"><b>{g.ma_hs_gui === ct.hoc_sinh.ma ? `Em góp ý cho ${tenHs(g.ma_hs_nhan)}` : `${tenHs(g.ma_hs_gui)} góp ý cho em`}:</b> {Object.values(g.noi_dung).join(' · ')}</p>)}
            </Card>) })}
        </div>)}
    </div>
  )
}
