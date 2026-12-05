import { Compass, Lightbulb, Map, BookOpen } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, MaMan } from '../components/ui/Ui'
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
      <div className="sdt-guide-grid">
        <Card title="Hệ thống này làm gì" icon={<Compass size={20} />}><p className="text-sm">{GIOI_THIEU_Y_COT.thich_ung}</p><p className="mt-2 text-sm">{GIOI_THIEU_Y_COT.ca_nhan_hoa}</p></Card>
        <Card title="Các bước" icon={<Map size={20} />} className="sdt-guide-steps"><ol className="sdt-step-list">{ds.map((b) => <li key={b.so}><span>{b.so}</span><div><h3>{b.tieu_de}</h3><p>{b.noi_dung}</p></div></li>)}</ol></Card>
        <Card title="Gợi ý hoạt động thế nào" icon={<Lightbulb size={20} />}>
          <ul className="space-y-2 text-sm">
            <li>Gợi ý là một câu hỏi của hệ thống, chỉ mở sau khi em đã tự thử một lượt và đã làm đủ một khoảng thời gian dự kiến cho nhiệm vụ đó.</li>
            <li>Khảo sát đầu vào quyết định gợi ý mở sớm hay muộn; thầy cô yêu cầu sửa bài thì gợi ý mở ngay.</li>
            <li>Lượt làm nào có mở gợi ý được ghi là “có hỗ trợ”, không thì là “tự làm”. Hai cách đều là cách học, không hơn kém nhau.</li>
          </ul>
        </Card>
        <Card title="Các trạng thái của chỉ báo" icon={<BookOpen size={20} />}>
          <ul className="space-y-2 text-sm">{(Object.keys(TEN_TRANG_THAI) as TrangThaiChiBao[]).map((t) => <li key={t} className="flex flex-wrap items-center gap-2"><ChipTrangThaiChiBao t={t} /> {TEN_TRANG_THAI[t].mo_ta}</li>)}</ul>
        </Card>
      </div>
    </>
  )
}
