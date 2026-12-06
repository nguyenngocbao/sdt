// Entry của giaovien.html — cổng giáo viên (/giaovien/*) và quản trị (/quantri/*).
import { chayCong, taiMan } from './UngDungCong'

/** Màn đầu là màn mặc định. Menu nhóm các màn ở Shell (NHOM_NAV); "Chốt chặng" (N) không có mục riêng, mở từ "Lộ trình bài". */
const MAN_GV = ['T', 'P', 'L', 'M', 'F', 'K', 'H', 'N'] as const

chayCong({
  ten: 'giáo viên và quản trị',
  vai_tro: ['GIAO_VIEN', 'QUAN_TRI'],
  ds_man: { GIAO_VIEN: MAN_GV, QUAN_TRI: MAN_GV },
  man: {
    T: taiMan(() => import('../screens/ManT_HomNay'), 'ManT_HomNay'),
    P: taiMan(() => import('../screens/ManP_LoTrinhBai'), 'ManP_LoTrinhBai'),
    L: taiMan(() => import('../screens/ManL_TienDoLop'), 'ManL_TienDoLop'),
    M: taiMan(() => import('../screens/ManM_DuyetBai'), 'ManM_DuyetBai'),
    N: taiMan(() => import('../screens/ManN_ChotChang'), 'ManN_ChotChang'),
    F: taiMan(() => import('../screens/ManF_QuanLyLop'), 'ManF_QuanLyLop'),
    K: taiMan(() => import('../screens/ManK_LopCuaToi'), 'ManK_LopCuaToi'),
    H: taiMan(() => import('../screens/ManH_HuongDan'), 'ManH_HuongDan'),
  },
})
