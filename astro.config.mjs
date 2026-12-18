// @ts-check
import { defineConfig } from 'astro/config';
import { pitMediaIntegration } from './src/lib/pit-media.mjs';

// Custom domain: https://lifechen.cn/
export default defineConfig({
  site: 'https://lifechen.cn',
  base: '/',
  trailingSlash: 'always',
  integrations: [pitMediaIntegration()],
});
