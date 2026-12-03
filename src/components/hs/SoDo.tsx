import { useRef, useState } from 'react'
import { Nut } from '../ui/Ui'

/* Vẽ sơ đồ NV3: thêm điểm tựa, mũi tên tải, vùng biến dạng, mặt cầu; kéo để dời, xoá, hoàn tác. Xuất thành ảnh PNG. */
type Loai = 'tua' | 'tai' | 'vung' | 'cau'
interface Hinh { id: number; loai: Loai; x: number; y: number }
const TEN: Record<Loai, string> = { cau: 'Mặt cầu', tua: 'Điểm tựa', tai: 'Mũi tên tải', vung: 'Vùng biến dạng' }
const W = 480, H = 240

function ve(g: CanvasRenderingContext2D, h: Hinh, chon: boolean) {
  g.lineWidth = chon ? 4 : 3
  if (h.loai === 'tua') { g.fillStyle = '#1f7a4d'; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x - 18, h.y + 30); g.lineTo(h.x + 18, h.y + 30); g.closePath(); g.fill(); if (chon) { g.strokeStyle = '#f59e0b'; g.stroke() } }
  else if (h.loai === 'tai') { g.strokeStyle = g.fillStyle = chon ? '#f59e0b' : '#dc2626'; g.beginPath(); g.moveTo(h.x, h.y - 48); g.lineTo(h.x, h.y - 10); g.stroke(); g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x - 10, h.y - 14); g.lineTo(h.x + 10, h.y - 14); g.closePath(); g.fill() }
  else if (h.loai === 'vung') { g.strokeStyle = chon ? '#f59e0b' : '#7c3aed'; g.setLineDash([7, 5]); g.beginPath(); g.ellipse(h.x, h.y, 52, 24, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]) }
  else { g.fillStyle = '#fff7d6'; g.strokeStyle = chon ? '#f59e0b' : '#8a7f58'; g.fillRect(h.x - 170, h.y - 6, 340, 12); g.strokeRect(h.x - 170, h.y - 6, 340, 12) }
}
function veTat(c: HTMLCanvasElement, ds: Hinh[], chon: number | null) {
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H)
  for (const h of [...ds].sort((a, b) => Number(b.loai === 'cau') - Number(a.loai === 'cau'))) ve(g, h, h.id === chon)
}

export function SoDo({ xong, dong }: { xong: (png: string) => void; dong: () => void }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const [ds, setDs] = useState<Hinh[]>([]); const [cu, setCu] = useState<Hinh[][]>([]); const [chon, setChon] = useState<number | null>(null)
  const keo = useRef<number | null>(null)
  const dat = (moi: Hinh[], c = chon) => { setDs(moi); if (ref.current) veTat(ref.current, moi, c) }
  const ghi = () => setCu((x) => [...x.slice(-30), ds])
  const them = (loai: Loai) => { ghi(); const id = Date.now(); const n = ds.filter((h) => h.loai === loai).length; setChon(id); dat([...ds, { id, loai, x: loai === 'tua' ? 100 + n * 280 : 240 + n * 30, y: loai === 'cau' ? 130 : loai === 'tua' ? 138 : loai === 'tai' ? 122 : 130 }], id) }
  const toaDo = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H } }
  const bam = (e: React.PointerEvent) => {
    const p = toaDo(e)
    const h = [...ds].reverse().find((x) => x.loai !== 'cau' && Math.abs(x.x - p.x) < 40 && Math.abs(x.y - p.y) < 45) ?? ds.find((x) => x.loai === 'cau' && Math.abs(x.y - p.y) < 14)
    setChon(h?.id ?? null); if (ref.current) veTat(ref.current, ds, h?.id ?? null)
    if (h) { ghi(); keo.current = h.id; e.currentTarget.setPointerCapture(e.pointerId) }
  }
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-3">
      <div className="mb-2 flex flex-wrap gap-1.5">
        {(Object.keys(TEN) as Loai[]).map((l) => <Nut key={l} nho type="button" onClick={() => them(l)}>+ {TEN[l]}</Nut>)}
        <Nut nho type="button" disabled={chon === null} onClick={() => { ghi(); setChon(null); dat(ds.filter((h) => h.id !== chon), null) }}>Xoá hình đang chọn</Nut>
        <Nut nho type="button" disabled={!cu.length} onClick={() => { const t = cu[cu.length - 1]; setCu(cu.slice(0, -1)); dat(t, null); setChon(null) }}>Hoàn tác</Nut>
      </div>
      <canvas ref={(c) => { ref.current = c; if (c) veTat(c, ds, chon) }} width={W} height={H} className="w-full touch-none rounded-lg border border-line bg-white" aria-label="Khung vẽ sơ đồ. Nếu khó vẽ, em có thể tải ảnh bản vẽ tay."
        onPointerDown={bam} onPointerMove={(e) => { if (keo.current !== null) { const p = toaDo(e); dat(ds.map((h) => (h.id === keo.current ? { ...h, ...p } : h)), keo.current) } }} onPointerUp={() => { keo.current = null }} />
      <div className="mt-2 flex justify-end gap-2"><Nut nho type="button" onClick={dong}>Đóng</Nut><Nut nho bien="chinh" type="button" disabled={!ds.length} onClick={() => { veTat(ref.current!, ds, null); xong(ref.current!.toDataURL('image/png')) }}>Dùng sơ đồ này</Nut></div>
    </div>
  )
}
