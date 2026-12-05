import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

/**
 * Hai cổng là hai trang HTML riêng. Quy tắc này phải khớp với nginx.conf:
 *   /giaovien/*, /quantri/*  → giaovien.html (cổng giáo viên, quản trị)
 *   mọi đường dẫn khác       → index.html    (cổng học sinh)
 * Đường dẫn cũ chuyển hướng 301: /hoc-sinh… và /dang-nhap/hoc-sinh → /,
 * /giao-vien… → /giaovien, /quan-tri… → /quantri.
 */
const CU: [RegExp, string][] = [
  [/^\/(dang-nhap\/)?hoc-sinh(\/.*)?$/, '/'],
  [/^\/(dang-nhap\/)?giao-vien(\/.*)?$/, '/giaovien'],
  [/^\/(dang-nhap\/)?quan-tri(\/.*)?$/, '/quantri'],
]
const dinhTuyenCong: Connect.NextHandleFunction = (req, res, next) => {
  const path = (req.url ?? '/').split('?')[0]
  const cu = CU.find(([re]) => re.test(path))
  if (cu) { res.statusCode = 301; res.setHeader('location', cu[1]); res.end(); return }
  if (/^\/(giaovien|quantri)(\/|$)/.test(path)) req.url = '/giaovien.html'
  next()
}
const congRieng = (): Plugin => ({
  name: 'sdt-cong-rieng',
  configureServer: (server) => { server.middlewares.use(dinhTuyenCong) },
  configurePreviewServer: (server) => { server.middlewares.use(dinhTuyenCong) },
})

export default defineConfig({
  plugins: [congRieng(), react(), tailwindcss()],
  // Các URL sâu như /giaovien/cham: asset phải luôn lấy từ gốc host.
  base: '/',
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        giaovien: resolve(import.meta.dirname, 'giaovien.html'),
      },
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:4000',
      '/health': 'http://localhost:4000',
    },
  },
})
