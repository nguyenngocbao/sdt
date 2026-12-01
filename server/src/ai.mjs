/* G6 — AI hẹp. Mặc định TẮT. Chỉ bật khi có AI_NHA_CUNG_CAP và AI_API_KEY ở môi trường máy chủ.
 * Khóa API không bao giờ ra trình duyệt. AI chỉ được trả JSON theo lược đồ cố định; câu hỏi phải qua bộ lọc rồi qua giáo viên duyệt. */
export const PROMPT_PHIEN_BAN = 'n5.2-v0.1'

export function cauHinhAi(env = process.env) {
  const nhaCungCap = (env.AI_NHA_CUNG_CAP ?? '').trim().toLowerCase()
  const khoa = (env.AI_API_KEY ?? '').trim()
  if (!nhaCungCap || !khoa) return null
  if (!['anthropic', 'openai'].includes(nhaCungCap)) return null
  const mac_dinh = nhaCungCap === 'anthropic' ? { url: 'https://api.anthropic.com', model: 'claude-sonnet-5-5' } : { url: 'https://api.openai.com', model: 'gpt-4o-mini' }
  return { nha_cung_cap: nhaCungCap, khoa, model: env.AI_MODEL?.trim() || mac_dinh.model, url: (env.AI_BASE_URL?.trim() || mac_dinh.url).replace(/\/+$/, ''), han_ms: Number(env.AI_HAN_MS) > 0 ? Number(env.AI_HAN_MS) : 15000 }
}

/** Gọi mô hình, trả chuỗi văn bản. Ném lỗi nếu mạng/HTTP lỗi. */
export async function goiMoHinh(cfg, he_thong, nguoi_dung) {
  const tin = AbortSignal.timeout(cfg.han_ms)
  if (cfg.nha_cung_cap === 'anthropic') {
    const r = await fetch(`${cfg.url}/v1/messages`, { method: 'POST', signal: tin, headers: { 'content-type': 'application/json', 'x-api-key': cfg.khoa, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: cfg.model, max_tokens: 400, temperature: 0, system: he_thong, messages: [{ role: 'user', content: nguoi_dung }] }) })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const d = await r.json()
    return (d.content ?? []).map((c) => c.text ?? '').join('')
  }
  const r = await fetch(`${cfg.url}/v1/chat/completions`, { method: 'POST', signal: tin, headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.khoa}` },
    body: JSON.stringify({ model: cfg.model, max_tokens: 400, temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: he_thong }, { role: 'user', content: nguoi_dung }] }) })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  const d = await r.json()
  return d.choices?.[0]?.message?.content ?? ''
}

/** Từ và cụm khiến câu thành đáp án hoặc mệnh lệnh. Câu gợi ý của hệ thống chỉ được là câu hỏi mở. */
const TU_CAM = [/đáp án/i, /\bem nên\b/i, /\bhãy\b/i, /\bphải\b/i, /tốt nhất/i, /chắc chắn/i, /\bsai\b/i, /\bđúng là\b/i, /\bthêm\b[^?]*\b(giấy|băng|keo|lớp)\b/i, /\d+\s*(g|gam|%)/i]

/** Kiểm câu hỏi AI trả về. Trả { ok, ly_do } — ly_do ghi vào nhật ký khi bị lọc. */
export function kiemCauHoi(cau) {
  if (typeof cau !== 'string') return { ok: false, ly_do: 'không phải chuỗi' }
  const c = cau.trim()
  if (c.length < 10 || c.length > 300) return { ok: false, ly_do: 'độ dài ngoài 10–300 ký tự' }
  if ((c.match(/\?/g) ?? []).length !== 1 || !c.endsWith('?')) return { ok: false, ly_do: 'phải đúng một câu hỏi, kết thúc bằng dấu hỏi' }
  if (/[\r\n]/.test(c)) return { ok: false, ly_do: 'nhiều dòng' }
  const cam = TU_CAM.find((re) => re.test(c))
  return cam ? { ok: false, ly_do: `chứa cụm bị cấm ${cam}` } : { ok: true }
}

/** Phân tích đầu ra của mô hình theo lược đồ: { can_goi_y: boolean, cau_hoi?: string, trich_dan?: string, do_chac_chan?: 0..1 }. */
export function docKetQua(chu) {
  let o
  try { o = JSON.parse(String(chu).trim().replace(/^```(?:json)?\s*|\s*```$/g, '')) } catch { return { loi: 'không phải JSON' } }
  if (!o || typeof o !== 'object' || typeof o.can_goi_y !== 'boolean') return { loi: 'thiếu can_goi_y' }
  if (!o.can_goi_y) return { can_goi_y: false }
  const dc = Number(o.do_chac_chan)
  return { can_goi_y: true, cau_hoi: o.cau_hoi, trich_dan: typeof o.trich_dan === 'string' ? o.trich_dan.slice(0, 300) : '', do_chac_chan: Number.isFinite(dc) && dc >= 0 && dc <= 1 ? dc : null }
}
