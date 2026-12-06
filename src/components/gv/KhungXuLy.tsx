/* G20 — Khung xử lý bài của một em ở màn Bài học: xem bài, duyệt (bài cần cô duyệt) và chấm các mục của bài.
 * Chấm theo bài: mỗi bài có 1–2 mục (chỉ báo), gọi bằng tên thường; mã chỉ báo chỉ hiện ở chế độ nghiên cứu. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Chip, KhoiLuuY, Trong } from '../ui/Ui'
import { BaiNopXem } from '../nv/BaiNopXem'
import { NhanBoiCanh } from '../hoso/ChiBaoUi'
import { chamChiBao, layDuLieuCham, tenChiBao, type DuLieuCham } from '../hoso/hoSo'
import { CHI_BAO, RUBRIC_LA_BAN_TAM, RUBRIC_PHIEN_BAN } from '../../data/rubric'
import { baoViecDoi, duyetBai, tenBai, type NvDanhMuc } from '../../data/nv'
import { useApp } from '../../lib/store'

const gio = (s: string) => new Date(s).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
type Nhap = Record<string, { muc: number; li_do: string }>

export function KhungXuLy({ maHs, nv, conLai, dong, sauKhiLuu }: {
  maHs: string; nv: NvDanhMuc
  /** Số em khác còn cần cô ở bài này (để hiện "Lưu và sang em tiếp"). */
  conLai: number
  dong: () => void
  /** Gọi sau mỗi lần lưu; sangTiep = true khi cô bấm "… và sang em tiếp". */
  sauKhiLuu: (sangTiep: boolean) => void
}) {
  const { s, d } = useApp()
  const [dl, setDl] = useState<DuLieuCham | null>(null)
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState(false)
  const [nhap, setNhap] = useState<Nhap>({})
  const [chamLai, setChamLai] = useState<Record<string, boolean>>({})
  const [nhanXet, setNhanXet] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  // Mở khung (hoặc sang em tiếp): đưa đầu khung vào tầm nhìn nếu đang khuất phía trên.
  useEffect(() => { const el = ref.current; if (el && el.getBoundingClientRect().top < 80) el.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [maHs, !!dl])
  const tai = useCallback(() => { layDuLieuCham(maHs).then((x) => { setDl(x); setNhap({}); setChamLai({}); setNhanXet('') }).catch((e: Error) => setLoi(e.message)) }, [maHs])
  useEffect(() => { setDl(null); setLoi(''); tai() }, [tai])

  if (loi && !dl) return <div className="gv-card p-5"><p role="alert" className="text-sm text-rose-700">{loi}</p></div>
  if (!dl) return <div className="gv-card p-5"><Trong>Đang tải bài của em…</Trong></div>

  const bai = dl.bai.filter((b) => b.ma_nv === nv.ma).at(-1)
  const muc = dl.chi_bao.filter((o) => o.ma_nv === nv.ma)
  const canDuyet = !!bai && nv.can_gv_duyet && !bai.quyet_dinh
  const dangNhap = Object.entries(nhap).filter(([, x]) => x.muc && x.li_do.trim())
  const nghienCuu = s.che_do_nghien_cuu

  const luuCham = async (sangTiep: boolean) => {
    if (!dangNhap.length) { setLoi('Chọn mức và ghi căn cứ cho ít nhất một mục.'); return }
    setDang(true); setLoi('')
    try {
      for (const [cb, x] of dangNhap) await chamChiBao(muc.find((o) => o.chi_bao === cb)!.bai_id!, cb, x.muc, x.li_do.trim())
      d({ kieu: 'TOAST', noi_dung: `Đã lưu ${dangNhap.length} mục của ${dl.hoc_sinh.ho_ten}.` })
      baoViecDoi(); sauKhiLuu(sangTiep); if (!sangTiep) tai()
    } catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }
  const quyetDinh = async (q: 'DA_DUYET' | 'CAN_SUA') => {
    if (!bai) return
    if (q === 'CAN_SUA' && !nhanXet.trim()) { setLoi('Khi yêu cầu sửa, ghi rõ em cần sửa gì.'); return }
    setDang(true); setLoi('')
    try {
      await duyetBai(bai.id, q, nhanXet.trim())
      d({ kieu: 'TOAST', noi_dung: q === 'DA_DUYET' ? `Đã duyệt bài của ${dl.hoc_sinh.ho_ten}.` : `Đã gửi yêu cầu sửa cho ${dl.hoc_sinh.ho_ten}.` })
      baoViecDoi()
      const conCham = muc.some((o) => o.trang_thai === 'CHO_GV')
      if (conCham) { tai(); sauKhiLuu(false) } else sauKhiLuu(true)
    } catch (e) { setLoi((e as Error).message) } finally { setDang(false) }
  }

  return (
    <div ref={ref} className="gv-card grid scroll-mt-24 gap-4 px-5 py-5 md:px-6 md:py-[22px]" aria-label={`Bài của ${dl.hoc_sinh.ho_ten}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[20px] font-extrabold">{dl.hoc_sinh.ho_ten}</h3>
          <p className="gv-t2">{bai ? <>{tenBai(nv.ma)} · nộp {gio(bai.thoi_diem)}{bai.thay_the_cho ? ' (nộp lại)' : ''} · {bai.so_goi_y > 0 ? `có mở ${bai.so_goi_y} gợi ý` : 'tự làm, không mở gợi ý'}</> : `${tenBai(nv.ma)} · em chưa nộp`}</p>
        </div>
        <button type="button" onClick={dong} aria-label="Đóng" className="grid h-11 w-11 place-items-center rounded-full text-ink-mute hover:bg-slate-100"><X size={20} /></button>
      </div>

      {!bai ? <Trong>Em chưa nộp bài này.</Trong> : <>
        <div className="rounded-xl bg-[#f5f8f2] px-4 py-3.5 text-[14px]"><BaiNopXem nv={nv} du_lieu={bai.du_lieu} anh={bai.anh} /></div>
        {bai.quyet_dinh && <p className="gv-t2">{bai.quyet_dinh === 'DA_DUYET' ? 'Cô đã duyệt bài này.' : <>Cô đã yêu cầu sửa: {bai.nhan_xet}</>}</p>}

        {canDuyet && (
          <section className="grid gap-2.5 rounded-xl p-4" style={{ background: '#fdf3dc', boxShadow: 'inset 0 0 0 1px #f1d9a6' }}>
            <h4 className="text-[16px] font-bold" style={{ color: '#7a4f05' }}>Duyệt bài · em đang chờ để làm tiếp</h4>
            <label className="gv-label" htmlFor={`nx-${maHs}`}>Nhận xét (bắt buộc khi yêu cầu sửa)</label>
            <textarea id={`nx-${maHs}`} rows={2} value={nhanXet} onChange={(e) => setNhanXet(e.target.value)} className="gv-input min-h-[76px]" />
            <div className="flex flex-wrap justify-end gap-2.5"><button type="button" className="gv-btn is-warn" disabled={dang} onClick={() => void quyetDinh('CAN_SUA')}>Yêu cầu sửa</button><button type="button" className="gv-btn is-main" disabled={dang} onClick={() => void quyetDinh('DA_DUYET')}>{nv.ma === 'NV07' ? 'Đủ điều kiện thử tải' : 'Duyệt'}</button></div>
          </section>)}

        {muc.map((o, i) => {
          const daCham = o.trang_thai === 'DOC_LAP' || o.trang_thai === 'CO_HO_TRO'
          const mo = !daCham || chamLai[o.chi_bao]
          const x = nhap[o.chi_bao] ?? { muc: 0, li_do: '' }
          const dat = (y: Partial<{ muc: number; li_do: string }>) => setNhap((n) => ({ ...n, [o.chi_bao]: { ...x, ...y } }))
          return (
            <section key={o.chi_bao} className="grid gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-[16px] font-bold">{i + 1}. {tenChiBao(o.chi_bao)}</h4>{nghienCuu && <Chip tone="slate">{o.chi_bao}</Chip>}
                {daCham && !chamLai[o.chi_bao] && <span className="ml-auto flex items-center gap-2"><span className="gv-pill xanh">Mức {o.muc}</span>{o.boi_canh && <NhanBoiCanh b={o.boi_canh} />}<button type="button" className="gv-link" onClick={() => setChamLai((c) => ({ ...c, [o.chi_bao]: true }))}>Chấm lại</button></span>}
                {o.trang_thai === 'CHO_GV' && o.muc_ban_cu && <span className="gv-t2">(em nộp lại; lần trước mức {o.muc_ban_cu})</span>}
              </div>
              {mo && <>
                <div role="radiogroup" aria-label={`Mức cho ${tenChiBao(o.chi_bao)}`} className="grid gap-2 sm:grid-cols-2">
                  {([1, 2, 3, 4] as const).map((m) => (
                    <label key={m} className={`gv-lv ${x.muc === m ? 'is-on' : ''}`}>
                      <input type="radio" name={`muc-${maHs}-${o.chi_bao}`} className="mr-2" checked={x.muc === m} onChange={() => dat({ muc: m })} />
                      <b>Mức {m}.</b> {CHI_BAO[o.chi_bao]?.mo_ta_muc[m]}
                    </label>))}
                </div>
                <label className="text-[14px] font-semibold" htmlFor={`ld-${maHs}-${o.chi_bao}`}>Vì sao cô chọn mức này</label>
                <textarea id={`ld-${maHs}-${o.chi_bao}`} rows={2} maxLength={1000} value={x.li_do} onChange={(e) => dat({ li_do: e.target.value })} placeholder="Em viết gì hoặc làm gì trong bài" className="gv-input min-h-[76px]" />
              </>}
            </section>)
        })}
        {RUBRIC_LA_BAN_TAM && nghienCuu && muc.length > 0 && <KhoiLuuY>Bảng mô tả mức tạm ({RUBRIC_PHIEN_BAN}).</KhoiLuuY>}
        {muc.some((o) => !(o.trang_thai === 'DOC_LAP' || o.trang_thai === 'CO_HO_TRO') || chamLai[o.chi_bao]) && (
          <div className="flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
            <span className="gv-t2 mr-auto">{conLai > 0 ? `Còn ${conLai} em cần cô ở bài này` : 'Đây là em cuối cùng cần cô ở bài này'}</span>
            <button type="button" className="gv-btn" disabled={dang || !dangNhap.length} onClick={() => void luuCham(false)}>Lưu</button>
            {conLai > 0 && <button type="button" className="gv-btn is-main" disabled={dang || !dangNhap.length} onClick={() => void luuCham(true)}>Lưu và sang em tiếp</button>}
          </div>)}
      </>}
      {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
    </div>
  )
}
