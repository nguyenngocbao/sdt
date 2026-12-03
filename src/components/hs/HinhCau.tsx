/* Hình minh hoạ vẽ bằng mã: hai trụ và một mặt cầu giấy (phẳng, gấp nếp, ống, hộp, giàn). */
const TEN: Record<string, string> = {
  phang: 'Mẫu A · giấy phẳng', gap: 'Mẫu B · giấy gấp nếp', phang_tai: 'Mẫu phẳng khi đặt tải', gap_tai: 'Mẫu gấp nếp khi đặt tải',
  phang_mau: 'Phẳng', gap_mau: 'Gấp nếp', ong: 'Cuộn ống', hop: 'Tiết diện hộp', ong_mau: 'Ống', hop_mau: 'Hộp', gian: 'Cầu giàn giấy',
}

function MatCau({ ten }: { ten: string }) {
  const giay = { fill: '#fffdf4', stroke: '#9a8f6a', strokeWidth: 1.4, strokeLinejoin: 'round' as const }
  if (ten.startsWith('phang')) return ten === 'phang_tai'
    ? <path d="M18 44 Q80 82 142 44 L142 48 Q80 88 18 48 Z" {...giay} />
    : <path d="M18 42 H142 V47 H18 Z" {...giay} />
  if (ten.startsWith('gap')) {
    const vong = ten === 'gap_tai' ? 5 : 0
    const d = Array.from({ length: 13 }, (_, i) => { const x = 18 + i * (124 / 12); return `${x},${(i % 2 ? 34 : 46) + Math.sin((i / 12) * Math.PI) * vong}` }).join(' ')
    return <polyline points={d} fill="none" stroke="#8a7f58" strokeWidth="3" strokeLinejoin="round" />
  }
  if (ten.startsWith('ong')) return <g {...giay}>{[34, 46].map((y) => <rect key={y} x="18" y={y - 6} width="124" height="11" rx="5.5" />)}</g>
  if (ten.startsWith('hop')) return <g {...giay}><path d="M18 30 H136 L142 36 H24 Z" /><path d="M24 36 H142 V49 H24 Z" /><path d="M18 30 L24 36 V49 L18 43 Z" /></g>
  return <g stroke="#8a7f58" strokeWidth="2.5" fill="none" strokeLinejoin="round"><path d="M18 46 H142 M38 22 H122 M18 46 L38 22 L59 46 L80 22 L101 46 L122 22 L142 46" /></g>
}

export function HinhCau({ ten }: { ten: string }) {
  const tai = ten.endsWith('_tai')
  return (
    <figure className="m-0 rounded-xl border border-line bg-gradient-to-b from-sky to-white p-2">
      <svg viewBox="0 0 160 96" width="100%" role="img" aria-label={TEN[ten] ?? ten}>
        <rect x="8" y="48" width="22" height="34" rx="3" fill="#c9a97a" /><rect x="130" y="48" width="22" height="34" rx="3" fill="#c9a97a" />
        <rect x="0" y="82" width="160" height="6" fill="#dfe8df" />
        <MatCau ten={ten} />
        {tai && <g><rect x="68" y={ten === 'phang_tai' ? 40 : 24} width="24" height="18" rx="3" fill="#475569" /><text x="80" y={ten === 'phang_tai' ? 52 : 36} textAnchor="middle" fontSize="8" fill="#fff">tải</text></g>}
      </svg>
      <figcaption className="text-center text-[11px] font-semibold text-ink-soft">{TEN[ten] ?? ten}</figcaption>
    </figure>
  )
}
