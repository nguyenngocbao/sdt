import { useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, MaMan, Trong } from '../components/ui/Ui'
import { BangSoLieu } from '../components/phieu/BangSoLieu'
import { BangChenhLech } from '../components/phieu/ChenhLech'
import { XemTheoMau } from '../components/phieu/FormTheoMau'
import { MAU, type LoaiTheoMau } from '../data/mauPhieu'
import { chenhLech, layMoiPhieu, type PhieuDaNop, type TomTatLanThu } from '../data/phieu'
import { HANH_TRINH } from '../data/hanhTrinh'
import { layGoiYCuaToi, TEN_LUA_CHON, type GoiYChoEm } from '../components/goiy/api'
import { NhanNguon, nguonCuaGoiY } from '../components/goiy/NhanNguon'
import { thongTinNhanh } from '../data/nhanh'
import { CircleCheck, Circle, CircleDot, Lock, GitBranch } from 'lucide-react'

const ds = (p: PhieuDaNop) => (p.noi_dung.tom_tat_lan_thu as TomTatLanThu[]) ?? []
const gio = (p: PhieuDaNop) => new Date(p.thoi_diem).toLocaleString('vi-VN')

export function ManB_BaiDaNop() {
  const [phieu, setPhieu] = useState<PhieuDaNop[] | null>(null)
  const [loi, setLoi] = useState('')
  const [goiY, setGoiY] = useState<GoiYChoEm[]>([])
  useEffect(() => { layGoiYCuaToi().then(setGoiY).catch(() => undefined) }, [])
  useEffect(() => { layMoiPhieu().then(setPhieu).catch((e: Error) => { setLoi(e.message); setPhieu([]) }) }, [])

  const cuaLoai = (l: string) => (phieu ?? []).filter((p) => p.loai === l)
  const e4 = cuaLoai('E4'), e5 = cuaLoai('E5')
  const e4Moi = e4[e4.length - 1], e5Moi = e5[e5.length - 1]

  return (
    <>
      <PageHead crumbs={['Học tập', 'Hành trình']} title={<><MaMan ma="B" />Hành trình của em</>} sub="Bảy chặng từ khởi tạo đến dấu ấn riêng của em" />
      {loi && <p role="alert" className="mb-3 text-sm text-amber-800">{loi}</p>}
      {phieu !== null && <LoTrinh phieu={phieu} goiY={goiY} />}
      <h2 className="mb-3 mt-6 text-[15px] font-bold text-ink">Bài em đã nộp</h2>
      {phieu === null ? <Trong>Đang tải…</Trong> : !phieu.length ? <Card title="Các phiếu đã nộp"><Trong>Em chưa nộp phiếu nào.</Trong></Card> : (
        <div className="space-y-4">
          {e4Moi && e5Moi && (
            <Card title="Số liệu của em: v1 so với v2"><BangChenhLech cl={chenhLech(ds(e4Moi), ds(e5Moi))} duDoan={String(e5Moi.noi_dung.du_doan_tai_moi_g ?? '')} /></Card>
          )}
          {[...phieu].reverse().filter((p) => p.loai in MAU).map((p) => {
            const cung = cuaLoai(p.loai)
            return (
              <Card key={p.id} title={`${MAU[p.loai as LoaiTheoMau].ten} — ${gio(p)}`} sub={p === cung[cung.length - 1] ? 'Bản mới nhất' : 'Bản cũ (đã được nộp lại)'}>
                <XemTheoMau mau={MAU[p.loai as LoaiTheoMau]} p={p} />
              </Card>
            )
          })}
          {[...e4, ...e5].reverse().map((p) => (
            <Card key={p.id} title={`${p.loai === 'E4' ? 'Phiếu E4 · v1' : 'Phiếu E5 · v2'} — ${gio(p)}`} sub={p === e4Moi || p === e5Moi ? 'Bản mới nhất' : 'Bản cũ (đã được nộp lại)'}>
              <BangSoLieu ds={ds(p)} />
              <dl className="mt-3 space-y-2 text-[13.5px]">
                {p.loai === 'E4' ? <>
                  <Muc t="Thay đổi so với thiết kế" v={p.noi_dung.thay_doi_so_voi_thiet_ke} />
                  <Muc t="Nguyên nhân hạn chế" v={p.noi_dung.nguyen_nhan_han_che} />
                  <Muc t="Minh chứng viện dẫn" v={p.noi_dung.minh_chung_vien_dan ? `Lần thử ${p.noi_dung.minh_chung_vien_dan}` : ''} />
                </> : <>
                  <Muc t="Thay đổi" v={[...((p.noi_dung.thay_doi as string[]) ?? []), p.noi_dung.thay_doi_chu].filter(Boolean).join('; ')} />
                  <Muc t="Nhắm vào nguyên nhân" v={p.noi_dung.nham_vao_nguyen_nhan} />
                  <Muc t="Dự đoán tải mới" v={p.noi_dung.du_doan_tai_moi_g != null ? `${p.noi_dung.du_doan_tai_moi_g} g` : ''} />
                  <Muc t="Giải thích" v={p.noi_dung.giai_thich} />
                </>}
              </dl>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}

function Muc({ t, v }: { t: string; v: unknown }) {
  if (!v) return null
  return <div><dt className="font-bold text-ink">{t}</dt><dd className="whitespace-pre-wrap text-ink-soft">{String(v)}</dd></div>
}

/** Lộ trình bảy chặng: đã xong / đang làm / chưa mở, nhánh riêng nằm dưới chặng có gợi ý. */
function LoTrinh({ phieu, goiY }: { phieu: PhieuDaNop[]; goiY: GoiYChoEm[] }) {
  const xong = new Set(phieu.map((p) => p.loai))
  const hienTai = HANH_TRINH.find((c) => !xong.has(c.loai) && !(c.loai === 'E5' && !xong.has('E4')))?.loai
  return (
    <ol className="space-y-2" aria-label="Hành trình bảy chặng">
      {HANH_TRINH.map((c, i) => {
        const trangThai = xong.has(c.loai) ? 'xong' : c.loai === hienTai ? 'dang' : 'chua'
        const rieng = goiY.filter((g) => g.loai_phieu === c.loai)
        return (
          <li key={c.loai} className={`rounded-2xl p-3.5 ring-1 ${trangThai === 'dang' ? 'bg-brand-50 ring-brand-300' : trangThai === 'xong' ? 'bg-emerald-50/60 ring-emerald-200' : 'bg-white ring-slate-200'}`}>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0" aria-hidden>{trangThai === 'xong' ? <CircleCheck size={20} className="text-emerald-600" /> : trangThai === 'dang' ? <CircleDot size={20} className="text-brand-600" /> : c.loai === 'E5' && !xong.has('E4') ? <Lock size={19} className="text-slate-400" /> : <Circle size={20} className="text-slate-400" />}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-bold text-ink">Chặng {i + 1} · {c.ten}
                  <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[11.5px] font-semibold text-ink-soft ring-1 ring-slate-200">{trangThai === 'xong' ? 'Đã xong' : trangThai === 'dang' ? 'Đang làm' : 'Chưa mở'}</span></p>
                <p className="mt-0.5 text-[12.5px] text-ink-soft">{c.tiet} · {c.noi_lam} · {c.hinh_thuc}</p>
                {c.thich_ung && <p className="mt-1 text-[12.5px] text-brand-700">Chặng này có gợi ý riêng cho em dựa trên số liệu em nộp.</p>}
                {rieng.map((g) => (
                  <div key={g.id} className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-white px-3 py-2 text-[13px] ring-1 ring-slate-200">
                    <GitBranch size={15} className="shrink-0 text-brand-600" aria-hidden />
                    <span className="min-w-0 flex-1"><b>Nhánh riêng của em:</b> {thongTinNhanh(g.nhanh)?.ten ?? g.nhanh}</span>
                    <NhanNguon nguon={nguonCuaGoiY(g)} nho />
                    <span className="basis-full text-[12.5px] text-ink-soft">{g.quyet_dinh ? `Em đã chọn: ${TEN_LUA_CHON[g.quyet_dinh.lua_chon]}` : 'Em chưa quyết định với gợi ý này.'}</span>
                  </div>
                ))}
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
