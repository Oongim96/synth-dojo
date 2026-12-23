import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages 프로젝트 주소(https://<user>.github.io/synth-dojo/)에 맞춘 base 경로
export default defineConfig({
  base: '/synth-dojo/',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      // 사용법 그림은 지하철처럼 인터넷이 없는 곳에서도 보이게 미리 받아 둬요
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'mm2-editor-guide/*.png'],
      manifest: {
        name: '신스 도조',
        short_name: '신스 도조',
        description: '신디사이저 기초를 한 장씩 넘기며 배우는 한국어 실습 앱',
        lang: 'ko',
        theme_color: '#5a3fd0',
        background_color: '#eef0f4',
        display: 'standalone',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' }
        ]
      },
      workbox: {
        // 커스텀 비주얼 MM2 에디터는 따로 떨어진 페이지라서 앱 화면으로 바꿔치지 않아요
        navigateFallbackDenylist: [/\/mm2-editor\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }, cacheableResponse: { statuses: [0, 200] } }
          }
        ]
      }
    })
  ]
});
