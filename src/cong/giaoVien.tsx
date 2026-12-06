// Entry của giaovien.html — cổng giáo viên (/giaovien/*) và quản trị (/quantri/*).
import { chayCong, taiMan } from './UngDungCong'

/** Màn đầu là màn mặc định (Trang chủ). Menu hai tầng ở Shell: ngoài lớp (T, H) và trong một lớp (O, P, L, F). */
const MAN_GV = ['T', 'O', 'P', 'L', 'F', 'H'] as const

chayCong({
  ten: 'giáo viên và quản trị',
  vai_tro: ['GIAO_VIEN', 'QUAN_TRI'],
  ds_man: { GIAO_VIEN: MAN_GV, QUAN_TRI: MAN_GV },
  man: {
    T: taiMan(() => import('../screens/ManT_TrangChu'), 'ManT_TrangChu'),
    O: taiMan(() => import('../screens/ManO_TongQuanLop'), 'ManO_TongQuanLop'),
    P: taiMan(() => import('../screens/ManP_BaiHoc'), 'ManP_BaiHoc'),
    L: taiMan(() => import('../screens/ManL_HocSinh'), 'ManL_HocSinh'),
    F: taiMan(() => import('../screens/ManF_QuanLyLop'), 'ManF_QuanLyLop'),
    H: taiMan(() => import('../screens/ManH_HuongDan'), 'ManH_HuongDan'),
  },
})
