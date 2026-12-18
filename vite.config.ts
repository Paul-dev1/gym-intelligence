import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

function isPublicKey(key: string) {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  try {
    const parts = key.split('.');
    if (parts.length !== 3) return false;
    return (JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as { role?: string }).role === 'anon';
  } catch {
    return false;
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (env.VITE_SUPABASE_PUBLISHABLE_KEY && !isPublicKey(env.VITE_SUPABASE_PUBLISHABLE_KEY)) {
    throw new Error('Für den Freundesbereich ist ausschließlich ein öffentlicher Supabase Publishable- oder anon-Schlüssel zulässig.');
  }
  return ({
  // Relative asset paths also support GitHub Pages project subdirectories.
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'GYM INTELLIGENCE',
        short_name: 'GYM INTEL',
        description: 'Dein lokaler Krafttraining-Tracker',
        lang: 'de',
        theme_color: '#0b0b0e',
        background_color: '#0b0b0e',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html'
      }
    })
  ]
  });
});
