import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Download, KeyRound, Lock, LockOpen } from 'lucide-react'
import { Trong } from '../components/ui/Ui'
import { useApp } from '../lib/store'
import { request, useAuth, type LopTom } from '../lib/auth'
import { taiVe, taoCSV } from '../lib/csv'

interface HocSinhLop { ma: string; ho_ten: string; email: string | null; dang_hoat_dong: boolean }
interface GiaoVienTom { id: string; ho_ten: string; email: string; dang_hoat_dong: boolean; lop: string[] }
interface TaiKhoanMoi { ma: string; ho_ten: string; email: string; mat_khau_ban_dau: string }
interface DongLoi { dong: number; loi: string }

const O = 'gv-input max-w-[360px]'

/** Mỗi dòng: "Họ tên, email" (email có thể bỏ trống). Tab, dấu phẩy hoặc chấm phẩy đều được — dán thẳng từ Excel. */
export function docDanhSach(van_ban: string): { ho_ten: string; email?: string }[] {
  return van_ban.split(/\r?\n/).map((d) => d.trim()).filter(Boolean)
    .map((d) => { const [ten, email] = d.split(/\t|;|,/).map((x) => x.trim()); return { ho_ten: ten, ...(email ? { email } : {}) } })
    .filter((x, i) => !(i === 0 && /^(họ\s*(và\s*)?tên|ho\s*ten|name)$/i.test(x.ho_ten)))
}

/** G19 — "Cài đặt lớp": thông tin, chế độ, xuất dữ liệu và tài khoản học sinh của lớp đang chọn. Tạo lớp và đổi lớp ở "Lớp của tôi". */
export function ManF_QuanLyLop() {
  const { d } = useApp()
  const { user, lop_dang_chon, lam_moi_lop } = useAuth()
  const laQuanTri = user?.vai_tro === 'QUAN_TRI'
  const [lop, setLop] = useState<LopTom[] | null>(null)
  const chon = lop_dang_chon
  const [hs, setHs] = useState<HocSinhLop[] | null>(null)
  const [gv, setGv] = useState<GiaoVienTom[]>([])
  const [loi, setLoi] = useState('')
  const [loiDong, setLoiDong] = useState<DongLoi[]>([])
  const [bao, setBao] = useState('')
  const [moi, setMoi] = useState<TaiKhoanMoi[]>([])
  const [dangLam, setDangLam] = useState(false)
  const [suaTen, setSuaTen] = useState('')
  const [suaNam, setSuaNam] = useState('')
  const [hoTen, setHoTen] = useState('')
  const [email, setEmail] = useState('')
  const [dan, setDan] = useState('')
  const [moThem, setMoThem] = useState<'mot' | 'dan' | null>(null)

  const taiLop = useCallback(async () => { setLop((await request('/api/lop')).lop) }, [])
  const taiHs = useCallback(async (id: string) => {
    if (!id) { setHs([]); return }
    setHs((await request(`/api/lop/${encodeURIComponent(id)}/hoc-sinh`)).hoc_sinh)
  }, [])
  useEffect(() => { taiLop().catch((e: Error) => setLoi(e.message)) }, [taiLop])
  useEffect(() => { setHs(null); taiHs(chon).catch((e: Error) => { setLoi(e.message); setHs([]) }) }, [chon, taiHs])
  useEffect(() => { if (laQuanTri) request('/api/giao-vien').then((d) => setGv(d.giao_vien)).catch(() => undefined) }, [laQuanTri])

  const lopChon = lop?.find((l) => l.id === chon)
  useEffect(() => { setSuaTen(lopChon?.ten ?? ''); setSuaNam(lopChon?.nam_hoc ?? '') }, [lopChon?.id, lopChon?.ten, lopChon?.nam_hoc])

  /** Chạy một thao tác ghi: khoá nút, gom lỗi một chỗ, tải lại danh sách khi xong. */
  async function lam(viec: () => Promise<void>) {
    setDangLam(true); setLoi(''); setLoiDong([]); setBao('')
    try { await viec() } catch (e) {
      setLoi((e as Error).message)
    } finally { setDangLam(false) }
  }
  async function ghiDanhSach(ds: { ho_ten: string; email?: string }[]) {
    const r = await fetch(`/api/lop/${encodeURIComponent(chon)}/hoc-sinh`, {
      method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json', 'x-lop-id': chon }, body: JSON.stringify({ danh_sach: ds }),
    })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) { setLoiDong(d.loi ?? []); throw new Error(d.message ?? 'Không thêm được học sinh.') }
    setMoi((cu) => [...d.da_tao, ...cu])
    setBao(`Đã thêm ${d.da_tao.length} học sinh. Hãy tải bảng mật khẩu ngay — mật khẩu chỉ hiện một lần.`)
    await Promise.all([taiHs(chon), taiLop(), lam_moi_lop()])
  }

  const luuLop = (e: FormEvent) => { e.preventDefault(); void lam(async () => {
    await request(`/api/lop/${encodeURIComponent(chon)}`, { method: 'PATCH', body: JSON.stringify({ ten: suaTen, nam_hoc: suaNam }) })
    setBao('Đã lưu thông tin lớp.'); await Promise.all([taiLop(), lam_moi_lop()])
  }) }
  const themMot = (e: FormEvent) => { e.preventDefault(); void lam(async () => { await ghiDanhSach([{ ho_ten: hoTen, ...(email.trim() ? { email: email.trim() } : {}) }]); setHoTen(''); setEmail('') }) }
  const themDan = (e: FormEvent) => { e.preventDefault(); void lam(async () => { await ghiDanhSach(docDanhSach(dan)); setDan('') }) }
  const suaEm = (ma: string, phan: Record<string, unknown>, thongBao: (d: Record<string, unknown>) => string) => lam(async () => {
    const d = await request(`/api/hoc-sinh/${encodeURIComponent(ma)}`, { method: 'PATCH', body: JSON.stringify(phan) })
    setBao(thongBao(d)); await taiHs(chon)
  })
  const ganGv = (id: string, co: boolean) => lam(async () => {
    const hienTai = gv.filter((g) => g.lop.includes(chon)).map((g) => g.id)
    const ids = co ? [...hienTai, id] : hienTai.filter((x) => x !== id)
    await request(`/api/lop/${encodeURIComponent(chon)}/giao-vien`, { method: 'PUT', body: JSON.stringify({ giao_vien_ids: ids }) })
    setGv((await request('/api/giao-vien')).giao_vien); await lam_moi_lop()
  })
  const taiBangMk = () => taiVe(`tai-khoan-moi-${chon}.csv`, taoCSV(['Mã', 'Họ tên', 'Email', 'Mật khẩu ban đầu'], moi.map((m) => [m.ma, m.ho_ten, m.email, m.mat_khau_ban_dau])))
  const dsDan = docDanhSach(dan)

  return (
    <div className="grid max-w-[920px] gap-[22px]">
      {loi && <p role="alert" className="gv-note bg-rose-50 font-semibold text-rose-800">{loi}</p>}
      {loiDong.length > 0 && <ul className="gv-note vang list-disc pl-7">{loiDong.map((l) => <li key={`${l.dong}-${l.loi}`}>Dòng {l.dong}: {l.loi}</li>)}</ul>}
      {bao && <p role="status" className="gv-note bg-emerald-50 font-semibold text-emerald-800">{bao}</p>}
      {lop !== null && !lopChon && <Trong>Chưa có lớp đang chọn. <button type="button" className="gv-link" onClick={() => d({ kieu: 'DOI_MAN_HINH', man_hinh: 'T' })}>Về Trang chủ</button> để tạo hoặc chọn lớp.</Trong>}
      {lop === null && <Trong>Đang tải…</Trong>}

      {lopChon && <>
        <section className="gv-card grid gap-3 px-[22px] py-5">
          <h2 className="text-[17px] font-bold">Thông tin lớp</h2>
          <form onSubmit={luuLop} className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
            <label className="grid gap-1"><span className="gv-t2">Tên lớp</span><input id="sua-ten-lop" className="gv-input" value={suaTen} onChange={(e) => setSuaTen(e.target.value)} required /></label>
            <label className="grid gap-1"><span className="gv-t2">Năm học</span><input id="sua-nam-hoc" className="gv-input" value={suaNam} onChange={(e) => setSuaNam(e.target.value)} required /></label>
            <button type="submit" className="gv-btn" disabled={dangLam || (suaTen === lopChon.ten && suaNam === lopChon.nam_hoc)}>Lưu</button>
          </form>
        </section>

        <section className="gv-card overflow-hidden">
          <div className="flex flex-wrap items-center gap-2.5 px-[18px] py-4">
            <h2 className="flex-1 text-[17px] font-bold">Học sinh ({hs?.length ?? '…'})</h2>
            <button type="button" className="gv-btn is-sm" aria-expanded={moThem === 'mot'} onClick={() => setMoThem((v) => (v === 'mot' ? null : 'mot'))}>Thêm một em</button>
            <button type="button" className="gv-btn is-sm" aria-expanded={moThem === 'dan'} onClick={() => setMoThem((v) => (v === 'dan' ? null : 'dan'))}>Dán danh sách từ Excel</button>
          </div>
          {moThem === 'mot' && (
            <form onSubmit={themMot} className="grid gap-3 border-t border-line px-[18px] py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <label className="grid gap-1"><span className="gv-t2">Họ tên</span><input id="them-ho-ten" className="gv-input" value={hoTen} onChange={(e) => setHoTen(e.target.value)} required /></label>
              <label className="grid gap-1"><span className="gv-t2">Email đăng nhập (bỏ trống để hệ thống tự đặt)</span><input id="them-email" className="gv-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
              <button type="submit" className="gv-btn is-main" disabled={dangLam || !hoTen.trim()}>Thêm học sinh</button>
            </form>)}
          {moThem === 'dan' && (
            <form onSubmit={themDan} className="grid gap-3 border-t border-line px-[18px] py-4">
              <label className="grid gap-1"><span className="gv-t2">Mỗi dòng một em: Họ tên, email. Dán thẳng từ Excel được.</span>
                <textarea id="dan-danh-sach" className="gv-input h-[118px] font-mono" value={dan} onChange={(e) => setDan(e.target.value)} placeholder={'Nguyễn Văn A, a@truong.edu.vn\nTrần Thị B'} /></label>
              <div className="flex flex-wrap items-center gap-3"><button type="submit" className="gv-btn is-main" disabled={dangLam || dsDan.length === 0}>Thêm {dsDan.length || ''} học sinh</button><span className="gv-t2">Có dòng lỗi thì chưa thêm em nào.</span></div>
            </form>)}
          {hs === null ? <div className="px-[18px] py-5"><Trong>Đang tải…</Trong></div> : hs.length === 0 ? <div className="border-t border-line px-[18px] py-5 gv-t2">Lớp chưa có học sinh. Bấm “Thêm một em” hoặc “Dán danh sách từ Excel”.</div> : (
            <div className="overflow-x-auto border-t border-line">
              <table className="gv-table min-w-[640px]">
                <thead><tr><th>Mã</th><th>Họ tên</th><th>Email đăng nhập</th><th>Trạng thái</th><th></th></tr></thead>
                <tbody>{hs.map((h) => (
                  <tr key={h.ma}>
                    <td className="tabular-nums">{h.ma}</td><td className="font-bold">{h.ho_ten}</td><td className="gv-t2">{h.email ?? '—'}</td>
                    <td>{h.dang_hoat_dong ? <span className="gv-pill xanh">hoạt động</span> : <span className="gv-pill xam">đã khoá</span>}</td>
                    <td><div className="flex justify-end gap-1.5">
                      <button type="button" className="gv-btn is-sm" disabled={dangLam} onClick={() => { if (window.confirm(`Cấp mật khẩu mới cho ${h.ho_ten}? Mật khẩu cũ sẽ không dùng được nữa.`)) void suaEm(h.ma, { dat_lai_mat_khau: true }, (dd) => { setMoi((cu) => [{ ma: h.ma, ho_ten: h.ho_ten, email: h.email ?? '', mat_khau_ban_dau: String(dd.mat_khau_moi) }, ...cu]); return `Đã cấp mật khẩu mới cho ${h.ho_ten}. Mật khẩu chỉ hiện một lần.` }) }}><KeyRound size={14} />Mật khẩu mới</button>
                      <button type="button" className="gv-btn is-sm" style={h.dang_hoat_dong ? { color: '#b4232f' } : undefined} disabled={dangLam} onClick={() => void suaEm(h.ma, { dang_hoat_dong: !h.dang_hoat_dong }, () => h.dang_hoat_dong ? `Đã khoá tài khoản ${h.ho_ten}. Bài đã nộp vẫn được giữ.` : `Đã mở lại tài khoản ${h.ho_ten}.`)}>{h.dang_hoat_dong ? <><Lock size={14} />Khoá</> : <><LockOpen size={14} />Mở</>}</button>
                    </div></td>
                  </tr>))}</tbody>
              </table>
            </div>)}
        </section>

        {moi.length > 0 && (
          <section className="gv-card grid gap-3 px-[22px] py-5" style={{ background: '#fffaf0' }}>
            <div className="flex flex-wrap items-center gap-3"><div className="flex-1"><h2 className="text-[17px] font-bold">Tài khoản vừa tạo</h2><p className="gv-t2">Mật khẩu chỉ hiện ở đây một lần. Tải về và gửi riêng cho từng em.</p></div><button type="button" className="gv-btn is-main is-sm" onClick={taiBangMk}><Download size={14} />Tải CSV</button></div>
            <div className="overflow-x-auto"><table className="gv-table min-w-[520px]"><thead><tr><th>Mã</th><th>Họ tên</th><th>Email</th><th>Mật khẩu</th></tr></thead>
              <tbody>{moi.map((m) => <tr key={`${m.ma}-${m.mat_khau_ban_dau}`}><td>{m.ma}</td><td>{m.ho_ten}</td><td>{m.email}</td><td className="font-mono font-bold">{m.mat_khau_ban_dau}</td></tr>)}</tbody></table></div>
          </section>)}

          <details className="gv-card px-[22px] py-4">
            <summary className="cursor-pointer text-[16px] font-bold">Nâng cao: chế độ lớp và dữ liệu nghiên cứu</summary>
            <p className="mb-3 mt-2 text-[13px] text-ink-soft">Lớp đối chứng chỉ thu bài, không mở gợi ý, không nhận câu gợi mở hay đề xuất của hệ thống. Chỉ đổi chế độ trước khi lớp bắt đầu học, đổi giữa chừng sẽ làm sai so sánh.</p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-[13px] font-semibold" htmlFor="che-do-lop">Chế độ</label>
              <select id="che-do-lop" className={O} value={lopChon.che_do ?? 'THUC_NGHIEM'} disabled={dangLam}
                onChange={(e) => void lam(async () => { await request(`/api/lop/${encodeURIComponent(chon)}`, { method: 'PATCH', body: JSON.stringify({ che_do: e.target.value }) }); await Promise.all([taiLop(), lam_moi_lop()]) })}>
                <option value="THUC_NGHIEM">Thực nghiệm (có gợi ý thích ứng)</option>
                <option value="DOI_CHUNG">Đối chứng (chỉ thu bài, không gợi ý)</option>
              </select>
            </div>
            <div className="sdt-download-grid">
              {([['bai-nop', 'Bài nộp NV'], ['su-kien', 'Sự kiện học (bắt đầu, gợi ý)'], ['duyet', 'Duyệt của thầy cô'], ['khao-sat', 'Khảo sát đầu vào'], ['danh-gia', 'Đánh giá M1–M4'], ['tong-hop', 'Tổng hợp tự làm / có hỗ trợ'], ['diem-chang', 'Điểm theo chặng'], ['quyet-dinh-nhanh', 'Quyết định nhánh (gợi ý và của thầy cô)'], ['nhan-gia-thuyet', 'Nhãn giả thuyết NV01']] as const).map(([b, nhan]) => (
                <a key={b} className="sdt-download" href={`/api/gv/xuat?bang=${b}&lop=${encodeURIComponent(chon)}`} download><Download size={18} aria-hidden="true" /><span>{nhan}<small>Tải dữ liệu CSV</small></span></a>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-ink-soft">Tệp chỉ có mã nghiên cứu của học sinh, không có họ tên hay email.</p>
          </details>

        {laQuanTri && (
          <section className="gv-card grid gap-3 px-[22px] py-5">
            <div><h2 className="text-[17px] font-bold">Giáo viên phụ trách lớp này</h2><p className="gv-t2">Chỉ quản trị viên gán được. Giáo viên chỉ thấy học sinh của lớp mình được gán.</p></div>
            {gv.length === 0 ? <Trong>Chưa có giáo viên nào.</Trong> : (
              <ul className="grid gap-2 sm:grid-cols-2">{gv.map((g) => (
                <li key={g.id}><label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 hover:bg-slate-50">
                  <input type="checkbox" checked={g.lop.includes(chon)} disabled={dangLam} onChange={(e) => void ganGv(g.id, e.target.checked)} />
                  <span className="text-[14px] font-semibold">{g.ho_ten}</span><span className="gv-t2">{g.email}</span></label></li>))}</ul>)}
          </section>)}
      </>}
    </div>
  )
}
