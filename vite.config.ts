import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.svg'],
      manifest: {
        name: 'ExLibris – Dein digitales Bücherregal',
        short_name: 'ExLibris',
        description:
          'Scanne Bücher per ISBN, gestalte dein persönliches Bücherregal mit Buchrücken & Dekorationen und besuche die Regale deiner Freunde.',
        theme_color: '#F6EFE6',
        background_color: '#F6EFE6',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
});
