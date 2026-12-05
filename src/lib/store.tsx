import { createContext, useCallback, useContext, useEffect, useState, type ReactNode, type Dispatch } from 'react'

export type ManHinh = 'E' | 'F' | 'H' | 'I' | 'J' | 'L' | 'M' | 'N'

/** Đoạn URL của từng màn, nối sau gốc của cổng: /bai-hoc, /giaovien/tien-do… */
export const DUONG_DAN_MAN: Record<ManHinh, string> = {
  I: 'bai-hoc',
  J: 'tong-quan',
  L: 'tien-do',
  M: 'duyet-bai',
  E: 'cham',
  F: 'lop-hoc',
  N: 'chot-chang',
  H: 'huong-dan',
}

/** Store chỉ giữ trạng thái giao diện. Dữ liệu học tập fetch theo từng tài nguyên, không hydrate cả lớp. */
export interface TrangThaiUng {
  man_hinh: ManHinh
  /** Tăng mỗi lần chọn màn (kể cả màn đang mở): khung dùng làm key để chạm lại tab thì màn về trạng thái đầu. */
  lan: number
  che_do_nghien_cuu: boolean
  toast: { id: number; noi_dung: string } | null
}

export type HanhDong =
  | { kieu: 'DOI_MAN_HINH'; man_hinh: ManHinh }
  | { kieu: 'BAT_CHE_DO_NGHIEN_CUU'; bat: boolean }
  | { kieu: 'TOAST'; noi_dung: string }

interface GiaTri {
  s: TrangThaiUng
  d: Dispatch<HanhDong>
  /** Gốc URL của cổng đang mở, ví dụ /hoc-sinh, /giao-vien, /quan-tri. */
  goc: string
  /** Các màn của cổng, theo thứ tự trên menu; màn đầu là màn mặc định. */
  ds_man: readonly ManHinh[]
}

const Ctx = createContext<GiaTri | null>(null)

function manTuUrl(goc: string, dsMan: readonly ManHinh[]): ManHinh {
  const doan = window.location.pathname.slice(goc.length).replace(/^\/+|\/+$/g, '')
  return dsMan.find((m) => DUONG_DAN_MAN[m] === doan) ?? dsMan[0]
}
const urlCuaMan = (goc: string, man: ManHinh) => `${goc}/${DUONG_DAN_MAN[man]}`

export function AppProvider({ goc, dsMan, children }: { goc: string; dsMan: readonly ManHinh[]; children: ReactNode }) {
  const [s, setS] = useState<TrangThaiUng>(() => ({ man_hinh: manTuUrl(goc, dsMan), lan: 0, che_do_nghien_cuu: false, toast: null }))

  // URL là nguồn của màn đang mở: chuẩn hoá khi vào, đi theo nút Back/Forward của trình duyệt.
  useEffect(() => {
    const url = urlCuaMan(goc, manTuUrl(goc, dsMan))
    if (window.location.pathname !== url) window.history.replaceState({}, '', url + window.location.search)
    const theoUrl = () => setS((s) => ({ ...s, man_hinh: manTuUrl(goc, dsMan) }))
    window.addEventListener('popstate', theoUrl)
    return () => window.removeEventListener('popstate', theoUrl)
  }, [goc, dsMan])

  const d = useCallback((a: HanhDong) => {
    if (a.kieu === 'DOI_MAN_HINH') {
      if (!dsMan.includes(a.man_hinh)) return
      const url = urlCuaMan(goc, a.man_hinh)
      if (window.location.pathname !== url) window.history.pushState({}, '', url)
    }
    setS((s) => {
      switch (a.kieu) {
        case 'DOI_MAN_HINH':
          return { ...s, man_hinh: a.man_hinh, lan: s.lan + 1 }
        case 'BAT_CHE_DO_NGHIEN_CUU':
          return { ...s, che_do_nghien_cuu: a.bat }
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
