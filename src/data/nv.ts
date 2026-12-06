import { request } from '../lib/auth'

/* Kiểu và lời gọi API cho lớp 12 nhiệm vụ (G10). Danh mục NV lấy từ máy chủ, giao diện dựng biểu mẫu từ đó. */

export type KieuTruong = 'van_ban' | 'so' | 'chon' | 'anh' | 'bang'
export interface CotBang { khoa: string; nhan: string; loai: 'so' | 'chon' | 'van_ban'; max?: number; lua_chon?: string[]; tuy_chon?: boolean }
export interface TruongNv { khoa: string; nhan: string; loai: KieuTruong; kieu?: 'radio' | 'tich' | 'thang' | 'muc' | 'the'; toi_da?: number; dong?: number; goi?: string; min?: number; max?: number; lua_chon?: string[]; toi_da_anh?: number; tuy_chon?: boolean; ve?: boolean; cot?: CotBang[]; canh_bao_tren?: number; tu_kiem?: boolean; nhom?: string; neu?: { khoa: string; bang?: string; khac?: string } }
export type Khoi =
  | ({ k: 'truong' } & TruongNv)
  | { k: 'chu'; nd: string } | { k: 'nhac'; nd: string; tone: 'xanh' | 'vang' | 'do' | 'tim' } | { k: 'hinh'; ten: string[] } | { k: 'video'; nguon: string | null; mo_ta: string }
  | { k: 'xem'; nhan: string; ma: string | null; khoa: string[] } | { k: 'ai'; nhan: string }
  | { k: 'ban_hoc'; o: [string, string][]; rubric?: boolean }
  | { k: 'goi_mo' | 'ket_qua_tu_kiem' | 'chot' | 'hai_du_doan' | 'gop_y_nhan' | 'so_sanh_lan' | 'tong_hop' | 'de_xuat' | 'phan_hoi_gv' }
export interface Man { buoc: number; tieu_de: string; nut: string; khoi: Khoi[]; khoa?: boolean; nop?: boolean; chan?: string; phut?: string; ai?: boolean; gui_gop_y?: boolean; can_chot?: boolean }
export interface NvDanhMuc { ma: string; ten: string; vong: 1 | 2; noi_lam: 'Ở nhà' | 'Trên lớp'; hop_phan: 'A' | 'B' | 'C' | 'D'; phut: number; nhom: boolean; can_gv_duyet: boolean; can_truoc?: string; ai: string; dung_lau?: boolean; mo_ta: string; buoc: string[]; man: Man[]; truong: TruongNv[]; goi_y: string[] }
export type GiaTri = string | number | Record<string, string | number>[]
export type DuLieu = Record<string, GiaTri>
export type Anh = Record<string, string[]>
export type TrangThaiNv = 'CHUA_NOP' | 'DA_NOP' | 'CHO_DUYET' | 'DA_DUYET' | 'CAN_SUA'
export type MucHoTro = 'NHIEU' | 'VUA' | 'IT'

export interface DongTienDo { chang: number; hien: boolean; lop_mo: boolean; chua_mo_chang: boolean; dang_lam: boolean; chua_mo: boolean; so_goi_y: number; ma: string; trang_thai: TrangThaiNv; bai_id: string | null; ho_tro: 'TU_LAM' | 'CO_HO_TRO' | null; so_lan_nop: number; nhan_xet: string | null; thoi_gian_giay: number | null }
export interface KhaoSatDaLam { phien_ban: string; diem: Record<string, number>; muc_ho_tro_ban_dau: MucHoTro; thoi_diem: string }
export interface ChangCuaEm { so: number; ten: string; nv: string[]; mo: boolean; nguon: 'MAC_DINH' | 'CHOT' | 'LOP' | null }
/** Học sinh chỉ nhận nhiệm vụ em thấy được và không nhận `chang` (G17); giáo viên nhận đủ. */
export interface TienDo { nv: DongTienDo[]; chang?: ChangCuaEm[]; khao_sat: KhaoSatDaLam | null; muc_ho_tro: { muc: MucHoTro; ly_do: string[] }; nhom: string | null; goi_y_bat: boolean }
export interface AnhNop { khoa: string; data_url: string }
export interface BaiNop { id: string; ma_nv: string; du_lieu: DuLieu; anh: AnhNop[]; thoi_diem: string; so_goi_y: number; quyet_dinh: 'DA_DUYET' | 'CAN_SUA' | null; nhan_xet: string | null }
export interface Moc { man: number; du_lieu: DuLieu; anh: AnhNop[]; thoi_diem: string; ma_nv?: string }
export interface TuKiem { so_dung: number; tong: number; cau: { khoa: string; cau: string; dung: boolean; goi_y: string | null }[] }
export interface ChiTietNv {
  nv: NvDanhMuc; trang_thai: TrangThaiNv; bai_nop: BaiNop | null
  nhap: { man: number; du_lieu: DuLieu; anh: Anh } | null; moc: Moc[]
  lien_quan: Record<string, { du_lieu: DuLieu; anh: AnhNop[] } | null>
  chua_mo: string | null; tu_kiem: TuKiem | null; goi_mo: { vuong: string | null; cau: string } | null
  de_xuat: { chon: string; li_do: string } | null
  ban_hoc: { san_pham: { du_lieu: DuLieu; anh: AnhNop[] }; da_gui: Record<string, string> | null } | null
  gop_y: Record<string, string>[]; cong_bo: { ket_luan: string; du_doan: { mau: string; li_do: string }[] } | null
  goi_y: { bat: boolean; muc: MucHoTro; sau_phut: number; da_xin: number; bat_dau: string | null; toi_da: number }
}
export interface KhaoSatDe { phien_ban: string; cau: { id: string; thang: string; nd: string; dap_an: string[] }[]; thang_con: Record<string, string>; da_lam?: KhaoSatDaLam | null }
export interface TongQuan {
  truc: { ma: string; ten: string; ti_le_ai: number | null; tien_do: number; muc_gv: number | null; so_chi_bao_cham: number }[]
  khao_sat: KhaoSatDaLam | null; muc_ho_tro: { muc: MucHoTro; ly_do: string[] }
  tien_do: { da_nop: number; tong: number; cho_duyet: number }
  ho_tro: { tu_lam: number; co_ho_tro: number; ti_le_ho_tro: number }
  canh_bao: { loai: string; muc: 'nhac' | 'can_lam'; ma_nv?: string; noi_dung: string }[]
  can_cai_thien: { chi_bao: string; muc: number; li_do: string | null }[]
  viec_tiep: string | null
  /** Chỉ có ở /api/tong-quan/cua-toi: điểm các chặng thầy cô đã chốt. */
  diem?: DiemCongBo
}

import type { DiemCongBo } from './chot'

export const layDanhMuc = (): Promise<{ nv: NvDanhMuc[]; hop_phan: Record<string, string> }> => request('/api/nv/danh-muc')
export const layTienDo = (): Promise<TienDo> => request('/api/nv/cua-toi')
export const layChiTietNv = (ma: string): Promise<ChiTietNv> => request(`/api/nv/${ma}`)
export const batDauNv = (ma: string) => request(`/api/nv/${ma}/bat-dau`, { method: 'POST', body: '{}' })
export const xinGoiY = (ma: string): Promise<{ noi_dung: string; thu_tu: number }> => request(`/api/nv/${ma}/goi-y`, { method: 'POST', body: '{}' })
export const nopNv = (ma: string, du_lieu: Record<string, unknown>, anh: Record<string, string[]>, ma_gui: string) =>
  request(`/api/nv/${ma}/nop`, { method: 'POST', body: JSON.stringify({ du_lieu, anh, ma_gui }) })
export const luuNhap = (ma: string, man: number, du_lieu: DuLieu, anh: Anh) => request(`/api/nv/${ma}/nhap`, { method: 'PUT', body: JSON.stringify({ man, du_lieu, anh }) })
export const luuMoc = (ma: string, man: number, du_lieu: DuLieu, anh: Anh) => request(`/api/nv/${ma}/moc`, { method: 'POST', body: JSON.stringify({ man, du_lieu, anh }) })
export const guiGopY = (ma: string, noi_dung: Record<string, string>) => request(`/api/nv/${ma}/gop-y`, { method: 'POST', body: JSON.stringify({ noi_dung }) })
export const layCongBo = (): Promise<{ du_doan: { ma_hs: string; ho_ten: string; mau: string; li_do: string }[]; cong_bo: { noi_dung: { ket_luan: string; du_doan: { mau: string; li_do: string }[] } } | null }> => request('/api/gv/cong-bo')
export const congBo = (ket_luan: string, du_doan: { mau: string; li_do: string }[]) => request('/api/gv/cong-bo', { method: 'POST', body: JSON.stringify({ ket_luan, du_doan }) })
export const layKhaoSat = (): Promise<KhaoSatDe> => request('/api/khao-sat')
export const nopKhaoSat = (tra_loi: Record<string, number>) => request('/api/khao-sat', { method: 'POST', body: JSON.stringify({ tra_loi }) })
export const layTongQuan = (): Promise<TongQuan> => request('/api/tong-quan/cua-toi')

/* Giáo viên */
export interface HsTienDo { ma: string; ho_ten: string; nhom: string | null; nv: DongTienDo[]; khao_sat: { muc: MucHoTro } | null }
export const layTienDoLop = (): Promise<{ nv: { ma: string; ten: string; can_gv_duyet: boolean; mo: boolean }[]; hoc_sinh: HsTienDo[] }> => request('/api/gv/nv/tien-do')
/** G17: giáo viên mở từng nhiệm vụ cho lớp đang chọn. */
export interface BaiMo { ma: string; ten: string; noi_lam: string; phut: number; can_gv_duyet: boolean; chang: number | null; mo: boolean; thoi_diem: string | null; so_hs: number; so_thay: number; so_da_nop: number }
export type MaChot = 'NHANH' | 'C1' | 'C2' | 'C3' | 'CUOI'
/** Một chốt của lớp: đã chốt bao nhiêu em, bao nhiêu em đã nộp nhiệm vụ mốc mà chưa được chốt. */
export interface ChotLop { chot: MaChot; ten: string; nv_moc: string; so_da_chot: number; so_toi_luc: number }
export interface ChangLop { so: number; ten: string; nv: string[]; chot: MaChot; mo_ca_lop: boolean; so_em_mo: number }
export interface LopTt { id: string; ten: string; che_do: 'THUC_NGHIEM' | 'DOI_CHUNG' }
export interface DuLieuMoBai { bai: BaiMo[]; tiep: string | null; so_dang_mo: number; lop: LopTt | null; si_so: number; chang: ChangLop[]; ap_dung_chot: boolean; chot: ChotLop[] }
export const layMoBai = (): Promise<DuLieuMoBai> => request('/api/gv/mo-bai')

/** G19 — việc cần làm ở lớp đang chọn (trang Hôm nay, hàng chờ chấm, số đếm trên menu). */
export interface ViecCanLam {
  lop: LopTt; si_so: number
  cho_duyet: { id: string; ma_hs: string; ho_ten: string; ma_nv: string; thoi_diem: string; nop_lai: boolean }[]
  cho_cham: { ma_hs: string; ho_ten: string; chi_bao: string; ma_nv: string; cham_lai: boolean }[]
  bai_mo: { so_dang_mo: number; tong: number; tiep: { ma: string; ten: string } | null }
  ap_dung_chot: boolean; chot: ChotLop[]; chang_da_mo: number[]
}
export const layViecCanLam = (): Promise<ViecCanLam> => request('/api/gv/viec-can-lam')
/** Gọi sau khi duyệt, chấm, chốt hay mở bài để số đếm trên menu cập nhật. */
export const SU_KIEN_VIEC_DOI = 'sdt:viec-doi'
export const baoViecDoi = () => window.dispatchEvent(new Event(SU_KIEN_VIEC_DOI))
export const ghiMoBai = (ma_nv: string, mo: boolean): Promise<{ ok: true; ma_nv: string; mo: boolean; da_co: boolean }> => request('/api/gv/mo-bai', { method: 'POST', body: JSON.stringify({ ma_nv, mo }) })
export interface BaiChoDuyet { id: string; ma_hs: string; ho_ten: string; nhom: string | null; ma_nv: string; du_lieu: DuLieu; anh: AnhNop[]; thoi_diem: string; thay_the_cho: string | null }
export const layHangChoDuyet = (): Promise<{ hang: BaiChoDuyet[] }> => request('/api/gv/nv/hang-cho')
export const duyetBai = (id: string, quyet_dinh: 'DA_DUYET' | 'CAN_SUA', nhan_xet: string) => request(`/api/gv/nv/${id}/duyet`, { method: 'POST', body: JSON.stringify({ quyet_dinh, nhan_xet }) })
export const datNhom = (ma_hs: string, nhom: string | null) => request('/api/gv/nhom', { method: 'POST', body: JSON.stringify({ ma_hs, nhom }) })
export const layChiTietEm = (ma: string): Promise<{ hoc_sinh: { ma: string; ho_ten: string; nhom: string | null }; tien_do: TienDo; bai: { ma: string; bai_nop: BaiNop }[]; moc: Moc[]; gop_y: { ma_nv: string; ma_hs_gui: string; ma_hs_nhan: string; noi_dung: Record<string, string> }[]; tong_quan: TongQuan }> => request(`/api/gv/nv/hoc-sinh/${encodeURIComponent(ma)}`)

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

/* ── G20: luồng giáo viên theo lớp ─────────────────────────────────────────── */
export interface LopTrangChu { id: string; ten: string; nam_hoc: string; che_do: 'THUC_NGHIEM' | 'DOI_CHUNG'; si_so: number; bai_dang_hoc: { ma: string; ten: string; chang: number | null; so_da_nop: number } | null; so_bai_mo: number; tong_bai: number; so_viec: number }
interface ViecChung { lop_id: string; lop_ten: string }
export type ViecTrangChu = ViecChung & (
  | { loai: 'DUYET'; id: string; ma_hs: string; ho_ten: string; ma_nv: string; nop_lai: boolean }
  | { loai: 'KET_QUA_PHAN'; chot: MaChot; so_em: number; nv_moc: string }
  | { loai: 'CHAM'; so: number; ma_nv: string[] }
  | { loai: 'MO_BAI'; ma_nv: string; ten: string; dau_tien: boolean }
  | { loai: 'THEM_HOC_SINH' })
export const layTrangChu = (): Promise<{ lop: LopTrangChu[]; viec: ViecTrangChu[] }> => request('/api/gv/trang-chu')

export type CanCo = 'DUYET' | 'CHAM' | null
export interface EmTheoBai { ma: string; ho_ten: string; nhom: string | null; trang_thai: TrangThaiNv; dang_lam: boolean; hien: boolean; ho_tro: 'TU_LAM' | 'CO_HO_TRO' | null; so_goi_y: number; so_lan_nop: number; nop_id: string | null; cham: { chi_bao: string; trang_thai: string; muc: number | null }[]; can_co: CanCo }
export interface BaiCuaLop { bai: { ma: string; ten: string; noi_lam: string; phut: number; can_gv_duyet: boolean; chang: number | null; mo: boolean; thoi_diem: string | null; chi_bao: string[] }; hoc_sinh: EmTheoBai[] }
export const layBaiCuaLop = (ma: string): Promise<BaiCuaLop> => request(`/api/gv/bai/${encodeURIComponent(ma)}`)

export interface HsTrongBang { ma: string; ho_ten: string; nhom: string | null; da_lam: number; diem: { chang: { so: number; diem: number; toi_da: number; du: boolean; so_da_cham: number }[]; luy_ke: number; diem_chu_de: number | null }; duyet: string[]; cham: { chi_bao: string; ma_nv: string }[] }
export const layBangHocSinh = (): Promise<{ tong_bai: number; hoc_sinh: HsTrongBang[] }> => request('/api/gv/hoc-sinh-lop')

/** Tên hiển thị cho giáo viên: "Bài 05" thay cho NV05 (mã NV chỉ hiện ở chế độ nghiên cứu). */
export const tenBai = (ma: string) => `Bài ${ma.replace(/^NV/, '')}`
/** Học sinh gọi "Bài 3", không có số 0 đứng đầu và không có mã NV. */
export const tenBaiHs = (ma: string) => `Bài ${ma.replace(/^NV0?/, '')}`
/** Tên phần (chặng) theo lời thường. Nguồn là CHANG ở server/src/luat-chot.mjs; giữ khớp khi đổi. */
export const TEN_PHAN: Record<number, string> = { 1: 'Hiểu vấn đề và kiến thức nền', 2: 'Đề xuất và chọn phương án', 3: 'Chế tạo và thử tải lần 1', 4: 'Cải tiến và báo cáo' }
/** Mốc chốt theo lời thường: chốt nhanh là "Kiểm tra nhanh" trước bài 03, C1–CUOI là "Kết quả Phần k". */
export const TEN_KET_QUA: Record<MaChot, string> = { NHANH: 'Kiểm tra nhanh trước bài 03', C1: 'Kết quả Phần 1', C2: 'Kết quả Phần 2', C3: 'Kết quả Phần 3', CUOI: 'Kết quả Phần 4' }
/** Chỉ báo → bài mang minh chứng. Nguồn là CHI_BAO_NV ở server/src/chi-bao.mjs; giữ khớp khi đổi. */
export const CHI_BAO_NV: Record<string, string> = {
  'A2.3': 'NV01', 'B1.2': 'NV02', 'B1.3': 'NV03', 'B2.1': 'NV05', 'B2.3': 'NV05', 'C1.3': 'NV06',
  'C3.1': 'NV07', 'D1.2': 'NV08', 'D2.3': 'NV09', 'D3.2': 'NV11A', 'D3.4': 'NV12', 'D4.2': 'NV12',
}
