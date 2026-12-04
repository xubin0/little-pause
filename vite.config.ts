import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const isMacAppBuild = process.env.MACOS_APP === '1';
const assetPath = (path: string) => (isMacAppBuild ? `./${path}` : `/${path}`);

export default defineConfig({
  base: isMacAppBuild ? './' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Little Pause · Kitten Focus',
        short_name: 'Little Pause',
        description: 'A little focus, a little company. Your cosy kitten Pomodoro room.',
        theme_color: '#f8f6ef',
        background_color: '#f8f6ef',
        display: 'standalone',
        orientation: 'landscape',
        start_url: assetPath(''),
        icons: [
          { src: assetPath('icon-192.png'), sizes: '192x192', type: 'image/png' },
          { src: assetPath('icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,jpeg,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 4000000,
        cleanupOutdatedCaches: true,
        navigateFallback: assetPath('index.html'),
      },
    }),
  ],
});
