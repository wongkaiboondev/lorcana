import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://lorcana-cards.vercel.app',
  output: 'static',
  trailingSlash: 'never',
  integrations: [sitemap()],
  server: {
    port: 3000,
  },
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});
