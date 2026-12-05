import type { Diem } from '../../data/chot'
import { request } from '../../lib/auth'
import { CHI_BAO, RUBRIC_PHIEN_BAN } from '../../data/rubric'
import type { AnhNop } from '../../data/nv'

/** Bộ 5 trạng thái duy nhất của một ô (học sinh × chỉ báo). Server tính lại từ dữ liệu mỗi lần đọc. */
export type TrangThaiChiBao = 'CHUA_CO_CO_HOI' | 'THIEU_MINH_CHUNG' | 'CHO_GV' | 'DOC_LAP' | 'CO_HO_TRO'
export type BoiCanh = 'DOC_LAP' | 'CO_HO_TRO'

export const TEN_TRANG_THAI: Record<TrangThaiChiBao, { nhan: string; mo_ta: string; tone: 'slate' | 'amber' | 'blue' | 'green' | 'teal' }> = {
  CHUA_CO_CO_HOI: { nhan: 'Chưa tới', mo_ta: 'Em chưa tới hoạt động có minh chứng cho chỉ báo này.', tone: 'slate' },
  THIEU_MINH_CHUNG: { nhan: 'Thiếu minh chứng', mo_ta: 'Đã tới nhiệm vụ này nhưng em chưa nộp bài để chấm.', tone: 'amber' },
  CHO_GV: { nhan: 'Chờ thầy cô chấm', mo_ta: 'Em đã nộp, thầy cô chưa chấm bản mới nhất.', tone: 'blue' },
  DOC_LAP: { nhan: 'Tự làm', mo_ta: 'Lượt làm này em không mở gợi ý nào.', tone: 'green' },
  CO_HO_TRO: { nhan: 'Có hỗ trợ', mo_ta: 'Lượt làm này em có mở gợi ý.', tone: 'teal' },
}
export const TEN_BOI_CANH: Record<BoiCanh, string> = { DOC_LAP: 'Tự làm, không mở gợi ý', CO_HO_TRO: 'Có mở gợi ý của hệ thống' }

export interface MucLichSu { id: string; bai_id: string; muc: 1 | 2 | 3 | 4; boi_canh: BoiCanh | null; li_do: string | null; rubric_ban: string; thoi_diem: string }
export interface OChiBao {
  chi_bao: string; hop_phan: string; ma_nv: string; trang_thai: TrangThaiChiBao; bai_id: string | null
  muc: 1 | 2 | 3 | 4 | null; boi_canh: BoiCanh | null; li_do: string | null; muc_ban_cu: 1 | 2 | 3 | 4 | null; lich_su: MucLichSu[]
}
export interface HoSo { hop_phan: Record<string, string>; chi_bao: OChiBao[] }
export interface BaiCham { id: string; ma_nv: string; du_lieu: Record<string, string | number>; anh: AnhNop[]; thay_the_cho: string | null; so_goi_y: number; thoi_diem: string; quyet_dinh: 'DA_DUYET' | 'CAN_SUA' | null; nhan_xet: string | null }
export interface DuLieuCham extends HoSo { hoc_sinh: { ma: string; ho_ten: string; nhom: string | null }; bai: BaiCham[]; diem?: Diem }

export const layHoSoCuaToi = (): Promise<HoSo> => request('/api/ho-so/cua-toi')
export const layDuLieuCham = (maHs: string): Promise<DuLieuCham> => request(`/api/gv/cham/${encodeURIComponent(maHs)}`)
export const chamChiBao = (bai_id: string, chi_bao: string, muc: number, li_do: string) =>
  request('/api/gv/danh-gia', { method: 'POST', body: JSON.stringify({ bai_id, chi_bao, muc, li_do, rubric_ban: RUBRIC_PHIEN_BAN }) })
export const tenChiBao = (ma: string) => CHI_BAO[ma]?.ten ?? ma

export interface NhiemVu { nhiem_vu_id: string; chi_bao: string; muc_hien_tai: number; thu_tu: number; tieu_de: string; huong_dan: string; noi_lam: 'TREN_LOP' | 'O_NHA'; phut: number; bai_lam?: { id: string; noi_dung: string; thoi_diem: string }[] }
export interface LoTrinh { id: string; trang_thai: 'NHAP' | 'DA_XAC_NHAN'; thoi_diem: string; muc: NhiemVu[] }
export const NOI_LAM_NV = { TREN_LOP: 'Trên lớp', O_NHA: 'Ở nhà' } as const
export const layLoTrinhCuaToi = (): Promise<{ lo_trinh: LoTrinh | null }> => request('/api/lo-trinh/cua-toi')
export const nopBaiLoTrinh = (nhiem_vu_id: string, noi_dung: string, ma_gui: string) =>
  request('/api/lo-trinh/bai-lam', { method: 'POST', body: JSON.stringify({ nhiem_vu_id, noi_dung, ma_gui }) })
export const layLoTrinhGv = (maHs: string): Promise<{ da_xac_nhan: LoTrinh | null; nhap: LoTrinh | null }> => request(`/api/gv/lo-trinh/${encodeURIComponent(maHs)}`)
export const sinhLoTrinh = (maHs: string) => request(`/api/gv/lo-trinh/${encodeURIComponent(maHs)}`, { method: 'POST', body: '{}' })
export const xacNhanLoTrinh = (nhapId: string, bo: string[]) => request(`/api/gv/lo-trinh/${nhapId}/xac-nhan`, { method: 'POST', body: JSON.stringify({ bo }) })
