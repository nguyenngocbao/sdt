import { useCallback, useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, MaMan, Trong } from '../components/ui/Ui'
import { FormE4, FormE5 } from '../components/phieu/FormPhieu'
import { FormTheoMau } from '../components/phieu/FormTheoMau'
import { MAU, type LoaiTheoMau } from '../data/mauPhieu'
import { docNhap, layPhieuMoiNhat, type LoaiPhieu, type PhieuDaNop } from '../data/phieu'
import { useAuth } from '../lib/auth'
import { layGoiYCuaToi, TEN_LUA_CHON, type GoiYChoEm } from '../components/goiy/api'
import { TheGoiYChoEm } from '../components/goiy/TheGoiYChoEm'
import { BellRing, Home, School, Sparkles } from 'lucide-react'
import { changCua } from '../data/hanhTrinh'
import { Y_COT_LOI } from '../lib/dedai'

const TEN: Record<LoaiPhieu, string> = {
  P0: MAU.P0.ten, E1: MAU.E1.ten, E2: MAU.E2.ten, E3: MAU.E3.ten,
  E4: 'Phiếu E4 — Chế tạo và thử tải', E5: 'Phiếu E5 — Cải tiến', P1: MAU.P1.ten,
}
const HOAT_DONG: Record<LoaiPhieu, string> = {
  P0: MAU.P0.hoatDong, E1: MAU.E1.hoatDong, E2: MAU.E2.hoatDong, E3: MAU.E3.hoatDong, E4: 'HĐ4 · Tiết 3', E5: 'HĐ5 · Tiết 4', P1: MAU.P1.hoatDong,
}
/** Thứ tự phiếu theo tiến trình bài dạy. */
const THU_TU: LoaiPhieu[] = ['P0', 'E1', 'E2', 'E3', 'E4', 'E5', 'P1']
const theoMau = (l: LoaiPhieu): l is LoaiTheoMau => l in MAU

export function ManA_ViecCuaEm() {
  const { user } = useAuth()
  const nguoi = user?.id ?? ''
  const [phieu, setPhieu] = useState<PhieuDaNop[] | null>(null)
  const [loi, setLoi] = useState('')
  const [goiY, setGoiY] = useState<GoiYChoEm[]>([])
  const [mo, setMo] = useState<LoaiPhieu | null>(null)
  const tai = useCallback(() => { layPhieuMoiNhat().then(setPhieu).catch((e: Error) => { setLoi(e.message); setPhieu([]) }) }, [])
  useEffect(tai, [tai])
  const taiGoiY = useCallback(() => { layGoiYCuaToi().then(setGoiY).catch(() => undefined) }, [])
  useEffect(taiGoiY, [taiGoiY, phieu])
  // Thầy cô trả lời trong lúc em đang mở màn: hỏi lại máy chủ mỗi 20 giây khi tab đang hiện.
  useEffect(() => {
    const id = window.setInterval(() => { if (document.visibilityState === 'visible') taiGoiY() }, 20_000)
    return () => window.clearInterval(id)
  }, [taiGoiY])

  const cuaLoai = (l: LoaiPhieu) => phieu?.find((p) => p.loai === l) ?? null
  const e4 = cuaLoai('E4')
  const xong = () => { setMo(null); tai() }
  const lamLai = (loai: LoaiPhieu) => {
    setMo(loai)
    window.requestAnimationFrame(() => document.getElementById(`phieu-${loai}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const dangLam = goiY.filter((g) => g.buoc !== 'DA_LAM_LAI')
  const daXong = goiY.filter((g) => g.buoc === 'DA_LAM_LAI')
  const moiTraLoi = goiY.filter((g) => g.buoc === 'GV_DA_TRA_LOI').length

  // Việc tiếp theo: phiếu đầu tiên chưa nộp theo tiến trình; E5 chờ E4.
  const viecTiepTheo = phieu === null ? null : THU_TU.find((l) => !cuaLoai(l) && !(l === 'E5' && !e4)) ?? null
  const the = (loai: LoaiPhieu, cu: PhieuDaNop | null, khoa: boolean) => {
    const nhap = docNhap(nguoi, loai) !== null
    return (
      <div key={loai} id={`phieu-${loai}`} className="scroll-mt-20"><Card title={TEN[loai]} sub={`${HOAT_DONG[loai]} · ${changCua(loai).noi_lam} · ${changCua(loai).hinh_thuc} · khoảng ${changCua(loai).thoi_luong}`} tone={cu ? 'mint' : undefined}>
        <p className="mb-3 text-[13.5px] text-ink-soft"><b className="text-ink">Mục tiêu:</b> {changCua(loai).muc_tieu}</p>
        {mo === loai && dangLam.some((g) => g.loai_phieu === loai) && (
          <aside aria-label="Gợi ý cần nhớ khi làm lại" className="mb-3 rounded-xl bg-amber-50 px-3.5 py-3 ring-1 ring-amber-200">
            <p className="mb-1 text-[12px] font-bold uppercase tracking-wide text-amber-800">Gợi ý em đã nhận</p>
            <ul className="list-disc space-y-1 pl-5 text-[14.5px] font-medium leading-snug text-ink">
              {dangLam.filter((g) => g.loai_phieu === loai).map((g) => <li key={g.id}>{g.noi_dung}{g.quyet_dinh && <span className="ml-1 text-[12.5px] font-semibold text-amber-900">({TEN_LUA_CHON[g.quyet_dinh.lua_chon]})</span>}</li>)}
            </ul>
          </aside>
        )}
        {mo === loai ? (
          theoMau(loai)
            ? <FormTheoMau mau={MAU[loai]} nguoi={nguoi} cu={cu} onXong={xong} onDong={() => setMo(null)} />
            : loai === 'E4'
              ? <FormE4 nguoi={nguoi} cu={cu} onXong={xong} onDong={() => setMo(null)} />
              : e4 && <FormE5 nguoi={nguoi} e4={e4} cu={cu} onXong={xong} onDong={() => setMo(null)} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13.5px] text-ink-soft">
              {khoa ? 'Em cần nộp phiếu E4 trước.' : cu ? `Đã nộp lúc ${new Date(cu.thoi_diem).toLocaleString('vi-VN')}.` : 'Chưa nộp.'}
              {nhap && !khoa && ' Có bản nháp chưa nộp.'}
            </p>
            {!khoa && (
              <button type="button" onClick={() => setMo(loai)} className="min-h-12 rounded-xl bg-brand-600 px-5 text-[14.5px] font-bold text-white">
                {nhap ? 'Tiếp tục bản nháp' : cu ? 'Nộp lại' : 'Bắt đầu'}
              </button>
            )}
          </div>
        )}
      </Card></div>
    )
  }

  const khoiGoiY = (
    <section aria-label="Bước tiếp theo của em" data-khoi="buoc-tiep-theo" className="space-y-3">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
        Bước tiếp theo của em
        {dangLam.length > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[12px] font-bold text-amber-800">{dangLam.length} gợi ý</span>}
      </h2>
      {goiY.length === 0 && <Card><Trong>Chưa có gợi ý mới. Khi em nộp phiếu, thầy cô sẽ gửi gợi ý tại đây.</Trong></Card>}
      {dangLam.map((g) => <TheGoiYChoEm key={g.id} g={g} onDoi={taiGoiY} onLamLai={lamLai} />)}
      {daXong.length > 0 && <div className="space-y-2">{daXong.map((g) => <TheGoiYChoEm key={g.id} g={g} onDoi={taiGoiY} onLamLai={lamLai} />)}</div>}
    </section>
  )

  return (
    <>
      <PageHead crumbs={['Học tập', 'Hôm nay']} title={<><MaMan ma="A" />Hôm nay</>} sub={`${Y_COT_LOI.join(' · ')} — mỗi em một hành trình riêng`} />
      {viecTiepTheo && mo !== viecTiepTheo && (
        <section aria-label="Việc tiếp theo" className="mb-5 rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 p-4 text-white shadow-md">
          <p className="text-[12px] font-bold uppercase tracking-wide text-white/75">Việc tiếp theo của em</p>
          <h2 className="mt-1 text-[19px] font-extrabold leading-tight">{changCua(viecTiepTheo).ten}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-white/90">
            {changCua(viecTiepTheo).noi_lam === 'Ở nhà' ? <Home size={15} aria-hidden /> : <School size={15} aria-hidden />}{changCua(viecTiepTheo).noi_lam} · {changCua(viecTiepTheo).hinh_thuc} · khoảng {changCua(viecTiepTheo).thoi_luong}
          </p>
          <p className="mt-1 text-[13.5px] text-white/90">{changCua(viecTiepTheo).muc_tieu}</p>
          <button type="button" onClick={() => lamLai(viecTiepTheo)} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 text-[14.5px] font-bold text-brand-700"><Sparkles size={17} aria-hidden />{docNhap(nguoi, viecTiepTheo) ? 'Tiếp tục bản nháp' : 'Bắt đầu'}</button>
        </section>
      )}
      {loi && <p role="alert" className="mb-3 text-sm text-amber-800">{loi}</p>}
      {moiTraLoi > 0 && (
        <p role="status" className="mb-4 flex items-center gap-2.5 rounded-2xl bg-brand-600 px-4 py-3 text-[14.5px] font-semibold text-white shadow-sm">
          <BellRing size={19} className="shrink-0" />Thầy cô vừa trả lời {moiTraLoi > 1 ? `${moiTraLoi} câu hỏi` : 'câu hỏi'} của em.
        </p>
      )}
      <div className="space-y-5">
        {dangLam.length > 0 && khoiGoiY}
        {phieu === null ? <Trong>Đang tải…</Trong> : THU_TU.map((l) => the(l, cuaLoai(l), l === 'E5' && !e4))}
        {dangLam.length === 0 && khoiGoiY}
      </div>
    </>
  )
}
