import { useCallback, useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, KhoiLuuY, MaMan, Nut, Tabs, Trong } from '../components/ui/Ui'
import { request } from '../lib/auth'
import { CHI_BAO, RUBRIC_LA_BAN_TAM, RUBRIC_PHIEN_BAN } from '../data/rubric'
import { MAU, type LoaiTheoMau } from '../data/mauPhieu'
import { XemTheoMau } from '../components/phieu/FormTheoMau'
import { NhanNguon, nguonCuaGoiY } from '../components/goiy/NhanNguon'
import { TEN_LUA_CHON } from '../components/goiy/api'
import { BaoCaoTuLam } from '../components/hoso/BaoCaoTuLam'
import { LoTrinhGv } from '../components/hoso/LoTrinhGv'
import { ChipTrangThaiChiBao, NhanBoiCanh, TenMuc } from '../components/hoso/ChiBaoUi'
import { chamChiBao, layBaoCaoLop, layDuLieuCham, tenChiBao, type BaoCaoLop, type DuLieuCham, type OChiBao, type PhieuCham } from '../components/hoso/hoSo'

interface EmTrongLop { ma: string; ho_ten: string }
const gio = (s: string) => new Date(s).toLocaleString('vi-VN')

export function ManE_Cham() {
  const [ds, setDs] = useState<EmTrongLop[] | null>(null)
  const [ma, setMa] = useState('')
  const [loi, setLoi] = useState('')
  const [tab, setTab] = useState<'cham' | 'lop'>('cham')
  useEffect(() => {
    request('/api/gv/lop').then((r: { hoc_sinh: EmTrongLop[] }) => { setDs(r.hoc_sinh); setMa((m) => m || r.hoc_sinh[0]?.ma || '') })
      .catch((e: Error) => { setLoi(e.message); setDs([]) })
  }, [])
  return (
    <>
      <PageHead crumbs={['Lớp học', 'Chấm']} title={<><MaMan ma="E" />Chấm</>} sub="Thiết kế cầu giấy chịu lực" />
      {loi && <p role="alert" className="mb-3 text-sm text-amber-800">{loi}</p>}
      {RUBRIC_LA_BAN_TAM && (
        <div className="mb-4"><KhoiLuuY>Đang dùng bảng mô tả mức tạm ({RUBRIC_PHIEN_BAN}). Mỗi lần chấm ghi kèm tên bảng này, nên khi có bảng chính thức vẫn phân biệt được lần chấm cũ và mới.</KhoiLuuY></div>
      )}
      <div className="mb-4"><Tabs value={tab} onChange={setTab} tabs={[{ id: 'cham', nhan: 'Chấm theo từng em' }, { id: 'lop', nhan: 'Tự làm và có hỗ trợ của lớp' }]} /></div>
      {tab === 'lop' ? <TongHopLop /> : ds === null ? <Trong>Đang tải…</Trong> : !ds.length ? <Trong>Lớp chưa có học sinh.</Trong> : (
        <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Học sinh" className="space-y-1">
            {ds.map((e) => (
              <button key={e.ma} type="button" onClick={() => setMa(e.ma)} aria-current={e.ma === ma}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ring-1 ${e.ma === ma ? 'bg-brand-50 font-semibold ring-brand-300' : 'bg-white ring-slate-200 hover:bg-slate-50'}`}>
                <span>{e.ho_ten}</span>
              </button>
            ))}
          </nav>
          {ma && <ChamMotEm key={ma} ma={ma} />}
        </div>
      )}
    </>
  )
}

function TongHopLop() {
  const [d, setD] = useState<BaoCaoLop | null>(null)
  const [loi, setLoi] = useState('')
  useEffect(() => { layBaoCaoLop().then(setD).catch((e: Error) => setLoi(e.message)) }, [])
  if (loi) return <p role="alert" className="text-sm text-amber-800">{loi}</p>
  if (!d) return <Trong>Đang tải…</Trong>
  const t = d.tong_lop
  return (
    <div className="space-y-4">
      <Card title="Cả lớp"><p className="text-sm">{t.so_em} em · {t.phieu_da_nop} phiếu đã nộp: <b>{t.tu_lam} tự làm</b>, <b>{t.co_ho_tro} có hỗ trợ</b>.</p>
        <p className="mt-1 text-[12px] text-ink-soft">Đếm theo phiếu mỗi em nộp (bản mới nhất của từng loại). Đây không phải tỉ lệ công việc do AI làm.</p></Card>
      {d.hoc_sinh.map((e) => <Card key={e.ma} title={e.ho_ten}><BaoCaoTuLam b={e} /></Card>)}
    </div>
  )
}

function ChamMotEm({ ma }: { ma: string }) {
  const [d, setD] = useState<DuLieuCham | null>(null)
  const [loi, setLoi] = useState('')
  const [dangMo, setDangMo] = useState<string | null>(null)
  const tai = useCallback(() => { layDuLieuCham(ma).then((x) => { setD(x); setLoi('') }).catch((e: Error) => setLoi(e.message)) }, [ma])
  useEffect(tai, [tai])
  if (loi) return <p role="alert" className="text-sm text-amber-800">{loi}</p>
  if (!d) return <Trong>Đang tải…</Trong>
  const hopPhan = Object.keys(d.hop_phan)
  return (
    <div className="space-y-4">
      {d.bao_cao && <Card title="Tự làm và có hỗ trợ"><BaoCaoTuLam b={d.bao_cao} /></Card>}
      <LoTrinhGv ma={ma} />
      {hopPhan.map((hp) => (
        <Card key={hp} title={`${hp}. ${d.hop_phan[hp]}`}>
          <ul className="divide-y divide-slate-100">
            {d.chi_bao.filter((o) => o.hop_phan === hp).map((o) => (
              <li key={o.chi_bao} className="py-3">
                <button type="button" onClick={() => setDangMo(dangMo === o.chi_bao ? null : o.chi_bao)} aria-expanded={dangMo === o.chi_bao}
                  className="flex w-full flex-wrap items-center justify-between gap-2 text-left">
                  <span className="text-sm"><b>{o.chi_bao}</b> · {tenChiBao(o.chi_bao)}</span>
                  <span className="flex items-center gap-2"><TenMuc muc={o.muc ?? o.muc_ban_cu} /><ChipTrangThaiChiBao t={o.trang_thai} /></span>
                </button>
                {dangMo === o.chi_bao && <KhungCham o={o} d={d} sauKhiLuu={() => { tai(); setDangMo(null) }} />}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  )
}

function KhungCham({ o, d, sauKhiLuu }: { o: OChiBao; d: DuLieuCham; sauKhiLuu: () => void }) {
  const cb = CHI_BAO[o.chi_bao]
  const [muc, setMuc] = useState<number>(o.muc ?? o.muc_ban_cu ?? 0)
  const [liDo, setLiDo] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [loi, setLoi] = useState('')
  const phieuCuaLoai = d.phieu.filter((p) => p.loai === o.loai_phieu)
  const goiY = d.goi_y.filter((g) => g.loai_phieu === o.loai_phieu)
  const luu = async () => {
    if (!o.phieu_id || !muc || !liDo.trim()) return
    setDangLuu(true); setLoi('')
    try { await chamChiBao(o.phieu_id, o.chi_bao, muc, liDo.trim()); sauKhiLuu() } catch (e) { setLoi((e as Error).message); setDangLuu(false) }
  }
  return (
    <div className="mt-3 space-y-4 rounded-xl bg-slate-50 p-4">
      {o.trang_thai === 'CHUA_CO_CO_HOI' || !o.phieu_id ? (
        <Trong>{o.trang_thai === 'CHUA_CO_CO_HOI' ? 'Em chưa tới hoạt động có minh chứng cho chỉ báo này.' : `Em chưa nộp phiếu ${o.loai_phieu}, chưa có gì để chấm.`}</Trong>
      ) : <>
        <div>
          <h4 className="mb-1 text-[13px] font-bold">Bài của em ({o.loai_phieu})</h4>
          {phieuCuaLoai.length > 1 && <p className="mb-2 text-[12px] text-ink-soft">Em đã nộp {phieuCuaLoai.length} lần; chấm trên bản mới nhất ({gio(phieuCuaLoai[phieuCuaLoai.length - 1].thoi_diem)}).</p>}
          <NoiDung p={phieuCuaLoai[phieuCuaLoai.length - 1]} />
        </div>
        {goiY.length > 0 && (
          <div>
            <h4 className="mb-1 text-[13px] font-bold">Gợi ý em đã nhận cho phiếu {o.loai_phieu} và em quyết định thế nào</h4>
            <ul className="space-y-2">
              {goiY.map((g) => (
                <li key={g.id} className="rounded-lg bg-white p-3 text-[13px] ring-1 ring-slate-200">
                  <div className="mb-1 flex items-center gap-2"><NhanNguon nguon={nguonCuaGoiY(g)} nho /><span className="text-ink-soft">{gio(g.thoi_diem)}</span></div>
                  <p>{g.noi_dung}</p>
                  <p className="mt-1 text-ink-soft">{g.quyet_dinh ? <>Em chọn <b>{TEN_LUA_CHON[g.quyet_dinh.lua_chon]}</b>{g.quyet_dinh.ly_do ? <>: “{g.quyet_dinh.ly_do}”</> : null}</> : 'Em chưa quyết định.'}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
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
            <span className="text-[12px] text-ink-soft">Bối cảnh (tự làm hay có hỗ trợ) do hệ thống tự ghi, thầy cô không cần chọn.</span>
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

function NoiDung({ p }: { p: PhieuCham }) {
  if (p.loai in MAU) return <XemTheoMau mau={MAU[p.loai as LoaiTheoMau]} p={p} />
  const n = p.noi_dung as Record<string, unknown>
  const lan = (n.tom_tat_lan_thu as { lan: number; tai_g: number | null; giu_giay: number | null; vi_tri: string | null; bien_dang: string | null; dang_hong: string | null }[]) ?? []
  const chu = (v: unknown) => (Array.isArray(v) ? v.join('; ') : v == null ? '' : String(v))
  const dong = Object.entries(n).filter(([k, v]) => k !== 'tom_tat_lan_thu' && chu(v))
  return (
    <div className="space-y-2 text-[13px]">
      {lan.length > 0 && (
        <table className="w-full text-left"><thead><tr className="text-ink-soft"><th>Lần</th><th>Tải (g)</th><th>Giữ (giây)</th><th>Vị trí</th><th>Biến dạng</th><th>Hỏng</th></tr></thead>
          <tbody>{lan.map((l) => <tr key={l.lan}><td>{l.lan}</td><td>{l.tai_g ?? '—'}</td><td>{l.giu_giay ?? '—'}</td><td>{l.vi_tri ?? '—'}</td><td>{l.bien_dang ?? '—'}</td><td>{l.dang_hong ?? '—'}</td></tr>)}</tbody></table>
      )}
      <dl className="space-y-1">{dong.map(([k, v]) => <div key={k}><dt className="inline font-semibold">{k.replace(/_/g, ' ')}: </dt><dd className="inline">{chu(v)}</dd></div>)}</dl>
    </div>
  )
}
