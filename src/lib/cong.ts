import type { VaiTro } from '../types'

/**
 * Gốc URL của từng cổng. Học sinh là cổng mặc định ở gốc tên miền (index.html);
 * giáo viên là một bản build riêng (giaovien.html) ở /giaovien; quản trị dùng chung
 * bản giáo viên ở /quantri. Hai cổng không liên kết sang nhau.
 */
export const DUONG_DAN_CONG: Record<VaiTro, string> = {
  HOC_SINH: '',
  GIAO_VIEN: '/giaovien',
  QUAN_TRI: '/quantri',
}

/** URL để mở trang đầu của một cổng (gốc rỗng của học sinh thành "/"). */
export const urlCong = (v: VaiTro) => DUONG_DAN_CONG[v] || '/'

export const TEN_VAI_TRO: Record<VaiTro, string> = { HOC_SINH: 'Học sinh', GIAO_VIEN: 'Giáo viên', QUAN_TRI: 'Quản trị viên' }
