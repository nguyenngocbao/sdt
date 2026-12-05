/* G14 — Luật chốt chặng và cách quy đổi điểm. ĐÂY LÀ NƠI DUY NHẤT để đổi ngưỡng, hệ số, cách chia chặng.
 * Bản đang dùng là BẢN TẠM (Bảo duyệt hướng 05/12/2026), chờ cô Phương duyệt. Đổi số ở đây thì tăng LUAT_CHOT_PHIEN_BAN
 * để mọi quyết định ghi sau mang dấu phiên bản mới. Mọi hàm trong file đều thuần (không đọc DB), dễ kiểm thử.
 *
 * Nguyên tắc: hệ thống chỉ GỢI Ý nhánh; giáo viên quyết định. Xin gợi ý không bị trừ điểm; tự kiểm không tính điểm. */
import { NHIEM_VU } from './nhiem-vu.mjs'

export const LUAT_CHOT_PHIEN_BAN = 'luat-chot-v0.1-tam'

/* ── Điểm ─────────────────────────────────────────────────────────────────
 * Điểm chủ đề (thang 10) = trung bình mức 12 chỉ báo × 2,5. Mỗi chặng 3 chỉ báo, tối đa 2,5 điểm.
 * Điểm báo cáo NV12 (rubric 10 điểm của giáo viên) tính riêng, không gộp ở đây. */
export const THANG_DIEM = 10
export const SO_CHI_BAO = 12
export const MUC_TOI_DA = 4
const lam2 = (x) => Math.round(x * 100) / 100
/** Điểm một chỉ báo = mức × 10 / (12 × 4). M4 → 0,83. */
export const diemChiBao = (muc) => lam2((muc * THANG_DIEM) / (SO_CHI_BAO * MUC_TOI_DA))

export const CHANG = [
  { so: 1, ten: 'Hiểu vấn đề và kiến thức nền', nv: ['NV01', 'NV02', 'NV03', 'NV04'], chi_bao: ['A2.3', 'B1.2', 'B1.3'], chot: 'C1' },
  { so: 2, ten: 'Đề xuất và chọn phương án', nv: ['NV05', 'NV06'], chi_bao: ['B2.1', 'B2.3', 'C1.3'], chot: 'C2' },
  { so: 3, ten: 'Chế tạo và thử tải lần 1', nv: ['NV07', 'NV08', 'NV09'], chi_bao: ['C3.1', 'D1.2', 'D2.3'], chot: 'C3' },
  { so: 4, ten: 'Cải tiến và báo cáo', nv: ['NV10', 'NV11A', 'NV11B', 'NV12'], chi_bao: ['D3.2', 'D3.4', 'D4.2'], chot: 'CUOI' },
]
export const DIEM_TOI_DA_CHANG = lam2(THANG_DIEM / CHANG.length)

/** cb: danh sách { chi_bao, muc|null, boi_canh } (từ trangThaiChiBao). Trả điểm từng chặng, luỹ kế và điểm chủ đề. */
export function tinhDiem(cb) {
  const mucCua = new Map(cb.map((c) => [c.chi_bao, c]))
  let luyKe = 0, soCham = 0, tongMuc = 0
  const chang = CHANG.map((ch) => {
    const ds = ch.chi_bao.map((ma) => {
      const c = mucCua.get(ma)
      const muc = c?.muc ?? null
      return { chi_bao: ma, muc, boi_canh: c?.boi_canh ?? null, diem: muc === null ? null : diemChiBao(muc) }
    })
    const daCham = ds.filter((d) => d.muc !== null)
    const tong = daCham.reduce((s, d) => s + d.muc, 0)
    const diem = lam2((tong * THANG_DIEM) / (SO_CHI_BAO * MUC_TOI_DA))
    luyKe += diem; soCham += daCham.length; tongMuc += tong
    return { so: ch.so, ten: ch.ten, chot: ch.chot, chi_bao: ds, so_da_cham: daCham.length, du: daCham.length === ch.chi_bao.length,
      tong_muc: tong, dtb: daCham.length ? Math.round((tong / daCham.length) * 100) / 100 : null, diem, toi_da: DIEM_TOI_DA_CHANG, luy_ke: lam2(luyKe) }
  })
  return { chang, luy_ke: lam2(luyKe), so_da_cham: soCham, du: soCham === SO_CHI_BAO,
    diem_chu_de: soCham === SO_CHI_BAO ? lam2((tongMuc / SO_CHI_BAO) * (THANG_DIEM / MUC_TOI_DA)) : null }
}

/* ── Nhánh ────────────────────────────────────────────────────────────── */
export const NHANH = ['CUNG_CO', 'CHUAN', 'MO_RONG']
export const TEN_NHANH = { CUNG_CO: 'Củng cố', CHUAN: 'Chuẩn', MO_RONG: 'Mở rộng' }
export const CHOT = ['NHANH', 'C1', 'C2', 'C3', 'CUOI']
export const TEN_CHOT = { NHANH: 'Chốt nhanh (trước tiết 1)', C1: 'Chốt 1 (sau NV04)', C2: 'Chốt 2 (khi duyệt NV06)', C3: 'Chốt 3 (đầu NV10)', CUOI: 'Chốt cuối (sau NV12)' }
export const NGUONG = { cung_co_duoi: 2.5, mo_rong_tu: 3.5, mo_rong_muc_toi_thieu: 3, mo_rong_so_tu_lam: 2 }
/** Hệ số thời điểm mở gợi ý theo nhánh (dùng từ Chốt 1 trở đi; trước đó theo khảo sát). */
export const HE_SO_GOI_Y_NHANH = { CUNG_CO: 0.6, CHUAN: 1, MO_RONG: 1.3 }

/** Bài bù cho một chỉ báo ở mức 1–2: nhiệm vụ đúng chỉ báo và đúng mức, không có thì lấy nhiệm vụ đầu của chỉ báo đó. */
export function baiBuCho(chiBao, muc) {
  const nv = NHIEM_VU.find((n) => n.chi_bao === chiBao && n.cho_muc === muc) ?? NHIEM_VU.find((n) => n.chi_bao === chiBao)
  return nv ? { chi_bao: chiBao, muc, nhiem_vu_id: nv.id, tieu_de: nv.tieu_de, phut: nv.phut, noi_lam: nv.noi_lam } : null
}

/** Gợi ý nhánh ở Chốt 1/2/3/cuối từ 3 chỉ báo của chặng. ds: [{ chi_bao, muc|null, boi_canh }]. */
export function goiYNhanhChang(ds) {
  const daCham = ds.filter((d) => d.muc !== null)
  const baiBu = daCham.filter((d) => d.muc <= 2).map((d) => baiBuCho(d.chi_bao, d.muc)).filter(Boolean)
  if (!daCham.length) return { nhanh: null, ly_do: ['Chưa chấm chỉ báo nào của chặng này.'], bai_bu: [], du_du_lieu: false }
  const dtb = daCham.reduce((s, d) => s + d.muc, 0) / daCham.length
  const tuLam = daCham.filter((d) => d.boi_canh === 'DOC_LAP').length
  const ly = [`Trung bình mức ${dtb.toFixed(2).replace('.', ',')} trên ${daCham.length}/${ds.length} chỉ báo đã chấm.`]
  if (daCham.length < ds.length) ly.push('Chưa chấm đủ: đây là gợi ý tạm.')
  let nhanh
  if (dtb < NGUONG.cung_co_duoi || daCham.some((d) => d.muc === 1)) {
    nhanh = 'CUNG_CO'
    ly.push(daCham.some((d) => d.muc === 1) ? 'Có chỉ báo ở M1.' : `Dưới ngưỡng ${String(NGUONG.cung_co_duoi).replace('.', ',')}.`)
  } else if (dtb >= NGUONG.mo_rong_tu && daCham.every((d) => d.muc >= NGUONG.mo_rong_muc_toi_thieu) && tuLam >= NGUONG.mo_rong_so_tu_lam && daCham.length === ds.length) {
    nhanh = 'MO_RONG'
    ly.push(`Từ ngưỡng ${String(NGUONG.mo_rong_tu).replace('.', ',')}, không chỉ báo nào dưới M3, ${tuLam} chỉ báo tự làm.`)
  } else {
    nhanh = 'CHUAN'
    if (dtb >= NGUONG.mo_rong_tu) ly.push(tuLam < NGUONG.mo_rong_so_tu_lam ? `Mức cao nhưng chỉ ${tuLam} chỉ báo tự làm (cần ${NGUONG.mo_rong_so_tu_lam}).` : 'Mức cao nhưng chưa chấm đủ hoặc có chỉ báo dưới M3.')
  }
  return { nhanh, ly_do: ly, bai_bu: baiBu, du_du_lieu: daCham.length === ds.length }
}

/* ── Chốt nhanh trước tiết 1 (không cần chấm M) ────────────────────────── */
export const LOAI_GIA_THUYET = { LUONG_GIAY: 'Do lượng giấy', HINH_DANG: 'Do hình dạng, cách bố trí vật liệu', CHUA_RO: 'Chưa rõ' }
export const NGUONG_NHANH = { cung_co_toi_da_dung: 1, tu_tin_cao: 4, sai_toi_thieu: 2 }

/** tk: { so_dung, tong } | null (tự kiểm NV02 lần đầu); loai: khoá LOAI_GIA_THUYET | null; tuTin: 1–5 | null. */
export function goiYChotNhanh(tk, loai, tuTin) {
  const co = tk && tuTin !== null && tuTin !== undefined && tuTin >= NGUONG_NHANH.tu_tin_cao && tk.tong - tk.so_dung >= NGUONG_NHANH.sai_toi_thieu ? 'CHAC_MA_SAI' : null
  if (!tk && !loai) return { nhanh: null, ly_do: ['Chưa có tự kiểm NV02 và chưa gắn nhãn giả thuyết.'], co, du_du_lieu: false }
  const ly = []
  if (tk) ly.push(`Tự kiểm NV02 lần đầu đúng ${tk.so_dung}/${tk.tong}.`)
  else ly.push('Chưa có tự kiểm NV02.')
  ly.push(loai ? `Giả thuyết: ${LOAI_GIA_THUYET[loai].toLowerCase()}.` : 'Chưa gắn nhãn giả thuyết NV01.')
  let nhanh
  if ((tk && tk.so_dung <= NGUONG_NHANH.cung_co_toi_da_dung) || loai === 'LUONG_GIAY' || loai === 'CHUA_RO') nhanh = 'CUNG_CO'
  else if (tk && tk.so_dung === tk.tong && loai === 'HINH_DANG') nhanh = 'MO_RONG'
  else nhanh = 'CHUAN'
  if (co) ly.push(`Tự tin ${tuTin}/5 nhưng sai ${tk.tong - tk.so_dung} câu: nên hỏi riêng đầu tiết.`)
  return { nhanh, ly_do: ly, co, du_du_lieu: !!tk && !!loai }
}
