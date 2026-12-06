import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowLeft, Check, ChevronDown, ChevronRight, Flag, Lock, Megaphone } from 'lucide-react'
import { Trong } from '../components/ui/Ui'
import { CongBoNv03 } from '../components/nv/CongBoNv03'
import { KetQuaPhan } from '../components/gv/KetQuaPhan'
import { KhungXuLy } from '../components/gv/KhungXuLy'
import { ganThamSo, thamSo, useApp } from '../lib/store'
import {
  baoViecDoi, ghiMoBai, layBaiCuaLop, layDanhMuc, layMoBai, layViecCanLam, SU_KIEN_VIEC_DOI, tenBai, TEN_KET_QUA, TEN_PHAN,
  type BaiCuaLop, type DuLieuMoBai, type EmTheoBai, type MaChot, type NvDanhMuc, type ViecCanLam,
} from '../data/nv'

type Chon = { kieu: 'bai'; ma: string } | { kieu: 'chot'; chot: MaChot }
type Loc = 'tat-ca' | 'can-co' | 'da-nop' | 'dang-lam' | 'chua-lam'
const CAC_CHOT: MaChot[] = ['NHANH', 'C1', 'C2', 'C3', 'CUOI']
const TEN_PHAN_NGAN: Record<number, string> = { 1: 'Hiểu vấn đề', 2: 'Chọn phương án', 3: 'Làm, thử tải', 4: 'Cải tiến' }
const ngay = (s: string) => new Date(s).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })

/**
 * G20 — Màn 3, 4, 5 của bản thiết kế. "Bài học" của một lớp: nơi duy nhất để mở bài, duyệt, chấm và xem kết quả từng phần.
 * Trái: cột bài theo phần (272px; khi đang chấm thành hàng chờ 300px). Phải: bài đang chọn, khung xử lý hoặc kết quả phần.
 * URL: ?bai=NV05 (&em=HS…&loc=can-co) hoặc ?chot=C1.
 */
export function ManP_BaiHoc() {
  const [mb, setMb] = useState<DuLieuMoBai | null>(null)
  const [viec, setViec] = useState<ViecCanLam | null>(null)
  const [dm, setDm] = useState<NvDanhMuc[]>([])
  const [chon, setChon] = useState<Chon | null>(() => {
    const q = thamSo(); const c = q.get('chot') as MaChot; const b = q.get('bai')
    return CAC_CHOT.includes(c) ? { kieu: 'chot', chot: c } : b ? { kieu: 'bai', ma: b } : null
  })
  const [loi, setLoi] = useState('')
  const tai = useCallback(() => {
    layMoBai().then(setMb).catch((e: Error) => setLoi(e.message))
    layViecCanLam().then(setViec).catch(() => undefined)
  }, [])
  useEffect(() => { tai(); layDanhMuc().then((x) => setDm(x.nv)).catch(() => undefined) }, [tai])
  useEffect(() => { window.addEventListener(SU_KIEN_VIEC_DOI, tai); return () => window.removeEventListener(SU_KIEN_VIEC_DOI, tai) }, [tai])

  const chonThat: Chon | null = chon ?? (mb ? { kieu: 'bai', ma: (mb.bai.filter((b) => b.mo).at(-1) ?? mb.bai[0]).ma } : null)
  const doiChon = (c: Chon) => {
    setChon(c)
    ganThamSo(c.kieu === 'bai' ? { bai: c.ma, chot: null, em: null, loc: null } : { chot: c.chot, bai: null, em: null, loc: null }, true)
    window.scrollTo({ top: 0 })
  }
  const viecTheoBai = useMemo(() => {
    const m = new Map<string, number>()
    for (const b of viec?.cho_duyet ?? []) m.set(b.ma_nv, (m.get(b.ma_nv) ?? 0) + 1)
    for (const c of viec?.cho_cham ?? []) m.set(c.ma_nv, (m.get(c.ma_nv) ?? 0) + 1)
    return m
  }, [viec])

  if (!mb || !chonThat) return loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>

  const cotBai = <CotBai mb={mb} chonThat={chonThat} doiChon={doiChon} viecTheoBai={viecTheoBai} />
  const oChon = <OChonHep mb={mb} chonThat={chonThat} doiChon={doiChon} viecTheoBai={viecTheoBai} />

  if (chonThat.kieu === 'chot') return (
    <div className="grid gap-4 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-[22px]">
      <div className="hidden lg:block">{cotBai}</div><div className="lg:hidden">{oChon}</div>
      <KetQuaPhan key={chonThat.chot} chot={chonThat.chot} chamBai={(ma) => doiChon({ kieu: 'bai', ma })} />
    </div>)
  return <ChiTietBai key={chonThat.ma} ma={chonThat.ma} mb={mb} dm={dm} cotBai={cotBai} oChon={oChon} sauKhiDoi={tai} sangBai={(ma) => doiChon({ kieu: 'bai', ma })} viecTheoBai={viecTheoBai} />
}

/* ── Cột bài theo phần (Màn 3, ghi chú 1) ───────────────────────────────────── */
function CotBai({ mb, chonThat, doiChon, viecTheoBai }: { mb: DuLieuMoBai; chonThat: Chon; doiChon: (c: Chon) => void; viecTheoBai: Map<string, number> }) {
  const dongChot = (c: MaChot) => {
    const x = mb.chot.find((y) => y.chot === c)
    const nong = mb.ap_dung_chot && (x?.so_toi_luc ?? 0) > 0
    const dang = chonThat.kieu === 'chot' && chonThat.chot === c
    return (
      <button key={c} type="button" onClick={() => doiChon({ kieu: 'chot', chot: c })} aria-current={dang ? 'true' : undefined} className={`is-kq ${nong && !dang ? 'is-hot' : ''}`}>
        <span className="ic"><Flag size={14} /></span><span className="ten">{TEN_KET_QUA[c]}</span>{nong && <span className="gv-badge">{x!.so_toi_luc}</span>}
      </button>)
  }
  return (
    <nav aria-label="Các bài theo phần" className="gv-card gv-list lg:sticky lg:top-[88px]">
      {mb.chang.map((c) => (
        <div key={c.so}>
          <p className="gv-list-ph">Phần {c.so} · {TEN_PHAN_NGAN[c.so]}</p>
          {c.nv.map((ma) => {
            const b = mb.bai.find((x) => x.ma === ma)!
            const xong = b.mo && mb.si_so > 0 && b.so_da_nop >= mb.si_so
            const n = viecTheoBai.get(ma) ?? 0
            return (
              <div key={ma}>
                <button type="button" title={b.ten} onClick={() => doiChon({ kieu: 'bai', ma })} aria-current={chonThat.kieu === 'bai' && chonThat.ma === ma ? 'true' : undefined} className={b.mo ? '' : 'is-off'}>
                  <span className="ic">{!b.mo ? <Lock size={14} /> : xong ? <Check size={15} className="text-[#2e9948]" /> : <span className="h-2 w-2 rounded-full bg-[#2f7fc9]" />}</span>
                  <span className="so">{ma.replace('NV', '')}</span><span className="ten">{b.ten}</span>{n > 0 && <span className="gv-badge">{n}</span>}
                </button>
                {ma === 'NV02' && mb.ap_dung_chot && dongChot('NHANH')}
              </div>)
          })}
          {dongChot(c.chot)}
        </div>))}
    </nav>)
}

/* ── Màn hẹp: cột bài thành ô chọn "Đang xem" (Màn 8) ───────────────────────── */
function OChonHep({ mb, chonThat, doiChon, viecTheoBai }: { mb: DuLieuMoBai; chonThat: Chon; doiChon: (c: Chon) => void; viecTheoBai: Map<string, number> }) {
  return (
    <label className="grid gap-1.5">
      <span className="gv-label">Đang xem</span>
      <select id="chon-bai-hep" className="gv-input font-bold" value={chonThat.kieu === 'bai' ? `bai:${chonThat.ma}` : `chot:${chonThat.chot}`}
        onChange={(e) => { const [k, v] = e.target.value.split(':'); doiChon(k === 'bai' ? { kieu: 'bai', ma: v } : { kieu: 'chot', chot: v as MaChot }) }}>
        {mb.chang.map((c) => (
          <optgroup key={c.so} label={`Phần ${c.so} · ${TEN_PHAN[c.so]}`}>
            {c.nv.flatMap((ma) => {
              const b = mb.bai.find((x) => x.ma === ma)!, n = viecTheoBai.get(ma) ?? 0
              const o = [<option key={ma} value={`bai:${ma}`}>{tenBai(ma)} · {b.ten}{b.mo ? '' : ' (chưa mở)'}{n ? ` · ${n} việc` : ''}</option>]
              if (ma === 'NV02' && mb.ap_dung_chot) o.push(<option key="NHANH" value="chot:NHANH">{TEN_KET_QUA.NHANH}</option>)
              return o
            })}
            <option value={`chot:${c.chot}`}>{TEN_KET_QUA[c.chot]}</option>
          </optgroup>))}
      </select>
    </label>)
}

/* ── Một bài: khung bài, bộ lọc, danh sách em (Màn 3); khung xử lý (Màn 4) ──── */
function ChiTietBai({ ma, mb, dm, cotBai, oChon, sauKhiDoi, sangBai, viecTheoBai }: {
  ma: string; mb: DuLieuMoBai; dm: NvDanhMuc[]; cotBai: ReactNode; oChon: ReactNode; sauKhiDoi: () => void; sangBai: (ma: string) => void; viecTheoBai: Map<string, number>
}) {
  const { s, d } = useApp()
  const [x, setX] = useState<BaiCuaLop | null>(null)
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  const [loc, setLoc] = useState<Loc>(() => (thamSo().get('loc') as Loc) || 'tat-ca')
  const [em, setEm] = useState<string | null>(() => thamSo().get('em'))
  const [moCongBo, setMoCongBo] = useState(false)
  const [xemDe, setXemDe] = useState(false)
  const tai = useCallback(() => { layBaiCuaLop(ma).then(setX).catch((e: Error) => setLoi(e.message)) }, [ma])
  useEffect(tai, [tai])
  const nv = dm.find((n) => n.ma === ma)
  const b = mb.bai.find((y) => y.ma === ma)!
  const tiep = mb.bai.find((y) => y.ma === mb.tiep)
  const laBaiCuoiDaMo = b.mo && mb.bai.filter((y) => y.mo).at(-1)?.ma === ma

  const chonEm = (m: string | null) => { setEm(m); ganThamSo({ em: m }); window.scrollTo({ top: 0 }) }
  const doiLoc = (l: Loc) => { setLoc(l); ganThamSo({ loc: l === 'tat-ca' ? null : l }) }
  const doiMo = async (maNv: string, mo: boolean) => {
    setDang(true); setLoi('')
    try { await ghiMoBai(maNv, mo); d({ kieu: 'TOAST', noi_dung: mo ? `Đã mở ${tenBai(maNv)} cho lớp.` : `Đã đóng ${tenBai(maNv)}. Em đã bắt đầu vẫn làm tiếp được.` }); sauKhiDoi(); tai(); baoViecDoi(); if (mo && maNv !== ma) sangBai(maNv) }
    catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }

  const ds = x?.hoc_sinh ?? []
  const laNop = (h: EmTheoBai) => h.trang_thai !== 'CHUA_NOP'
  const dem: Record<Loc, number> = { 'tat-ca': ds.length, 'can-co': ds.filter((h) => h.can_co).length, 'da-nop': ds.filter(laNop).length, 'dang-lam': ds.filter((h) => !laNop(h) && h.dang_lam).length, 'chua-lam': ds.filter((h) => !laNop(h) && !h.dang_lam).length }
  const hop = (h: EmTheoBai) => loc === 'tat-ca' || (loc === 'can-co' && !!h.can_co) || (loc === 'da-nop' && laNop(h)) || (loc === 'dang-lam' && !laNop(h) && h.dang_lam) || (loc === 'chua-lam' && !laNop(h) && !h.dang_lam)
  const hangCho = ds.filter((h) => h.can_co)
  const emDangXem = ds.find((h) => h.ma === em)
  const hangChoHien = emDangXem && !emDangXem.can_co ? [emDangXem, ...hangCho] : hangCho
  const conLai = hangCho.filter((h) => h.ma !== em).length
  const soChuaThay = b.mo ? ds.filter((h) => !h.hien).length : 0
  const baiKhacCoViec = [...viecTheoBai.entries()].find(([m, n]) => m !== ma && n > 0)?.[0]
  const sauKhiLuu = (sangTiep: boolean) => { tai(); if (sangTiep) chonEm(hangCho.find((h) => h.ma !== em)?.ma ?? null) }

  /* Màn 4: đang xử lý một em → trái là hàng chờ, phải là khung xử lý. */
  if (em && nv) return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-[22px]">
      <div className="hidden gap-3 lg:grid">
        <button type="button" onClick={() => chonEm(null)} className="gv-card px-4 py-3.5 text-left hover:bg-[#f8fbf5]">
          <span className="gv-t2 flex items-center gap-1"><ArrowLeft size={15} />{tenBai(ma)} · {b.ten}</span>
          <span className="mt-0.5 block text-[14px] font-semibold">Cần cô {nv.can_gv_duyet ? 'duyệt, chấm' : 'chấm'} · {hangCho.length} em</span>
        </button>
        <ul className="gv-card overflow-hidden">
          {hangChoHien.length === 0 && <li className="gv-row gv-t2">Không còn em nào cần cô ở bài này.</li>}
          {hangChoHien.map((h) => (
            <li key={h.ma}><button type="button" onClick={() => chonEm(h.ma)} className="gv-row w-full text-left" style={h.ma === em ? { background: '#edf6e7' } : undefined}>
              <span className="min-w-0 flex-1 truncate" style={{ fontWeight: h.ma === em ? 700 : 600, color: h.ma === em ? '#0f4e2d' : undefined }}>{h.ho_ten}</span>
              {h.can_co && <span className="gv-pill vang">{h.can_co === 'DUYET' ? 'duyệt' : 'chấm'}</span>}
            </button></li>))}
        </ul>
      </div>
      <div className="grid gap-3">
        <button type="button" onClick={() => chonEm(null)} className="gv-back lg:hidden"><ArrowLeft size={16} />Danh sách</button>
        <KhungXuLy key={`${em}-${ma}`} maHs={em} nv={nv} conLai={conLai} dong={() => chonEm(null)} sauKhiLuu={sauKhiLuu} />
      </div>
    </div>)

  /* Màn 3: cột bài + khung bài, bộ lọc, danh sách em. */
  return (
    <div className="grid gap-4 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-[22px]">
      <div className="hidden lg:block">{cotBai}</div><div className="lg:hidden">{oChon}</div>
      <div className="grid min-w-0 gap-4">
        <div className="gv-card grid gap-3 px-[22px] py-5">
          <div className="flex flex-wrap items-start gap-4">
            <div className="min-w-[14rem] flex-1">
              <p className="gv-t2">{tenBai(ma)}{s.che_do_nghien_cuu ? ` (${ma})` : ''} · Phần {b.chang} · {b.mo ? `đang mở${b.thoi_diem ? ` từ ${ngay(b.thoi_diem)}` : ''}` : 'chưa mở cho lớp'}</p>
              <h2 className="gv-title">{b.ten}</h2>
              <p className="gv-t2">{b.noi_lam} · {b.phut} phút{b.can_gv_duyet ? ' · cô duyệt rồi em mới làm bài sau' : ''}{x?.bai.chi_bao.length ? ` · cô chấm ${x.bai.chi_bao.length} mục` : ''}</p>
            </div>
            <div className="grid justify-items-start gap-2 sm:justify-items-end">
              {!b.mo ? <button type="button" className="gv-btn is-main" disabled={dang} onClick={() => void doiMo(ma, true)}>Mở bài cho lớp</button>
                : laBaiCuoiDaMo && tiep ? <button type="button" className="gv-btn is-main" disabled={dang} onClick={() => void doiMo(tiep.ma, true)}>Mở {tenBai(tiep.ma)} ›</button> : null}
              <span className="flex gap-3.5">
                <button type="button" className="gv-link" onClick={() => setXemDe((v) => !v)}>{xemDe ? 'Ẩn đề bài' : 'Xem đề bài'}</button>
                {b.mo && <button type="button" className="gv-link is-soft" disabled={dang} onClick={() => void doiMo(ma, false)}>Đóng bài</button>}
              </span>
            </div>
          </div>
          {b.mo && <div className="flex items-center gap-3"><div className="gv-bar flex-1"><i style={{ width: `${mb.si_so ? Math.round((b.so_da_nop / mb.si_so) * 100) : 0}%` }} /></div><span className="text-[14px] font-semibold tabular-nums">{b.so_da_nop}/{mb.si_so} đã nộp</span></div>}
          {!b.mo && <p className="gv-t2">Bài chưa mở cho lớp: học sinh chưa thấy bài này.</p>}
          {soChuaThay > 0 && <p className="gv-t2">{soChuaThay} em chưa thấy bài này: chưa được xác nhận ở kết quả phần trước, hoặc bài trước cần cô duyệt.</p>}
          {xemDe && nv && <div className="rounded-xl bg-[#f5f8f2] p-4 text-[14px]"><p>{nv.mo_ta}</p><ol className="mt-2 list-decimal pl-5 text-ink-soft">{nv.buoc.map((y, i) => <li key={i}>{y}</li>)}</ol></div>}
          {ma === 'NV03' && <div>
            <button type="button" onClick={() => setMoCongBo((v) => !v)} aria-expanded={moCongBo} className="gv-btn is-sm"><Megaphone size={15} />Chiếu dự đoán và công bố cho lớp{moCongBo ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</button>
            {moCongBo && <div className="mt-3"><CongBoNv03 /></div>}</div>}
        </div>

        {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] sm:flex-wrap" role="group" aria-label="Lọc học sinh">
          {([['tat-ca', 'Tất cả'], ['can-co', 'Cần cô'], ['da-nop', 'Đã nộp'], ['dang-lam', 'Đang làm'], ['chua-lam', 'Chưa làm']] as [Loc, string][]).map(([k, nhan]) => (
            <button key={k} type="button" onClick={() => doiLoc(k)} aria-pressed={loc === k} className={`gv-chip ${k === 'can-co' && dem[k] && loc !== k ? 'is-vang' : ''}`}>{nhan} {dem[k]}</button>))}
        </div>
        {!x ? <Trong>Đang tải danh sách em…</Trong> : (
          <ul className="gv-card">
            {ds.filter(hop).length === 0 && <li className="gv-row gv-t2">{loc === 'can-co' ? <span>Không còn em nào cần cô ở bài này.{baiKhacCoViec && <> <button type="button" className="gv-link" onClick={() => sangBai(baiKhacCoViec)}>Sang {tenBai(baiKhacCoViec)}</button> còn việc.</>}</span> : 'Không có em nào.'}</li>}
            {ds.filter(hop).map((h) => <DongEm key={h.ma} h={h} chon={() => chonEm(h.ma)} />)}
          </ul>)}
      </div>
    </div>)
}

function DongEm({ h, chon }: { h: EmTheoBai; chon: () => void }) {
  const daCham = h.cham.filter((o) => o.muc !== null)
  let trangThai: ReactNode
  if (h.can_co === 'DUYET') trangThai = <span className="gv-pill vang">Chờ cô duyệt</span>
  else if (h.can_co === 'CHAM') trangThai = <span className="gv-pill vang">Cần cô chấm{h.so_lan_nop > 1 ? ' · nộp lại' : ''}</span>
  else if (h.trang_thai === 'CAN_SUA') trangThai = <span className="gv-t2">Đang sửa theo nhận xét</span>
  else if (h.trang_thai !== 'CHUA_NOP') trangThai = daCham.length ? <span className="gv-pill xanh">{daCham.map((o) => `Mức ${o.muc}`).join(' · ')}</span> : <span className="gv-pill xanh">Đã nộp{h.trang_thai === 'DA_DUYET' ? ' · đã duyệt' : ''}</span>
  else trangThai = <span className="gv-t2">{!h.hien ? 'Chưa thấy bài' : h.dang_lam ? 'Đang làm' : 'Chưa bắt đầu'}</span>
  const nut = h.can_co === 'DUYET' ? 'Duyệt' : h.can_co === 'CHAM' ? 'Chấm' : h.trang_thai !== 'CHUA_NOP' ? 'Xem' : null
  return (
    <li className="gv-row">
      <span className="min-w-0 flex-1 font-semibold">{h.ho_ten}{h.ho_tro === 'CO_HO_TRO' && <span className="ml-2 text-[12.5px] font-medium text-[#6732a5]">có gợi ý</span>}
        <span className="mt-1 block font-normal sm:hidden">{trangThai}</span></span>
      <span className="hidden sm:inline">{trangThai}</span>
      {nut ? <button type="button" className={`gv-btn is-sm ${h.can_co ? 'is-main' : ''}`} onClick={chon}>{nut}</button> : <span className="hidden w-[70px] sm:block" />}
    </li>)
}
