import { request } from '../../lib/auth'
import { CHI_BAO, RUBRIC_PHIEN_BAN } from '../../data/rubric'
import type { QuyetDinhHs } from '../goiy/api'

/** Bộ 5 trạng thái duy nhất của một ô (học sinh × chỉ báo). Server tính lại từ dữ liệu mỗi lần đọc. */
export type TrangThaiChiBao = 'CHUA_CO_CO_HOI' | 'THIEU_MINH_CHUNG' | 'CHO_GV' | 'DOC_LAP' | 'CO_HO_TRO'
export type BoiCanh = 'DOC_LAP' | 'CO_HO_TRO_LUAT' | 'CO_HO_TRO_AI' | 'CO_HO_TRO_GV' | 'CO_HO_TRO_NHIEU'

export const TEN_TRANG_THAI: Record<TrangThaiChiBao, { nhan: string; mo_ta: string; tone: 'slate' | 'amber' | 'blue' | 'green' | 'teal' }> = {
  CHUA_CO_CO_HOI: { nhan: 'Chưa tới', mo_ta: 'Em chưa tới hoạt động có minh chứng cho chỉ báo này.', tone: 'slate' },
  THIEU_MINH_CHUNG: { nhan: 'Thiếu minh chứng', mo_ta: 'Đã tới hoạt động nhưng chưa có phiếu của em để chấm.', tone: 'amber' },
  CHO_GV: { nhan: 'Chờ thầy cô chấm', mo_ta: 'Em đã nộp, thầy cô chưa chấm bản mới nhất.', tone: 'blue' },
  DOC_LAP: { nhan: 'Tự làm', mo_ta: 'Bài này làm khi chưa nhận gợi ý nào cho phiếu cùng loại.', tone: 'green' },
  CO_HO_TRO: { nhan: 'Có hỗ trợ', mo_ta: 'Bài này làm sau khi em nhận gợi ý cho phiếu cùng loại.', tone: 'teal' },
}
export const TEN_BOI_CANH: Record<BoiCanh, string> = {
  DOC_LAP: 'Tự làm, chưa nhận gợi ý',
  CO_HO_TRO_LUAT: 'Có gợi ý từ hệ thống (theo luật)',
  CO_HO_TRO_AI: 'Có gợi ý từ AI (thầy cô đã duyệt)',
  CO_HO_TRO_GV: 'Có gợi ý do thầy cô sửa hoặc viết',
  CO_HO_TRO_NHIEU: 'Có gợi ý từ nhiều nguồn',
}

export interface MucLichSu { id: string; phieu_id: string; muc: 1 | 2 | 3 | 4; boi_canh: BoiCanh | null; li_do: string | null; rubric_ban: string; thoi_diem: string }
export interface OChiBao {
  chi_bao: string; hop_phan: string; loai_phieu: string; trang_thai: TrangThaiChiBao; phieu_id: string | null
  muc: 1 | 2 | 3 | 4 | null; boi_canh: BoiCanh | null; li_do: string | null; muc_ban_cu: 1 | 2 | 3 | 4 | null; lich_su: MucLichSu[]
}
export interface HoSo { hop_phan: Record<string, string>; chi_bao: OChiBao[]; bao_cao?: BaoCaoEm }
export interface PhieuCham { id: string; loai: string; chang: number; noi_dung: Record<string, unknown>; thay_the_cho: string | null; nhap_ho: boolean; thoi_diem: string }
export interface GoiYCham { id: string; phieu_id: string; loai_phieu: string; nhanh: string; nguon: 'LUAT' | 'AI'; noi_dung: string; gv_da_sua: boolean; thoi_diem: string; quyet_dinh: QuyetDinhHs | null }
export interface DuLieuCham extends HoSo { phieu: PhieuCham[]; goi_y: GoiYCham[] }

export const layHoSoCuaToi = (): Promise<HoSo> => request('/api/ho-so/cua-toi')
export const layDuLieuCham = (maHs: string): Promise<DuLieuCham> => request(`/api/gv/cham/${encodeURIComponent(maHs)}`)
export const chamChiBao = (phieu_id: string, chi_bao: string, muc: number, li_do: string) =>
  request('/api/gv/danh-gia', { method: 'POST', body: JSON.stringify({ phieu_id, chi_bao, muc, li_do, rubric_ban: RUBRIC_PHIEN_BAN }) })
export const tenChiBao = (ma: string) => CHI_BAO[ma]?.ten ?? ma

export interface BaoCaoEm {
  tong: number; da_nop: number; tu_lam: number; co_ho_tro: number
  theo_nguon: { luat: number; ai: number; gv: number }
  phieu: { loai: string; da_nop: boolean; boi_canh: BoiCanh | null }[]
}
export interface BaoCaoLop { hoc_sinh: (BaoCaoEm & { ma: string; ho_ten: string })[]; tong_lop: { so_em: number; phieu_da_nop: number; tu_lam: number; co_ho_tro: number } }
export const layBaoCaoLop = (): Promise<BaoCaoLop> => request('/api/gv/bao-cao-lop')

export interface NhiemVu { nhiem_vu_id: string; chi_bao: string; muc_hien_tai: number; thu_tu: number; tieu_de: string; huong_dan: string; noi_lam: 'TREN_LOP' | 'O_NHA'; phut: number; bai_lam?: { id: string; noi_dung: string; thoi_diem: string }[] }
export interface LoTrinh { id: string; trang_thai: 'NHAP' | 'DA_XAC_NHAN'; thoi_diem: string; muc: NhiemVu[] }
export const NOI_LAM_NV = { TREN_LOP: 'Trên lớp', O_NHA: 'Ở nhà' } as const
export const layLoTrinhCuaToi = (): Promise<{ lo_trinh: LoTrinh | null }> => request('/api/lo-trinh/cua-toi')
export const nopBaiLoTrinh = (nhiem_vu_id: string, noi_dung: string, ma_gui: string) =>
  request('/api/lo-trinh/bai-lam', { method: 'POST', body: JSON.stringify({ nhiem_vu_id, noi_dung, ma_gui }) })
export const layLoTrinhGv = (maHs: string): Promise<{ da_xac_nhan: LoTrinh | null; nhap: LoTrinh | null }> => request(`/api/gv/lo-trinh/${encodeURIComponent(maHs)}`)
export const sinhLoTrinh = (maHs: string) => request(`/api/gv/lo-trinh/${encodeURIComponent(maHs)}`, { method: 'POST', body: '{}' })
export const xacNhanLoTrinh = (nhapId: string, bo: string[]) => request(`/api/gv/lo-trinh/${nhapId}/xac-nhan`, { method: 'POST', body: JSON.stringify({ bo }) })
