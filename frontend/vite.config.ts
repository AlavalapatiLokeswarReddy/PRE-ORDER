import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { ProxyOptions } from 'vite'

const apiTarget = process.env.EATGO_API_TARGET || 'http://127.0.0.1:8080'
const frontendPort = Number(process.env.EATGO_FRONTEND_PORT || 3000)

// Browser calls go to Vite first and are then proxied to Spring. Removing the
// browser Origin header keeps local development independent of whichever host
// name or free port Vite selected; CORS is only needed for direct API access.
const localApiProxy: ProxyOptions = {
  target: apiTarget,
  changeOrigin: true,
  configure: (proxy) => {
    proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: frontendPort,
    strictPort: true,
    proxy: {
      '/api': localApiProxy,
      '/auth': localApiProxy,
    },
  },
})
