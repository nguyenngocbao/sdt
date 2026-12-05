/* Sơ đồ mạng nhện (radar) cho 4 hợp phần. Ba lớp: % nhiệm vụ đã nộp có gợi ý hệ thống, tiến độ làm nhiệm vụ (0–1) và mức thầy cô chấm (1–4, chỉ vẽ khi đã chấm). */
export interface TrucRadar { ma: string; ten: string; tien_do: number; muc_gv: number | null; ti_le_ai?: number | null }

export function Radar({ truc, size = 280 }: { truc: TrucRadar[]; size?: number }) {
  const c = size / 2, R = size / 2 - 52, n = truc.length
  const goc = (i: number) => (-Math.PI / 2) + (i * 2 * Math.PI) / n
  const diem = (i: number, t: number) => [c + R * t * Math.cos(goc(i)), c + R * t * Math.sin(goc(i))] as const
  const da = (vals: (number | null)[]) => vals.map((v, i) => diem(i, v ?? 0).join(',')).join(' ')
  const coMuc = truc.some((t) => t.muc_gv !== null)
  const mo = (t: TrucRadar) => `${t.ten}: đã nộp ${Math.round(t.tien_do * 100)}% nhiệm vụ${t.ti_le_ai != null ? `, ${t.ti_le_ai}% có gợi ý hệ thống` : ''}${t.muc_gv !== null ? `, mức thầy cô chấm ${t.muc_gv}/4` : ', chưa chấm'}`
  return (
    <figure className="m-0">
      {/* Nhãn trên hình chỉ là mã + %, đủ lớn để đọc trên điện thoại; tên đầy đủ nằm ở bảng của màn dùng radar. */}
      <svg viewBox={`-24 0 ${size + 48} ${size}`} width="100%" className="mx-auto block" style={{ maxWidth: size + 48 }} role="img" aria-label={truc.map(mo).join('. ')}>
        {[0.25, 0.5, 0.75, 1].map((t) => <polygon key={t} points={truc.map((_, i) => diem(i, t).join(',')).join(' ')} fill="none" stroke="#e2eaf0" strokeWidth="1" />)}
        {truc.map((_, i) => <line key={i} x1={c} y1={c} x2={diem(i, 1)[0]} y2={diem(i, 1)[1]} stroke="#e2eaf0" />)}
        <polygon points={da(truc.map((t) => t.tien_do))} fill="rgba(31,138,84,.18)" stroke="#1f8a54" strokeWidth="2" strokeLinejoin="round" />
        <polygon points={da(truc.map((t) => (t.ti_le_ai ?? 0) / 100))} fill="rgba(217,119,6,.12)" stroke="#d97706" strokeWidth="2" strokeDasharray="2 3" strokeLinejoin="round" />
        {coMuc && <polygon points={da(truc.map((t) => (t.muc_gv === null ? 0 : t.muc_gv / 4)))} fill="rgba(122,91,208,.14)" stroke="#7a5bd0" strokeWidth="2" strokeDasharray="5 3" strokeLinejoin="round" />}
        {truc.map((t, i) => t.muc_gv === null ? null : <circle key={`m${t.ma}`} cx={diem(i, t.muc_gv / 4)[0]} cy={diem(i, t.muc_gv / 4)[1]} r="4" fill="#7a5bd0" />)}
        {truc.map((t, i) => { const [x, y] = diem(i, 1.2); return (
          <text key={t.ma} x={x} y={y} textAnchor={x < c - 4 ? 'end' : x > c + 4 ? 'start' : 'middle'} dominantBaseline="middle" fontSize="15" fontWeight="700" fill="#17324a">
            <tspan x={x}>{t.ma}</tspan><tspan x={x} dy="16" fontSize="13" fontWeight="500" fill="#5b7186">{Math.round(t.tien_do * 100)}%</tspan>{t.ti_le_ai != null && <tspan x={x} dy="15" fontSize="12" fontWeight="500" fill="#b45309">gợi ý {t.ti_le_ai}%</tspan>}
          </text>) })}
      </svg>
      <figcaption className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11.5px] text-ink-soft">
        <span className="w-full text-center text-[12px] text-ink">{truc.map((t) => <span key={t.ma} className="mx-1.5 inline-block"><b className="text-brand-700">{t.ma}</b> {t.ten}</span>)}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-4 rounded-sm bg-brand-500" />Tiến độ nhiệm vụ</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-0 w-4 border-t-2 border-dotted border-[#d97706]" />% bài đã nộp có gợi ý hệ thống</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-0 w-4 border-t-2 border-dashed border-[#7a5bd0]" />{coMuc ? 'Mức thầy cô chấm (trên 4)' : 'Mức thầy cô chấm: chưa có'}</span>
      </figcaption>
    </figure>
  )
}
