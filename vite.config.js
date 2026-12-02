import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const privacyPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "worker-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

export default defineConfig({
  plugins: [react(), {
    name: 'replay-production-privacy',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler: () => [{
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: privacyPolicy },
        injectTo: 'head-prepend',
      }],
    },
  }],
  base: './',
  build: {target:'es2020'},
});
