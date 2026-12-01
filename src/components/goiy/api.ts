import { request } from '../../lib/auth'

export type QuyetDinh = 'GUI' | 'SUA' | 'TU_NOI' | 'BO'

export interface TheGoiY {
  id: string
  ma_hs: string
  nhanh: string
  nguon?: 'LUAT' | 'AI'
  do_chac_chan?: number | null
  thoi_diem: string
  he_thong_thay: string[]
  de_xuat: string
}

export interface ThongKeNhanh {
  nhanh: string
  em_cho: number
  da_quyet: number
  bo: number
  ty_le_bo: number
  canh_bao_bo_nhieu: boolean
}

export type LoaiTin = 'HIEU_ROI' | 'CHUA_HIEU' | 'HOI' | 'TRA_LOI'
export type BuocTraoDoi = 'CHO_EM' | 'CAN_GV' | 'GV_DA_TRA_LOI' | 'EM_HIEU' | 'DA_LAM_LAI'

export interface TinTraoDoi { id: string; vai_tro: 'HOC_SINH' | 'GIAO_VIEN'; loai: LoaiTin; noi_dung: string | null; thoi_diem: string }

export interface GoiYChoEm {
  id: string
  phieu_id: string
  loai_phieu: 'E4' | 'E5'
  nhanh: string
  noi_dung: string
  thoi_diem: string
  nop_lai_luc: string | null
  trao_doi: TinTraoDoi[]
  buoc: BuocTraoDoi
  /** LUAT = hệ thống tự áp luật; AI = mô hình AI đề xuất. Cả hai đều có thể đã qua thầy cô duyệt. */
  nguon?: 'LUAT' | 'AI'
  gv_da_sua?: boolean
  can_cu?: string[]
  quyet_dinh?: QuyetDinhHs | null
}

export type LuaChon = 'DUNG' | 'DIEU_CHINH' | 'KHONG_DUNG' | 'CHUA'
export interface QuyetDinhHs { lua_chon: LuaChon; ly_do_nhanh: string | null; ly_do: string | null; thoi_diem: string; so_lan_doi?: number }
export const TEN_LUA_CHON: Record<LuaChon, string> = { DUNG: 'Dùng', DIEU_CHINH: 'Điều chỉnh', KHONG_DUNG: 'Không dùng', CHUA: 'Chưa quyết định' }
export const LY_DO_NHANH: Record<string, string> = {
  PHU_HOP_DU_LIEU: 'Phù hợp với dữ liệu thử nghiệm', PHU_HOP_YEU_CAU: 'Phù hợp với yêu cầu thiết kế', GIAI_QUYET_KHO_KHAN: 'Giúp giải quyết khó khăn hiện tại',
  KHONG_HOP_VAT_LIEU: 'Không phù hợp với ràng buộc vật liệu', CHUA_DU_MINH_CHUNG: 'Chưa đủ minh chứng', CO_PHUONG_AN_KHAC: 'Em có phương án khác', KHAC: 'Lí do khác',
}
export const luuQuyetDinh = (goiYId: string, b: { lua_chon: LuaChon; ly_do_nhanh?: string; ly_do?: string; ma_gui: string }) =>
  request(`/api/goi-y/${goiYId}/quyet-dinh`, { method: 'POST', body: JSON.stringify(b) })

export interface MucTraoDoiGv extends GoiYChoEm { ma_hs: string; ho_ten: string; tin_cuoi_luc: string }

export const layHangCho = (): Promise<{ so_cho: number; the: TheGoiY[] }> => request('/api/gv/hang-cho')
export const layThongKeNhanh = async (): Promise<ThongKeNhanh[]> => (await request('/api/gv/thong-ke-nhanh')).nhanh
export const duyetGoiY = (id: string, quyet_dinh: QuyetDinh, extra: { noi_dung_sua?: string; ly_do_bo?: string } = {}) =>
  request(`/api/gv/duyet/${id}`, { method: 'POST', body: JSON.stringify({ quyet_dinh, ...extra }) })
export const layGoiYCuaToi = async (): Promise<GoiYChoEm[]> => (await request('/api/goi-y/cua-toi')).goi_y

export const layTraoDoiLop = (): Promise<{ dem: Record<BuocTraoDoi, number>; muc: MucTraoDoiGv[] }> => request('/api/gv/trao-doi')

/** ma_gui sinh một lần cho mỗi lần bấm gửi; bấm lại khi mất mạng dùng lại mã cũ nên không tạo tin trùng. */
export const taoMaGui = (): string => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`)
export const guiTraoDoi = (goiYId: string, loai: LoaiTin, noi_dung: string | undefined, ma_gui: string): Promise<{ tin: TinTraoDoi; trung: boolean }> =>
  request(`/api/goi-y/${goiYId}/trao-doi`, { method: 'POST', body: JSON.stringify({ loai, noi_dung, ma_gui }) })
