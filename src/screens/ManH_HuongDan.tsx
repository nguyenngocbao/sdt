import { PageHead } from '../components/layout/PageHead'
import { Card, MaMan } from '../components/ui/Ui'
import { NhanNguon } from '../components/goiy/NhanNguon'
import { ChipTrangThaiChiBao } from '../components/hoso/ChiBaoUi'
import { TEN_TRANG_THAI, type TrangThaiChiBao } from '../components/hoso/hoSo'
import { buocCuaVaiTro, GIOI_THIEU_Y_COT } from '../data/huongDan'
import { useAuth } from '../lib/auth'

export function ManH_HuongDan() {
  const { user } = useAuth()
  const ds = buocCuaVaiTro(user?.vai_tro ?? 'HOC_SINH')
  return (
    <>
      <PageHead crumbs={['Trợ giúp', 'Hướng dẫn']} title={<><MaMan ma="H" />Hướng dẫn</>} sub="Thiết kế cầu giấy chịu lực" />
      <div className="space-y-4">
        <Card title="Hệ thống này làm gì"><p className="text-sm">{GIOI_THIEU_Y_COT.thich_ung}</p><p className="mt-2 text-sm">{GIOI_THIEU_Y_COT.ca_nhan_hoa}</p></Card>
        <Card title="Năm bước"><ol className="space-y-3">{ds.map((b) => <li key={b.so} className="text-sm"><b>{b.so}. {b.tieu_de}.</b> {b.noi_dung}</li>)}</ol></Card>
        <Card title="Gợi ý đến từ đâu">
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><NhanNguon nguon="HE_THONG" /> Tính từ số liệu em nhập, theo luật cố định. Cùng số liệu thì cùng gợi ý.</li>
            <li className="flex items-center gap-2"><NhanNguon nguon="AI" /> Do mô hình AI đề xuất một câu hỏi mở; thầy cô đọc và duyệt trước khi tới em.</li>
            <li className="flex items-center gap-2"><NhanNguon nguon="THAY_CO" /> Thầy cô viết hoặc sửa lại.</li>
          </ul>
        </Card>
        <Card title="Các trạng thái trong hồ sơ">
          <ul className="space-y-2 text-sm">{(Object.keys(TEN_TRANG_THAI) as TrangThaiChiBao[]).map((t) => <li key={t} className="flex flex-wrap items-center gap-2"><ChipTrangThaiChiBao t={t} /> {TEN_TRANG_THAI[t].mo_ta}</li>)}</ul>
        </Card>
      </div>
    </>
  )
}
