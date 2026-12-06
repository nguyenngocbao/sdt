import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Plus, Users } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, Nut, Trong } from '../components/ui/Ui'
import { request, useAuth, type LopTom } from '../lib/auth'
import { useApp } from '../lib/store'

const O = 'w-full rounded-lg border border-line bg-white px-3 py-2 text-[13px] text-ink outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100'

/** G19 — "Lớp của tôi": các lớp cô phụ trách (quản trị: mọi lớp), chọn lớp để làm việc, tạo lớp mới. */
export function ManK_LopCuaToi() {
  const { d } = useApp()
  const { user, lop_dang_chon, doi_lop, lam_moi_lop } = useAuth()
  const [lop, setLop] = useState<LopTom[] | null>(null)
  const [loi, setLoi] = useState('')
  const [moForm, setMoForm] = useState(false)
  const [ten, setTen] = useState('')
  const [nam, setNam] = useState('2025–2026')
  const [dang, setDang] = useState(false)
  const tai = useCallback(() => { request('/api/lop').then((x) => setLop(x.lop)).catch((e: Error) => { setLoi(e.message); setLop([]) }) }, [])
  useEffect(tai, [tai])

  const vao = (id: string, man: 'T' | 'F' = 'T') => { doi_lop(id); d({ kieu: 'DOI_MAN_HINH', man_hinh: man }) }
  const tao = async (e: FormEvent) => {
    e.preventDefault(); setDang(true); setLoi('')
    try {
      const r = await request('/api/lop', { method: 'POST', body: JSON.stringify({ ten, nam_hoc: nam }) })
      await lam_moi_lop(); setTen(''); setMoForm(false)
      vao(r.lop.id, 'F')
    } catch (er) { setLoi((er as Error).message) } finally { setDang(false) }
  }

  return (
    <div className="sdt-classes-page">
      <PageHead crumbs={['Lớp của tôi']} title="Lớp của tôi"
        sub={user?.vai_tro === 'QUAN_TRI' ? 'Mọi lớp trong hệ thống. Chọn một lớp để làm việc; mọi màn trong nhóm lớp đều theo lớp đang chọn.' : 'Các lớp cô phụ trách. Chọn một lớp để làm việc; mọi màn trong nhóm lớp đều theo lớp đang chọn.'}
        right={<Nut bien="chinh" onClick={() => setMoForm((v) => !v)}><Plus size={15} />Tạo lớp mới</Nut>} />
      {loi && <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">{loi}</p>}
      {moForm && (
        <Card title="Lớp mới" sub="Cô sẽ được gán làm giáo viên của lớp này; tạo xong sẽ chuyển sang Cài đặt lớp để thêm học sinh." className="mb-4">
          <form onSubmit={(e) => void tao(e)} className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
            <label className="block text-[12px] font-semibold text-ink-soft"><span className="mb-1 block">Tên lớp</span><input className={O} value={ten} onChange={(e) => setTen(e.target.value)} placeholder="Ví dụ: Lớp 10A2" required /></label>
            <label className="block text-[12px] font-semibold text-ink-soft"><span className="mb-1 block">Năm học</span><input className={O} value={nam} onChange={(e) => setNam(e.target.value)} required /></label>
            <Nut bien="chinh" type="submit" disabled={dang || !ten.trim()}>Tạo lớp</Nut>
          </form>
        </Card>
      )}
      {lop === null ? <Trong>Đang tải…</Trong> : lop.length === 0 ? <Trong>Cô chưa phụ trách lớp nào. Bấm “Tạo lớp mới” để bắt đầu.</Trong> : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lop.map((l) => { const dangChon = l.id === lop_dang_chon; return (
            <li key={l.id}>
              <div className={`flex h-full flex-col rounded-2xl border bg-white p-5 ${dangChon ? 'border-brand-400 ring-2 ring-brand-100' : 'border-line'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div><h2 className="text-[18px] font-extrabold text-ink">{l.ten}</h2><p className="text-[12px] text-ink-soft">Năm học {l.nam_hoc} · mã {l.id}</p></div>
                  {dangChon && <Chip tone="green" dot>Đang chọn</Chip>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-ink-soft">
                  <span className="flex items-center gap-1"><Users size={14} />{l.so_hoc_sinh} em</span>
                  <Chip tone={l.che_do === 'DOI_CHUNG' ? 'slate' : 'teal'}>{l.che_do === 'DOI_CHUNG' ? 'Đối chứng' : 'Thực nghiệm'}</Chip>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 pt-1">
                  <Nut bien={dangChon ? 'phu' : 'chinh'} nho onClick={() => vao(l.id)}>{dangChon ? 'Về Hôm nay' : 'Làm việc với lớp này'}</Nut>
                  <Nut nho onClick={() => vao(l.id, 'F')}>Cài đặt</Nut>
                </div>
              </div>
            </li>) })}
        </ul>
      )}
    </div>
  )
}
