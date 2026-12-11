/** Logo cỏ bốn lá: bốn lá ứng với bốn hợp phần A, B, C, D. `toi` dùng trên nền xanh đậm. */
const LA = 'M16 15.2 C10.4 13.6 8.2 7.2 12 5 C14 3.9 15.5 5 16 6.6 C16.5 5 18 3.9 20 5 C23.8 7.2 21.6 13.6 16 15.2 Z'
const MAU = {
  sang: { la: ['#176c3e', '#2b8a50', '#3fae6a', '#1f7a46'], cuong: '#176c3e' },
  toi: { la: ['#ffffff', '#c9f0d4', '#7fd39b', '#e6f7ea'], cuong: '#7fd39b' },
}

export function CoBonLa({ tone = 'sang', size = 28 }: { tone?: 'sang' | 'toi'; size?: number }) {
  const m = MAU[tone]
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="flex-none">
      <path d="M16.5 17 Q18.5 24 23 28.5" fill="none" stroke={m.cuong} strokeWidth="2.2" strokeLinecap="round" />
      {[45, 135, 225, 315].map((g, i) => <path key={g} d={LA} fill={m.la[i]} transform={`rotate(${g} 16 16) translate(0 -0.9)`} />)}
    </svg>)
}

/** Hình cỏ kèm chữ "Student Digital Twin" nhỏ. `anChu` ẩn chữ trên màn hẹp (chỉ còn hình). */
export function Logo({ tone = 'sang', size = 28, anChu = false }: { tone?: 'sang' | 'toi'; size?: number; anChu?: boolean }) {
  return (
    <span className="sdt-logo" aria-label="Student Digital Twin">
      <CoBonLa tone={tone} size={size} />
      <span className={`sdt-logo-chu ${anChu ? 'hidden sm:inline' : ''}`} aria-hidden="true">Student Digital Twin</span>
    </span>)
}
