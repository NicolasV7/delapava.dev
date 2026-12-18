// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://delapava.dev',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: true },
  },
  redirects: { '/': '/en/' },
  // Keep the code samples compatible with the site's style-src policy.
  markdown: { syntaxHighlight: false },
  compressHTML: true,
  build: {
    // Everything external so the CSP can stay 'self' with no inline allowances.
    inlineStylesheets: 'never',
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
});
