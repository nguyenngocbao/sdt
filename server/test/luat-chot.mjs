/* Kiểm luật chốt chặng và quy đổi điểm (thuần, không cần DB): node server/test/luat-chot.mjs */
import assert from 'node:assert/strict'
import { CHANG, DIEM_TOI_DA_CHANG, diemChiBao, goiYChotNhanh, goiYNhanhChang, tinhDiem } from '../src/luat-chot.mjs'

const tatCa = (muc, boi = 'DOC_LAP') => CHANG.flatMap((c) => c.chi_bao).map((chi_bao) => ({ chi_bao, muc, boi_canh: boi }))

// Điểm
assert.equal(DIEM_TOI_DA_CHANG, 2.5)
assert.equal(diemChiBao(4), 0.83)
assert.equal(tinhDiem(tatCa(4)).diem_chu_de, 10)
assert.equal(tinhDiem(tatCa(3)).diem_chu_de, 7.5)
assert.equal(tinhDiem(tatCa(1)).diem_chu_de, 2.5)
const quyDoi = { 3: 0.63, 6: 1.25, 7: 1.46, 8: 1.67, 9: 1.88, 10: 2.08, 11: 2.29, 12: 2.5 }
for (const [tong, diem] of Object.entries(quyDoi)) {
  const a = Math.min(4, Number(tong) - 2), b = Math.min(4, Number(tong) - a - 1), c = Number(tong) - a - b
  const d = tinhDiem([{ chi_bao: 'A2.3', muc: a }, { chi_bao: 'B1.2', muc: b }, { chi_bao: 'B1.3', muc: c }])
  assert.equal(d.chang[0].diem, diem, `tổng ${tong}`)
}
const mot = tinhDiem([{ chi_bao: 'A2.3', muc: 3, boi_canh: 'DOC_LAP' }, { chi_bao: 'B1.2', muc: 3, boi_canh: 'DOC_LAP' }, { chi_bao: 'B1.3', muc: 2, boi_canh: 'CO_HO_TRO' }])
assert.equal(mot.chang[0].diem, 1.67); assert.equal(mot.chang[0].du, true); assert.equal(mot.luy_ke, 1.67)
assert.equal(mot.diem_chu_de, null, 'chưa chấm đủ 12 thì chưa có điểm chủ đề')
assert.equal(mot.chang[1].diem, 0); assert.equal(mot.chang[1].so_da_cham, 0)
console.log('PASS: quy đổi điểm (chặng tối đa 2,5; chủ đề = TB mức × 2,5; bảng quy đổi nhanh).')

// Nhánh theo chặng
const ds = (...m) => m.map(([muc, boi], i) => ({ chi_bao: ['A2.3', 'B1.2', 'B1.3'][i], muc, boi_canh: boi ?? 'DOC_LAP' }))
assert.equal(goiYNhanhChang(ds([3], [3], [1])).nhanh, 'CUNG_CO', 'có M1')
assert.equal(goiYNhanhChang(ds([2], [2], [3])).nhanh, 'CUNG_CO', 'TB 2,33 < 2,5')
assert.equal(goiYNhanhChang(ds([2], [3], [3])).nhanh, 'CHUAN', 'TB 2,67')
assert.equal(goiYNhanhChang(ds([4], [4], [3])).nhanh, 'MO_RONG')
assert.equal(goiYNhanhChang(ds([4, 'CO_HO_TRO'], [4, 'CO_HO_TRO'], [3])).nhanh, 'CHUAN', 'mức cao nhưng chỉ 1 chỉ báo tự làm')
assert.equal(goiYNhanhChang(ds([4], [4], [null])).nhanh, 'CHUAN', 'chưa chấm đủ thì không lên Mở rộng')
assert.equal(goiYNhanhChang(ds([null], [null], [null])).nhanh, null)
const bu = goiYNhanhChang(ds([2], [3], [1])).bai_bu
assert.deepEqual(bu.map((b) => b.nhiem_vu_id), ['A23-2', 'B13-1'], 'bài bù đúng chỉ báo và mức')
console.log('PASS: gợi ý nhánh Củng cố / Chuẩn / Mở rộng và bài bù.')

// Chốt nhanh
assert.equal(goiYChotNhanh({ so_dung: 1, tong: 3 }, 'HINH_DANG', 3).nhanh, 'CUNG_CO')
assert.equal(goiYChotNhanh({ so_dung: 3, tong: 3 }, 'LUONG_GIAY', 3).nhanh, 'CUNG_CO')
assert.equal(goiYChotNhanh({ so_dung: 3, tong: 3 }, 'HINH_DANG', 3).nhanh, 'MO_RONG')
assert.equal(goiYChotNhanh({ so_dung: 3, tong: 3 }, null, 3).nhanh, 'CHUAN', 'chưa gắn nhãn thì không lên Mở rộng')
assert.equal(goiYChotNhanh({ so_dung: 2, tong: 3 }, 'HINH_DANG', 3).nhanh, 'CHUAN')
assert.equal(goiYChotNhanh({ so_dung: 1, tong: 3 }, 'HINH_DANG', 5).co, 'CHAC_MA_SAI')
assert.equal(goiYChotNhanh({ so_dung: 2, tong: 3 }, 'HINH_DANG', 5).co, null)
assert.equal(goiYChotNhanh(null, null, null).nhanh, null)
console.log('PASS: chốt nhanh (tự kiểm lần đầu, nhãn giả thuyết, cờ "chắc mà sai").')
