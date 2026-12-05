/* G14 — chốt chặng, điểm theo chặng, nhánh lộ trình. Luật thật ở máy chủ (server/src/luat-chot.mjs); ở đây chỉ kiểu dữ liệu và gọi API. */
import { request } from '../lib/auth'

export type Nhanh = 'CUNG_CO' | 'CHUAN' | 'MO_RONG'
export type Chot = 'NHANH' | 'C1' | 'C2' | 'C3' | 'CUOI'
export type LoaiGiaThuyet = 'LUONG_GIAY' | 'HINH_DANG' | 'CHUA_RO'

export const TEN_NHANH: Record<Nhanh, string> = { CUNG_CO: 'Củng cố', CHUAN: 'Chuẩn', MO_RONG: 'Mở rộng' }
export const MAU_NHANH: Record<Nhanh, string> = {
  CUNG_CO: 'bg-amber-50 text-amber-900 ring-amber-300',
  CHUAN: 'bg-sky-50 text-sky-900 ring-sky-300',
  MO_RONG: 'bg-emerald-50 text-emerald-900 ring-emerald-300',
}

export interface ChiBaoDiem { chi_bao: string; muc: number | null; boi_canh: 'DOC_LAP' | 'CO_HO_TRO' | null; diem: number | null }
export interface ChangDiem { so: number; ten: string; chot: Chot; chi_bao: ChiBaoDiem[]; so_da_cham: number; du: boolean; tong_muc: number; dtb: number | null; diem: number; toi_da: number; luy_ke: number }
export interface Diem { chang: ChangDiem[]; luy_ke: number; so_da_cham: number; du: boolean; diem_chu_de: number | null }

export interface BaiBu { chi_bao: string; muc: number; nhiem_vu_id: string; tieu_de: string; phut: number; noi_lam: 'TREN_LOP' | 'O_NHA' }
export interface GoiY { nhanh: Nhanh | null; ly_do: string[]; bai_bu?: BaiBu[]; co?: 'CHAC_MA_SAI' | null; du_du_lieu: boolean }
export interface QuyetDinh { id: string; chot: Chot; nhanh_goi_y: Nhanh | null; nhanh_gv: Nhanh; li_do: string | null; bai_bu: BaiBu[]; luat_phien_ban: string; thoi_diem: string }
export interface ChotNhanhEm { tu_kiem: { so_dung: number; tong: number } | null; gia_thuyet: string | null; gia_thuyet_sau: string | null; tu_tin: number | null; loai_gia_thuyet: LoaiGiaThuyet | null }
export interface EmTrongChot { ma: string; ho_ten: string; nhom: string | null; goi_y: GoiY; quyet_dinh: QuyetDinh | null; chang: ChangDiem | null; luy_ke: number; diem_chu_de: number | null; chot_nhanh: ChotNhanhEm | null }
export interface DuLieuChot {
  chot: Chot; ten_chot: string; lop: { id: string; ten: string; che_do: 'THUC_NGHIEM' | 'DOI_CHUNG' }; ap_dung: boolean; chang_da_mo: number[]
  luat: { phien_ban: string; nguong: { cung_co_duoi: number; mo_rong_tu: number; mo_rong_muc_toi_thieu: number; mo_rong_so_tu_lam: number }; chot: { ma: Chot; ten: string }[]; loai_gia_thuyet: Record<LoaiGiaThuyet, string> }
  hoc_sinh: EmTrongChot[]
}

export const layChot = (chot: Chot): Promise<DuLieuChot> => request(`/api/gv/chot?chot=${chot}`)
export const ghiChot = (chot: Chot, quyet_dinh: { ma_hs: string; nhanh: Nhanh; li_do?: string }[]): Promise<{ so_ghi: number; so_giu_nguyen: number }> =>
  request('/api/gv/chot', { method: 'POST', body: JSON.stringify({ chot, quyet_dinh }) })
export const moChangChoLop = (chang: number): Promise<{ da_mo: boolean; chang: number }> =>
  request('/api/gv/chot/mo-chang', { method: 'POST', body: JSON.stringify({ chang }) })
export const ganNhanGiaThuyet = (ma_hs: string, loai: LoaiGiaThuyet): Promise<{ goi_y: GoiY }> =>
  request('/api/gv/chot/nhan-gia-thuyet', { method: 'POST', body: JSON.stringify({ ma_hs, loai }) })

/** Điểm học sinh được xem (chỉ chặng đã chốt; không có tên nhánh). */
export interface DiemCongBo { chang: { so: number; ten: string; diem: number; toi_da: number; chi_bao: { chi_bao: string; muc: number | null }[] }[]; luy_ke: number; so_chang: number; diem_chu_de: number | null }

export const so = (x: number | null | undefined, k = 2) => (x === null || x === undefined ? '—' : x.toFixed(k).replace('.', ','))
