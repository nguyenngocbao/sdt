// Entry của index.html — cổng học sinh, cổng mặc định ở gốc tên miền (/, /bai-hoc…).
import { chayCong, taiMan } from './UngDungCong'
import { ShellHocSinh } from '../components/layout/ShellHocSinh'

chayCong({
  ten: 'học sinh',
  vai_tro: ['HOC_SINH'],
  ds_man: { HOC_SINH: ['I', 'J', 'H'] },
  khung: ShellHocSinh,
  man: {
    I: taiMan(() => import('../screens/ManI_BaiHoc'), 'ManI_BaiHoc'),
    J: taiMan(() => import('../screens/ManJ_TongQuan'), 'ManJ_TongQuan'),
    H: taiMan(() => import('../screens/ManH_HuongDan'), 'ManH_HuongDan'),
  },
})
