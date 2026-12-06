/* Ảnh cầu giấy trong bài làm (G27). Ảnh minh họa do AI tạo (xem docs/modules/web/README.md), WebP 1200×800 tỉ lệ 3:2.
 * Tên hình do máy chủ gửi (server/src/nv-man.mjs). Hình nhỏ "_mau" dùng lại ảnh của hình lớn cùng mẫu. */
const ANH = {
  phang: new URL('../../assets/hinh/cau-phang.webp', import.meta.url).href,
  gap: new URL('../../assets/hinh/cau-gap.webp', import.meta.url).href,
  phang_tai: new URL('../../assets/hinh/cau-phang-tai.webp', import.meta.url).href,
  gap_tai: new URL('../../assets/hinh/cau-gap-tai.webp', import.meta.url).href,
  ong: new URL('../../assets/hinh/cau-ong.webp', import.meta.url).href,
  hop: new URL('../../assets/hinh/cau-hop.webp', import.meta.url).href,
  gian: new URL('../../assets/hinh/cau-gian.webp', import.meta.url).href,
} as const
const GOC: Record<string, keyof typeof ANH> = { phang_mau: 'phang', gap_mau: 'gap', ong_mau: 'ong', hop_mau: 'hop' }

const TEN: Record<string, string> = {
  phang: 'Mẫu A · giấy phẳng', gap: 'Mẫu B · giấy gấp nếp', phang_tai: 'Mẫu phẳng khi đặt tải', gap_tai: 'Mẫu gấp nếp khi đặt tải',
  phang_mau: 'Phẳng', gap_mau: 'Gấp nếp', ong: 'Cuộn ống', hop: 'Tiết diện hộp', ong_mau: 'Ống', hop_mau: 'Hộp', gian: 'Cầu giàn giấy',
}

export function HinhCau({ ten }: { ten: string }) {
  const goc = (GOC[ten] ?? ten) as keyof typeof ANH
  const ten_hien = TEN[ten] ?? ten
  return (
    <figure className="hs-fig">
      <img src={ANH[goc]} width={1200} height={800} loading="lazy" decoding="async" alt={ten_hien} />
      <figcaption>{ten_hien}</figcaption>
    </figure>
  )
}
