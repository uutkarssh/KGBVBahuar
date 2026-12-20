import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages serves the site under /KGBVBahuar/, but Vercel serves dist/ at
// the site root. VERCEL is set automatically in every Vercel build.
const base = process.env.VERCEL ? '/' : '/KGBVBahuar/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/pwa-192.png', 'icons/pwa-512.png', 'icons/maskable-512.png'],
      manifest: {
        name: 'KGBV मांग पत्र',
        short_name: 'मांग पत्र',
        description: 'KGBV मीरजापुर हेतु ऑफ़लाइन मांग पत्र निर्माण ऐप',
        lang: 'hi',
        dir: 'ltr',
        theme_color: '#FFD93D',
        background_color: '#FFF8EC',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,woff}'],
        navigateFallback: 'index.html',
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  build: { sourcemap: false },
})
