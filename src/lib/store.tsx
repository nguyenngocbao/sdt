import { createContext, useCallback, useContext, useEffect, useState, type ReactNode, type Dispatch } from 'react'

export type ManHinh = 'F' | 'H' | 'I' | 'J' | 'L' | 'O' | 'P' | 'T'

/** Màn nằm trong một lớp (cổng giáo viên): có menu riêng của lớp và đầu trang "← Tất cả lớp". */
export const MAN_TRONG_LOP: readonly ManHinh[] = ['O', 'P', 'L', 'F']

/** Đoạn URL của từng màn, nối sau gốc của cổng: /bai-hoc, /giaovien/lop/bai-hoc… */
export const DUONG_DAN_MAN: Record<ManHinh, string> = {
  I: 'bai-hoc',
  J: 'ket-qua',
  T: 'trang-chu',
  O: 'lop',
  P: 'lop/bai-hoc',
  L: 'lop/hoc-sinh',
  F: 'lop/cai-dat',
  H: 'huong-dan',
}

/** Đường dẫn cũ của cổng giáo viên (G19 trở về trước) vẫn mở đúng nơi mới. */
const BI_DANH: Record<string, { man: ManHinh; tham_so?: Record<string, string> }> = {
  'tien-do': { man: 'L' },
  'hoc-sinh': { man: 'L' },
  'duyet-bai': { man: 'P' },
  cham: { man: 'P' },
  'can-xu-ly': { man: 'P' },
  'lo-trinh': { man: 'P' },
  'chot-chang': { man: 'P' },
  'hom-nay': { man: 'O' },
  'lop-hoc': { man: 'F' },
  'cai-dat-lop': { man: 'F' },
  'lop-cua-toi': { man: 'T' },
  'tong-quan': { man: 'J' },
}

/** Tham số trên URL của màn đang mở (?em=…&tab=…). Màn đọc khi dựng; đổi tham số bằng ganThamSo. */
export const thamSo = () => new URLSearchParams(window.location.search)

/** Ghi tham số lên URL mà không dựng lại màn; null là xoá. push = true để nút Back quay về trạng thái trước. */
export function ganThamSo(p: Record<string, string | null>, push = false) {
  const q = thamSo()
  for (const [k, v] of Object.entries(p)) { if (v === null) q.delete(k); else q.set(k, v) }
  const url = window.location.pathname + (q.size ? `?${q}` : '')
  if (push) window.history.pushState({}, '', url); else window.history.replaceState({}, '', url)
}

/** Store chỉ giữ trạng thái giao diện. Dữ liệu học tập fetch theo từng tài nguyên, không hydrate cả lớp. */
export interface TrangThaiUng {
  man_hinh: ManHinh
  /** Tăng mỗi lần chọn màn (kể cả màn đang mở): khung dùng làm key để chạm lại tab thì màn về trạng thái đầu. */
  lan: number
  che_do_nghien_cuu: boolean
  toast: { id: number; noi_dung: string } | null
  /** Cổng học sinh: màn đang chiếm cả khung. 'khao_sat' ẩn thanh tab đáy; 'lam_bai' ẩn cả thanh logo và thanh tab. */
  toan_man: 'khao_sat' | 'lam_bai' | null
}

export type HanhDong =
  | { kieu: 'DOI_MAN_HINH'; man_hinh: ManHinh; tham_so?: Record<string, string> }
  | { kieu: 'BAT_CHE_DO_NGHIEN_CUU'; bat: boolean }
  | { kieu: 'TOAST'; noi_dung: string }
  | { kieu: 'TOAN_MAN'; che_do: 'khao_sat' | 'lam_bai' | null }

interface GiaTri {
  s: TrangThaiUng
  d: Dispatch<HanhDong>
  /** Gốc URL của cổng đang mở, ví dụ /hoc-sinh, /giao-vien, /quan-tri. */
  goc: string
  /** Các màn của cổng, theo thứ tự trên menu; màn đầu là màn mặc định. */
  ds_man: readonly ManHinh[]
}

const Ctx = createContext<GiaTri | null>(null)

const doanUrl = (goc: string) => window.location.pathname.slice(goc.length).replace(/^\/+|\/+$/g, '')
function manTuUrl(goc: string, dsMan: readonly ManHinh[]): ManHinh {
  const doan = doanUrl(goc)
  const bd = BI_DANH[doan]
  return dsMan.find((m) => DUONG_DAN_MAN[m] === doan) ?? (bd && dsMan.includes(bd.man) ? bd.man : dsMan[0])
}
const urlCuaMan = (goc: string, man: ManHinh) => `${goc}/${DUONG_DAN_MAN[man]}`

export function AppProvider({ goc, dsMan, children }: { goc: string; dsMan: readonly ManHinh[]; children: ReactNode }) {
  const [s, setS] = useState<TrangThaiUng>(() => ({ man_hinh: manTuUrl(goc, dsMan), lan: 0, che_do_nghien_cuu: false, toast: null, toan_man: null }))

  // URL là nguồn của màn đang mở: chuẩn hoá khi vào, đi theo nút Back/Forward của trình duyệt.
  useEffect(() => {
    const url = urlCuaMan(goc, manTuUrl(goc, dsMan))
    if (window.location.pathname !== url) {
      const q = thamSo()
      for (const [k, v] of Object.entries(BI_DANH[doanUrl(goc)]?.tham_so ?? {})) q.set(k, v)
      window.history.replaceState({}, '', url + (q.size ? `?${q}` : ''))
    }
    // Back/Forward: dựng lại màn để màn đọc lại tham số trên URL.
    const theoUrl = () => setS((s) => ({ ...s, man_hinh: manTuUrl(goc, dsMan), lan: s.lan + 1 }))
    window.addEventListener('popstate', theoUrl)
    return () => window.removeEventListener('popstate', theoUrl)
  }, [goc, dsMan])

  const d = useCallback((a: HanhDong) => {
    if (a.kieu === 'DOI_MAN_HINH') {
      if (!dsMan.includes(a.man_hinh)) return
      const q = new URLSearchParams(a.tham_so ?? {})
      const url = urlCuaMan(goc, a.man_hinh) + (q.size ? `?${q}` : '')
      if (window.location.pathname + window.location.search !== url) window.history.pushState({}, '', url)
    }
    setS((s) => {
      switch (a.kieu) {
        case 'DOI_MAN_HINH':
          return { ...s, man_hinh: a.man_hinh, lan: s.lan + 1, toan_man: null }
        case 'BAT_CHE_DO_NGHIEN_CUU':
          return { ...s, che_do_nghien_cuu: a.bat }
        case 'TOAN_MAN':
          return s.toan_man === a.che_do ? s : { ...s, toan_man: a.che_do }
        case 'TOAST':
          return { ...s, toast: { id: (s.toast?.id ?? 0) + 1, noi_dung: a.noi_dung } }
      }
    })
  }, [goc, dsMan])
  return <Ctx.Provider value={{ s, d, goc, ds_man: dsMan }}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp phải nằm trong AppProvider')
  return v
}
