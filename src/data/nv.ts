import { request } from '../lib/auth'

/* Kiểu và lời gọi API cho lớp 12 nhiệm vụ (G10). Danh mục NV lấy từ máy chủ, giao diện dựng biểu mẫu từ đó. */

export type KieuTruong = 'van_ban' | 'so' | 'chon' | 'anh'
export interface TruongNv { khoa: string; nhan: string; loai: KieuTruong; toi_da?: number; min?: number; max?: number; lua_chon?: string[]; toi_da_anh?: number; tuy_chon?: boolean; chung?: boolean }
export interface NvDanhMuc { ma: string; ten: string; vong: 1 | 2; noi_lam: 'Ở nhà' | 'Trên lớp'; hop_phan: 'A' | 'B' | 'C' | 'D'; phut: number; nhom: boolean; can_gv_duyet: boolean; mo_ta: string; truong: TruongNv[]; goi_y: string[] }
export type TrangThaiNv = 'CHUA_NOP' | 'DA_NOP' | 'CHO_DUYET' | 'DA_DUYET' | 'CAN_SUA'
export type MucHoTro = 'NHIEU' | 'VUA' | 'IT'

export interface DongTienDo { ma: string; trang_thai: TrangThaiNv; bai_id: string | null; ho_tro: 'TU_LAM' | 'CO_HO_TRO' | null; so_lan_nop: number; nhan_xet: string | null; thoi_gian_giay: number | null }
export interface KhaoSatDaLam { phien_ban: string; diem: Record<string, number>; muc_ho_tro_ban_dau: MucHoTro; thoi_diem: string }
export interface TienDo { nv: DongTienDo[]; khao_sat: KhaoSatDaLam | null; muc_ho_tro: { muc: MucHoTro; ly_do: string[] }; nhom: string | null }
export interface AnhNop { khoa: string; data_url: string }
export interface BaiNop { id: string; ma_nv: string; du_lieu: Record<string, string | number>; anh: AnhNop[]; thoi_diem: string; so_goi_y: number; quyet_dinh: 'DA_DUYET' | 'CAN_SUA' | null; nhan_xet: string | null }
export interface ChiTietNv {
  nv: NvDanhMuc; trang_thai: TrangThaiNv; bai_nop: BaiNop | null; nhom: string | null; nhom_chung: { du_lieu: Record<string, string | number>; anh: AnhNop[] } | null
  goi_y: { bat: boolean; muc: MucHoTro; sau_phut: number; da_xin: number; bat_dau: string | null; toi_da: number }
}
export interface KhaoSatDe { phien_ban: string; cau: { id: string; thang: string; nd: string }[]; thang_con: Record<string, string>; thang_diem: { min: number; max: number; nhan_min: string; nhan_max: string }; da_lam?: KhaoSatDaLam | null }
export interface TongQuan {
  truc: { ma: string; ten: string; tien_do: number; muc_gv: number | null; so_chi_bao_cham: number }[]
  khao_sat: KhaoSatDaLam | null; muc_ho_tro: { muc: MucHoTro; ly_do: string[] }
  tien_do: { da_nop: number; tong: number; cho_duyet: number }
  ho_tro: { tu_lam: number; co_ho_tro: number; ti_le_ho_tro: number }
  canh_bao: { loai: string; muc: 'nhac' | 'can_lam'; ma_nv?: string; noi_dung: string }[]
  can_cai_thien: { chi_bao: string; muc: number; li_do: string | null }[]
  viec_tiep: string | null
}

export const layDanhMuc = (): Promise<{ nv: NvDanhMuc[]; hop_phan: Record<string, string> }> => request('/api/nv/danh-muc')
export const layTienDo = (): Promise<TienDo> => request('/api/nv/cua-toi')
export const layChiTietNv = (ma: string): Promise<ChiTietNv> => request(`/api/nv/${ma}`)
export const batDauNv = (ma: string) => request(`/api/nv/${ma}/bat-dau`, { method: 'POST', body: '{}' })
export const xinGoiY = (ma: string): Promise<{ noi_dung: string; thu_tu: number }> => request(`/api/nv/${ma}/goi-y`, { method: 'POST', body: JSON.stringify({ da_thu: true }) })
export const nopNv = (ma: string, du_lieu: Record<string, unknown>, anh: Record<string, string[]>, ma_gui: string) =>
  request(`/api/nv/${ma}/nop`, { method: 'POST', body: JSON.stringify({ du_lieu, anh, ma_gui }) })
export const layKhaoSat = (): Promise<KhaoSatDe> => request('/api/khao-sat')
export const nopKhaoSat = (tra_loi: Record<string, number>) => request('/api/khao-sat', { method: 'POST', body: JSON.stringify({ tra_loi }) })
export const layTongQuan = (): Promise<TongQuan> => request('/api/tong-quan/cua-toi')

/* Giáo viên */
export interface HsTienDo { ma: string; ho_ten: string; nhom: string | null; nv: DongTienDo[]; khao_sat: { muc: MucHoTro } | null }
export const layTienDoLop = (): Promise<{ nv: { ma: string; ten: string; can_gv_duyet: boolean }[]; hoc_sinh: HsTienDo[] }> => request('/api/gv/nv/tien-do')
export interface BaiChoDuyet { id: string; ma_hs: string; ho_ten: string; nhom: string | null; ma_nv: string; du_lieu: Record<string, string | number>; anh: AnhNop[]; thoi_diem: string; thay_the_cho: string | null }
export const layHangChoDuyet = (): Promise<{ hang: BaiChoDuyet[] }> => request('/api/gv/nv/hang-cho')
export const duyetBai = (id: string, quyet_dinh: 'DA_DUYET' | 'CAN_SUA', nhan_xet: string) => request(`/api/gv/nv/${id}/duyet`, { method: 'POST', body: JSON.stringify({ quyet_dinh, nhan_xet }) })
export const datNhom = (ma_hs: string, nhom: string | null) => request('/api/gv/nhom', { method: 'POST', body: JSON.stringify({ ma_hs, nhom }) })
export const layChiTietEm = (ma: string): Promise<{ hoc_sinh: { ma: string; ho_ten: string; nhom: string | null }; tien_do: TienDo; bai: { ma: string; bai_nop: BaiNop }[]; tong_quan: TongQuan }> => request(`/api/gv/nv/hoc-sinh/${encodeURIComponent(ma)}`)

export const TEN_TRANG_THAI_NV: Record<TrangThaiNv, { nhan: string; tone: 'slate' | 'green' | 'blue' | 'amber' | 'teal' }> = {
  CHUA_NOP: { nhan: 'Chưa làm', tone: 'slate' }, DA_NOP: { nhan: 'Đã nộp', tone: 'green' }, CHO_DUYET: { nhan: 'Chờ cô duyệt', tone: 'blue' },
  DA_DUYET: { nhan: 'Cô đã duyệt', tone: 'green' }, CAN_SUA: { nhan: 'Cần sửa', tone: 'amber' },
}
export const TEN_MUC_HO_TRO: Record<MucHoTro, string> = { NHIEU: 'Gợi ý mở sớm', VUA: 'Gợi ý mở vừa phải', IT: 'Gợi ý mở muộn' }

/** Thu nhỏ ảnh trước khi gửi: cạnh dài tối đa 1000 px, JPEG chất lượng 0,8. */
export function thuNhoAnh(file: File): Promise<string> {
  return new Promise((ok, loi) => {
    const url = URL.createObjectURL(file); const img = new Image()
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.width, img.height))
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url)
      ok(c.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => { URL.revokeObjectURL(url); loi(new Error('Không đọc được ảnh.')) }
    img.src = url
  })
}
