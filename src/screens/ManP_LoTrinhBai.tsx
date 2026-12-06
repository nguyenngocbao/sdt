import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronRight, Flag, Lock, LockOpen, Megaphone } from 'lucide-react'
import { PageHead } from '../components/layout/PageHead'
import { Card, Chip, KhoiLuuY, Nut, Trong } from '../components/ui/Ui'
import { CongBoNv03 } from '../components/nv/CongBoNv03'
import { useApp } from '../lib/store'
import { moChangChoLop } from '../data/chot'
import { baoViecDoi, ghiMoBai, layMoBai, type BaiMo, type ChotLop, type DuLieuMoBai } from '../data/nv'

const ngay = (s: string) => new Date(s).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })

/**
 * G19 — "Lộ trình bài": một timeline chặng → bài → chốt cho lớp đang chọn. Gộp ba việc trước đây nằm ở ba màn:
 * mở/đóng từng bài (Tiến độ lớp), công bố NV03 (Duyệt bài), mốc chốt và mở chặng (Chốt chặng).
 * Học sinh thấy một bài khi cô đã mở bài, chặng của bài đã mở cho em, và bài trước cần duyệt đã được duyệt.
 */
export function ManP_LoTrinhBai() {
  const { d } = useApp()
  const [x, setX] = useState<DuLieuMoBai | null>(null)
  const [loi, setLoi] = useState(''); const [dang, setDang] = useState<string | null>(null)
  const [moCongBo, setMoCongBo] = useState(false)
  const tai = useCallback(() => { layMoBai().then(setX).catch((e: Error) => setLoi(e.message)) }, [])
  useEffect(tai, [tai])

  const lam = async (khoa: string, viec: () => Promise<string>) => {
    setDang(khoa); setLoi('')
    try { d({ kieu: 'TOAST', noi_dung: await viec() }); tai(); baoViecDoi() } catch (e) { setLoi((e as Error).message) } finally { setDang(null) }
  }
  const doiBai = (b: BaiMo, mo: boolean) => lam(b.ma, async () => { await ghiMoBai(b.ma, mo); return mo ? `Đã mở ${b.ma} cho lớp.` : `Đã đóng ${b.ma}. Em đã bắt đầu vẫn làm tiếp được.` })
  const moChang = (so: number) => lam(`chang-${so}`, async () => { const r = await moChangChoLop(so); return r.da_mo ? `Chặng ${so} đã mở cho cả lớp từ trước.` : `Đã mở chặng ${so} cho cả lớp.` })
  const moChot = (chot: string) => d({ kieu: 'DOI_MAN_HINH', man_hinh: 'N', tham_so: { chot } })

  if (!x) return <><PageHead crumbs={['Lộ trình bài']} title="Lộ trình bài" />{loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : <Trong>Đang tải…</Trong>}</>

  const tiep = x.bai.find((b) => b.ma === x.tiep)
  const chotCua = (ma: string) => x.chot.find((c) => c.chot === ma)

  return (
    <div className="sdt-plan-page">
      <PageHead crumbs={['Lộ trình bài']} title="Lộ trình bài"
        sub="Đi theo thứ tự: mở bài của chặng, sau nhiệm vụ cuối của chặng thì chốt, rồi mở chặng tiếp theo. Em thấy một bài khi cô đã mở bài, chặng của bài đã mở cho em, và bài trước cần duyệt đã được duyệt."
        right={tiep ? <Nut bien="chinh" disabled={!!dang} onClick={() => doiBai(tiep, true)}>Mở bài tiếp theo: {tiep.ma}</Nut> : undefined} />
      {x.so_dang_mo === 0 && <KhoiLuuY className="mb-4">Chưa có bài nào đang mở: học sinh vào sẽ không có bài để làm.</KhoiLuuY>}
      {!x.ap_dung_chot && <KhoiLuuY className="mb-4">{x.lop?.ten ?? 'Lớp này'} là lớp đối chứng: không chốt nhánh. Chặng sau chỉ mở bằng nút "Mở chặng … cho cả lớp".</KhoiLuuY>}
      {loi && <p role="alert" className="mb-3 text-sm text-rose-700">{loi}</p>}

      <ol className="space-y-4">
        {x.chang.map((c) => {
          const sau = x.chang.find((k) => k.so === c.so + 1)
          const chot = chotCua(c.chot)
          return (
            <li key={c.so}>
              <Card title={`Chặng ${c.so} · ${c.ten}`}
                action={c.mo_ca_lop ? <Chip tone="green" dot>{c.so === 1 ? 'Luôn mở' : 'Đã mở cho cả lớp'}</Chip> : <Chip tone={c.so_em_mo ? 'amber' : 'slate'}>{c.so_em_mo}/{x.si_so} em đã vào chặng</Chip>}>
                <ul className="divide-y divide-line">
                  {c.nv.map((ma) => {
                    const b = x.bai.find((y) => y.ma === ma); if (!b) return null
                    return (
                      <li key={ma}>
                        <HangBai b={b} dang={dang} doi={doiBai} laTiep={b.ma === x.tiep}
                          them={ma === 'NV03' ? <button type="button" onClick={() => setMoCongBo((v) => !v)} aria-expanded={moCongBo}
                            className="flex min-h-11 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold text-brand-700 hover:bg-brand-50"><Megaphone size={14} />Công bố{moCongBo ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button> : undefined} />
                        {ma === 'NV03' && moCongBo && <div className="pb-3"><CongBoNv03 /></div>}
                        {ma === 'NV02' && x.ap_dung_chot && chotCua('NHANH') && <MocChot c={chotCua('NHANH')!} siSo={x.si_so} mo={moChot} phu="Trước tiết 1: dùng tự kiểm NV02 và giả thuyết NV01, không cần chấm mức." />}
                      </li>)
                  })}
                </ul>
                {x.ap_dung_chot && chot && <MocChot c={chot} siSo={x.si_so} mo={moChot} phu={sau ? `Chốt xong em nào thì chặng ${sau.so} mở cho em đó.` : 'Dùng để sinh lộ trình sau bài.'} />}
                {sau && (
                  <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-[12.5px] text-ink-soft">
                    <span className="min-w-56 flex-1">{sau.mo_ca_lop ? `Chặng ${sau.so} đã mở cho cả lớp.` : `Chặng ${sau.so}: ${sau.so_em_mo}/${x.si_so} em đã vào. Tới tiết học có thể mở cho cả lớp một lần${x.ap_dung_chot ? '' : ' (cách duy nhất ở lớp đối chứng)'}.`}</span>
                    {!sau.mo_ca_lop && <Nut nho disabled={!!dang} onClick={() => moChang(sau.so)}>Mở chặng {sau.so} cho cả lớp</Nut>}
                  </div>)}
              </Card>
            </li>)
        })}
      </ol>
    </div>
  )
}

function HangBai({ b, dang, doi, laTiep, them }: { b: BaiMo; dang: string | null; doi: (b: BaiMo, mo: boolean) => void; laTiep: boolean; them?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-[13px]">
      {b.mo ? <LockOpen size={15} className="shrink-0 text-brand-600" aria-label="Đang mở" /> : <Lock size={15} className="shrink-0 text-ink-mute" aria-label="Chưa mở" />}
      <span className="min-w-[12rem] flex-1"><b className="text-ink">{b.ma}</b> · {b.ten}{laTiep && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">tiếp theo</span>}
        <span className="block text-[11.5px] text-ink-soft">{b.noi_lam} · {b.phut} phút{b.can_gv_duyet ? ' · cô duyệt' : ''}{b.mo && b.thoi_diem ? ` · mở ${ngay(b.thoi_diem)}` : ''}</span></span>
      {b.mo && <span className="text-[12px] tabular-nums text-ink-soft" title="Số em thấy bài / sĩ số; số em đã nộp">{b.so_thay}/{b.so_hs} em thấy · {b.so_da_nop} đã nộp</span>}
      {them}
      <Nut nho bien={b.mo ? 'phu' : 'chinh'} disabled={!!dang} onClick={() => doi(b, !b.mo)}>{dang === b.ma ? '…' : b.mo ? 'Đóng' : 'Mở'}</Nut>
    </div>
  )
}

function MocChot({ c, siSo, mo, phu }: { c: ChotLop; siSo: number; mo: (chot: string) => void; phu: string }) {
  const xong = siSo > 0 && c.so_da_chot >= siSo
  return (
    <div className={`my-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl px-3 py-2.5 ring-1 ${c.so_toi_luc ? 'bg-amber-50 ring-amber-200' : 'bg-brand-50/50 ring-brand-100'}`}>
      <Flag size={16} className={`shrink-0 ${c.so_toi_luc ? 'text-amber-700' : 'text-brand-700'}`} aria-hidden />
      <span className="min-w-56 flex-1 text-[13px]"><b className="text-ink">{c.ten}</b>
        <span className="block text-[11.5px] text-ink-soft">{phu}</span></span>
      <span className="text-[12px] tabular-nums text-ink-soft">Đã chốt <b className="text-ink">{c.so_da_chot}/{siSo}</b>{c.so_toi_luc > 0 && <> · <b className="text-amber-800">{c.so_toi_luc} em đã nộp {c.nv_moc}, chờ chốt</b></>}</span>
      <Nut nho bien={c.so_toi_luc ? 'chinh' : 'phu'} onClick={() => mo(c.chot)}>{xong ? 'Xem chốt' : 'Mở bảng chốt'}</Nut>
    </div>
  )
}
