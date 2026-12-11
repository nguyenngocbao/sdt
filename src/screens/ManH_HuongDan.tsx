import { Compass, Lightbulb, Map, BookOpen } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, MaMan } from '../components/ui/Ui'
import { ChipTrangThaiChiBao } from '../components/hoso/ChiBaoUi'
import { TEN_TRANG_THAI, type TrangThaiChiBao } from '../components/hoso/hoSo'
import { buocCuaVaiTro, GIOI_THIEU_Y_COT } from '../data/huongDan'
import { useAuth } from '../lib/auth'
import { Lightbulb as Bong } from 'lucide-react'

const BUOC_HS: [string, string][] = [
  ['Làm một cây cầu giấy', 'Em thiết kế và làm cầu qua nhiều bài nhỏ. Thầy cô mở bài nào thì em làm bài đó.'],
  ['Tự làm trước, bí thì xin gợi ý', 'Gợi ý là một câu hỏi giúp em nghĩ tiếp, không phải đáp án.'],
  ['Trả lời 5 câu ngắn trước bài đầu', 'Chỉ vài phút. Không có đúng sai và không tính điểm.'],
]

export function ManH_HuongDan() {
  const { user } = useAuth()
  const ds = buocCuaVaiTro(user?.vai_tro ?? 'HOC_SINH')
  // G21: học sinh thấy bản ngắn, lời của em, và nút xem lại giới thiệu (thanh trên không còn nút bóng đèn).
  if (user?.vai_tro === 'HOC_SINH') return (
    <>
      <div><h1 className="hs-h1">Hướng dẫn</h1><div className="hs-t2">Đọc một phút là biết dùng.</div></div>
      <section>
        <h2 className="hs-h2 mb-2">Em làm gì ở đây</h2>
        <div className="hs-card overflow-hidden">
          {BUOC_HS.map(([t, m], i) => (
            <div key={t} className="hs-li !items-start"><span className="hs-num">{i + 1}</span><span className="min-w-0 flex-1"><span className="ten block">{t}</span><span className="hs-t2">{m}</span></span></div>
          ))}
        </div>
      </section>
      <section className="grid gap-1.5 rounded-[20px] border border-[#ddd0f3] bg-[#f3edfb] px-4 py-3.5 text-[15px]">
        <h2 className="text-[17px] font-bold text-[#5b3aa6]">Về gợi ý</h2>
        <div>• Gợi ý mở sau khi em đã thử và làm bài một lúc.</div>
        <div>• Thầy cô nhắc em sửa bài thì gợi ý mở ngay.</div>
        <div>• Có xin gợi ý hay không đều không bị trừ điểm.</div>
      </section>
      <button type="button" className="hs-btn is-line" onClick={() => window.dispatchEvent(new Event('sdt:mo-gioi-thieu'))}><Bong size={18} />Xem lại phần giới thiệu</button>
    </>
  )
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
