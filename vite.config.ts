import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'SIRA',
        short_name: 'SIRA',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        // Hex autorisés ici : le manifest ne peut pas lire les variables CSS.
        // Ce sont green-700 et neutral-50 de docs/design/couleurs-v1.md.
        theme_color: '#00853F',
        background_color: '#F4F2EF',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Le code et les polices sont précachés à l'installation. Les images des énigmes
        // (public/content/img/) sont mises en cache à la volée : voir runtimeCaching.
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // Dès sa première activation, le service worker prend en charge la page déjà ouverte.
        // Sans cela, à la première visite, aucune image ne passe par son cache avant un rechargement.
        clientsClaim: true,
        runtimeCaching: [
          {
            // « Cache d'abord » : une image déjà vue ne se retélécharge plus. Chaque image porte le
            // nom de son empreinte : une image modifiée change de nom, l'ancienne n'est plus demandée
            // et finit supprimée par les limites ci-dessous (les moins utilisées partent d'abord).
            urlPattern: /\/content\/img\/.+\.webp$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'sira-images',
              // 17 régions × environ 20 images : 400 couvre tout le Tour, sans croître indéfiniment.
              expiration: {
                maxEntries: 400,
                maxAgeSeconds: 60 * 60 * 24 * 90,
                purgeOnQuotaError: true,
              },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
