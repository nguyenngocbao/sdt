import { useEffect, useState } from 'react'
import { PageHead } from '../components/layout/PageHead'
import { Card, KhoiLuuY, MaMan, Trong } from '../components/ui/Ui'
import { RUBRIC_LA_BAN_TAM } from '../data/rubric'
import { BaoCaoTuLam } from '../components/hoso/BaoCaoTuLam'
import { LoTrinhCuaEm } from '../components/hoso/LoTrinhCaNhan'
import { ChipTrangThaiChiBao, NhanBoiCanh, TenMuc } from '../components/hoso/ChiBaoUi'
import { layHoSoCuaToi, tenChiBao, type HoSo } from '../components/hoso/hoSo'

export function ManG_HoSo() {
  const [d, setD] = useState<HoSo | null>(null)
  const [loi, setLoi] = useState('')
  useEffect(() => { layHoSoCuaToi().then(setD).catch((e: Error) => setLoi(e.message)) }, [])
  return (
    <>
      <PageHead crumbs={['Em', 'Hồ sơ của em']} title={<><MaMan ma="G" />Hồ sơ của em</>} sub="Thiết kế cầu giấy chịu lực" />
      {loi && <p role="alert" className="mb-3 text-sm text-amber-800">{loi}</p>}
      <div className="mb-4"><KhoiLuuY>Mức em thấy ở đây là mức thầy cô chấm trên bài em đã nộp. “Tự làm” nghĩa là bài đó làm khi em chưa nhận gợi ý nào; “Có hỗ trợ” nghĩa là em đã nhận gợi ý trước khi làm bài đó. Cả hai đều là kết quả đáng giá, chỉ khác bối cảnh.{RUBRIC_LA_BAN_TAM ? ' Bảng mô tả mức hiện còn là bản tạm.' : ''}</KhoiLuuY></div>
      {d?.bao_cao && <div className="mb-4"><Card title="Em tự làm và em có hỗ trợ"><BaoCaoTuLam b={d.bao_cao} /></Card></div>}
      <div className="mb-4"><LoTrinhCuaEm /></div>
      {!d ? <Trong>Đang tải…</Trong> : Object.keys(d.hop_phan).map((hp) => (
        <div key={hp} className="mb-4"><Card title={`${hp}. ${d.hop_phan[hp]}`}>
          <ul className="divide-y divide-slate-100">
            {d.chi_bao.filter((o) => o.hop_phan === hp).map((o) => (
              <li key={o.chi_bao} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span><b>{o.chi_bao}</b> · {tenChiBao(o.chi_bao)}</span>
                <span className="flex flex-wrap items-center gap-2">
                  <TenMuc muc={o.muc ?? o.muc_ban_cu} />
                  <ChipTrangThaiChiBao t={o.trang_thai} />
                  <NhanBoiCanh b={o.boi_canh} />
                </span>
                {o.li_do && <p className="basis-full text-[12.5px] text-ink-soft">Thầy cô ghi: {o.li_do}</p>}
              </li>
            ))}
          </ul>
        </Card></div>
      ))}
    </>
  )
}
