import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { META_CSP } from './src/security/policy';
import { readFileSync } from 'node:fs';
const siteOrigin = JSON.parse(readFileSync(new URL('./site-origin.json', import.meta.url), 'utf8')).origin as string;

const pages = process.env.GITHUB_PAGES === 'true';
// Repository Pages needs its prefix; a Pages custom domain needs '/'.
const base = process.env.SITE_BASE || (pages ? '/supragna2k27-website/' : '/');

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), {
    name: 'official-site-origin',
    transformIndexHtml(html) { return html.replaceAll('__SITE_ORIGIN__', siteOrigin); },
  }, {
    name: 'production-content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: META_CSP }, injectTo: 'head-prepend' }];
    },
  }, {
    name: 'github-pages-public-assets',
    apply: 'build',
    renderChunk(code) {
      if (!pages) return null;
      // Public asset strings in Three.js and JSX are not rewritten by Vite's HTML/CSS handling.
      return {
        code: code.replace(/(["'`])\/(images|models|fonts|sounds|videos|svgs|assets)\//g, `$1${base}$2/`)
          .replace(/(["'`])\/(logo\.png|favicon\.png)/g, `$1${base}$2`),
        map: null,
      };
    },
  }],
  server: {
    host: "127.0.0.1",
    fs: {
      strict: true,
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx}', '**/.git/**', '**/.secrets', '**/.secrets/**', '**/.dev.vars*'],
    },
    hmr: {
      overlay: false
    },
    watch: {
      ignored: ['**/node_modules/**', '**/.git/**', '**/dist/**']
    }
  }
})
