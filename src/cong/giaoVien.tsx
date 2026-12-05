// Entry của giaovien.html — cổng giáo viên (/giaovien/*) và quản trị (/quantri/*).
import { chayCong, taiMan } from './UngDungCong'

const MAN_GV = ['L', 'M', 'E', 'N', 'F', 'H'] as const

chayCong({
  ten: 'giáo viên và quản trị',
  vai_tro: ['GIAO_VIEN', 'QUAN_TRI'],
  ds_man: { GIAO_VIEN: MAN_GV, QUAN_TRI: MAN_GV },
  man: {
    L: taiMan(() => import('../screens/ManL_TienDoLop'), 'ManL_TienDoLop'),
    M: taiMan(() => import('../screens/ManM_DuyetBai'), 'ManM_DuyetBai'),
    E: taiMan(() => import('../screens/ManE_Cham'), 'ManE_Cham'),
    N: taiMan(() => import('../screens/ManN_ChotChang'), 'ManN_ChotChang'),
    F: taiMan(() => import('../screens/ManF_QuanLyLop'), 'ManF_QuanLyLop'),
    H: taiMan(() => import('../screens/ManH_HuongDan'), 'ManH_HuongDan'),
  },
})
