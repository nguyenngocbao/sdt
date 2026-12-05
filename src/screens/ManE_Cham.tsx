import { useCallback, useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, KhoiLuuY, MaMan, Nut, Trong } from '../components/ui/Ui'
import { CHI_BAO, RUBRIC_LA_BAN_TAM, RUBRIC_PHIEN_BAN } from '../data/rubric'
import { layDanhMuc, layTienDoLop, type NvDanhMuc } from '../data/nv'
import { BaiNopXem } from '../components/nv/BaiNopXem'
import { LoTrinhGv } from '../components/hoso/LoTrinhGv'
import { ChipTrangThaiChiBao, NhanBoiCanh, TenMuc } from '../components/hoso/ChiBaoUi'
import { chamChiBao, layDuLieuCham, tenChiBao, type DuLieuCham, type OChiBao } from '../components/hoso/hoSo'
import { so, type Diem } from '../data/chot'

interface EmTrongLop { ma: string; ho_ten: string }
const gio = (s: string) => new Date(s).toLocaleString('vi-VN')

export function ManE_Cham() {
  const [ds, setDs] = useState<EmTrongLop[] | null>(null)
  const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [ma, setMa] = useState('')
  const [loi, setLoi] = useState('')
  useEffect(() => {
    layTienDoLop().then((r) => { setDs(r.hoc_sinh); setMa((m) => m || r.hoc_sinh[0]?.ma || '') }).catch((e: Error) => { setLoi(e.message); setDs([]) })
    layDanhMuc().then((r) => setDm(r.nv)).catch(() => undefined)
  }, [])
  return (
    <div className="sdt-grading-page">
      <PageHead crumbs={['Lớp học', 'Chấm']} title={<><MaMan ma="E" />Chấm chỉ báo</>} sub="Mức M1–M4 trên bài nộp của từng nhiệm vụ" />
      {loi && <p role="alert" className="mb-3 text-sm text-amber-800">{loi}</p>}
      {RUBRIC_LA_BAN_TAM && <div className="mb-4"><KhoiLuuY>Đang dùng bảng mô tả mức tạm ({RUBRIC_PHIEN_BAN}). Mỗi lần chấm ghi kèm tên bảng này, nên khi có bảng chính thức vẫn phân biệt được lần chấm cũ.</KhoiLuuY></div>}
      {ds === null ? <Trong>Đang tải…</Trong> : !ds.length ? <Trong>Lớp chưa có học sinh.</Trong> : (
        <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Học sinh" className="space-y-1">
            {ds.map((e) => (
              <button key={e.ma} type="button" onClick={() => setMa(e.ma)} aria-current={e.ma === ma}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ring-1 ${e.ma === ma ? 'bg-brand-50 font-semibold ring-brand-300' : 'bg-white ring-slate-200 hover:bg-slate-50'}`}>
                <span>{e.ho_ten}</span>
              </button>
            ))}
          </nav>
          {ma && <ChamMotEm key={ma} ma={ma} dm={dm} />}
        </div>
      )}
    </div>
  )
}

function ChamMotEm({ ma, dm }: { ma: string; dm: NvDanhMuc[] }) {
  const [d, setD] = useState<DuLieuCham | null>(null)
  const [loi, setLoi] = useState('')
  const [dangMo, setDangMo] = useState<string | null>(null)
  const tai = useCallback(() => { layDuLieuCham(ma).then((x) => { setD(x); setLoi('') }).catch((e: Error) => setLoi(e.message)) }, [ma])
  useEffect(tai, [tai])
  if (loi) return <p role="alert" className="text-sm text-amber-800">{loi}</p>
  if (!d) return <Trong>Đang tải…</Trong>
  return (
    <div className="space-y-4">
      {d.diem && <DiemTheoChang diem={d.diem} />}
      <LoTrinhGv ma={ma} />
      {Object.keys(d.hop_phan).map((hp) => (
        <Card key={hp} title={`${hp}. ${d.hop_phan[hp]}`}>
          <ul className="divide-y divide-slate-100">
            {d.chi_bao.filter((o) => o.hop_phan === hp).map((o) => (
              <li key={o.chi_bao} className="py-3">
                <button type="button" onClick={() => setDangMo(dangMo === o.chi_bao ? null : o.chi_bao)} aria-expanded={dangMo === o.chi_bao}
                  className="flex w-full flex-wrap items-center justify-between gap-2 text-left">
                  <span className="text-sm"><b>{o.chi_bao}</b> · {tenChiBao(o.chi_bao)} <span className="text-ink-mute">({o.ma_nv})</span></span>
                  <span className="flex items-center gap-2"><TenMuc muc={o.muc ?? o.muc_ban_cu} /><ChipTrangThaiChiBao t={o.trang_thai} /></span>
                </button>
                {dangMo === o.chi_bao && <KhungCham o={o} d={d} dm={dm} sauKhiLuu={() => { tai(); setDangMo(null) }} />}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  )
}

function KhungCham({ o, d, dm, sauKhiLuu }: { o: OChiBao; d: DuLieuCham; dm: NvDanhMuc[]; sauKhiLuu: () => void }) {
  const cb = CHI_BAO[o.chi_bao]
  const [muc, setMuc] = useState<number>(o.muc ?? o.muc_ban_cu ?? 0)
  const [liDo, setLiDo] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [loi, setLoi] = useState('')
  const baiCuaNv = d.bai.filter((b) => b.ma_nv === o.ma_nv)
  const bai = baiCuaNv.at(-1)
  const nv = dm.find((n) => n.ma === o.ma_nv)
  const luu = async () => {
    if (!o.bai_id || !muc || !liDo.trim()) return
    setDangLuu(true); setLoi('')
    try { await chamChiBao(o.bai_id, o.chi_bao, muc, liDo.trim()); sauKhiLuu() } catch (e) { setLoi((e as Error).message); setDangLuu(false) }
  }
  return (
    <div className="mt-3 space-y-4 rounded-xl bg-slate-50 p-4">
      {o.trang_thai === 'CHUA_CO_CO_HOI' || !bai ? (
        <Trong>{o.trang_thai === 'CHUA_CO_CO_HOI' ? 'Em chưa tới nhiệm vụ có minh chứng cho chỉ báo này.' : `Em chưa nộp ${o.ma_nv}, chưa có gì để chấm.`}</Trong>
      ) : <>
        <div>
          <h4 className="mb-1 text-[13px] font-bold">Bài của em ({o.ma_nv}{nv ? ` · ${nv.ten}` : ''})</h4>
          <p className="mb-2 text-[12px] text-ink-soft">
            {baiCuaNv.length > 1 ? `Em đã nộp ${baiCuaNv.length} lần; chấm trên bản mới nhất. ` : ''}Nộp lúc {gio(bai.thoi_diem)} ·{' '}
            {bai.so_goi_y > 0 ? <>có mở <b>{bai.so_goi_y}</b> gợi ý trong lượt này</> : 'không mở gợi ý trong lượt này'}
          </p>
          {nv ? <BaiNopXem nv={nv} du_lieu={bai.du_lieu} anh={bai.anh} /> : <Trong>Đang tải nội dung…</Trong>}
          {bai.quyet_dinh === 'CAN_SUA' && <p className="mt-2 text-[12.5px] text-amber-800">Thầy cô đã yêu cầu sửa bài này: {bai.nhan_xet}</p>}
        </div>
        <div>
          <h4 className="mb-2 text-[13px] font-bold">Chọn mức</h4>
          <div role="radiogroup" aria-label="Mức" className="grid gap-2 md:grid-cols-2">
            {([1, 2, 3, 4] as const).map((m) => (
              <label key={m} className={`cursor-pointer rounded-lg p-3 text-[13px] ring-1 ${muc === m ? 'bg-brand-50 ring-brand-400' : 'bg-white ring-slate-200'}`}>
                <input type="radio" name={`muc-${o.chi_bao}`} className="mr-2" checked={muc === m} onChange={() => setMuc(m)} />
                <b>Mức {m}.</b> {cb?.mo_ta_muc[m]}
              </label>
            ))}
          </div>
          <label className="mt-3 block text-[13px] font-semibold" htmlFor={`li-do-${o.chi_bao}`}>Căn cứ trong bài của em</label>
          <textarea id={`li-do-${o.chi_bao}`} value={liDo} onChange={(e) => setLiDo(e.target.value)} rows={3} maxLength={1000}
            placeholder="Em viết gì hoặc làm gì khiến thầy cô chọn mức này?" className="mt-1 w-full rounded-lg p-2 text-sm ring-1 ring-slate-300" />
          {loi && <p role="alert" className="mt-1 text-sm text-rose-700">{loi}</p>}
          <div className="mt-2 flex items-center gap-3">
            <Nut bien="chinh" onClick={luu} disabled={dangLuu || !muc || !liDo.trim()}>{dangLuu ? 'Đang lưu…' : 'Lưu mức'}</Nut>
            <span className="text-[12px] text-ink-soft">Bối cảnh (tự làm hay có mở gợi ý) do hệ thống tự ghi từ lượt làm này.</span>
          </div>
        </div>
      </>}
      {o.lich_su.length > 0 && (
        <div>
          <h4 className="mb-1 text-[13px] font-bold">Các lần chấm trước</h4>
          <ul className="space-y-1 text-[12.5px]">
            {[...o.lich_su].reverse().map((h) => (
              <li key={h.id}><TenMuc muc={h.muc} /> · {gio(h.thoi_diem)} · <NhanBoiCanh b={h.boi_canh} /> <Chip tone="slate">{h.rubric_ban}</Chip>{h.li_do ? <> — {h.li_do}</> : null}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function DiemTheoChang({ diem }: { diem: Diem }) {
  return (
    <Card title="Điểm theo chặng" sub="Tính từ mức đã chấm: mỗi chặng 3 chỉ báo, tối đa 2,5 điểm; điểm chủ đề = trung bình mức 12 chỉ báo × 2,5. Mở gợi ý không bị trừ điểm.">
      <table className="w-full text-[12.5px]">
        <thead><tr className="border-b border-line text-left text-ink-soft"><th className="py-1 pr-2 font-semibold">Chặng</th><th className="pr-2 font-semibold">Chỉ báo</th><th className="pr-2 font-semibold">Điểm</th><th className="font-semibold">Luỹ kế</th></tr></thead>
        <tbody>{diem.chang.map((c) => (
          <tr key={c.so} className="border-b border-line/60">
            <td className="py-1.5 pr-2">{c.so}. {c.ten}</td>
            <td className="pr-2">{c.chi_bao.map((x) => `${x.chi_bao} ${x.muc === null ? '—' : `M${x.muc}`}`).join(' · ')}</td>
            <td className="pr-2 tabular-nums"><b>{so(c.diem)}</b>/{so(c.toi_da, 1)}{!c.du && <span className="text-ink-mute"> (chấm {c.so_da_cham}/3)</span>}</td>
            <td className="tabular-nums">{so(c.luy_ke)}</td>
          </tr>))}</tbody>
      </table>
      <p className="mt-2 text-[13px]">Điểm chủ đề: {diem.diem_chu_de === null ? <span className="text-ink-soft">chưa đủ 12 chỉ báo ({diem.so_da_cham}/12 đã chấm, tạm tính {so(diem.luy_ke)})</span> : <b>{so(diem.diem_chu_de)}/10</b>}</p>
    </Card>
  )
}
