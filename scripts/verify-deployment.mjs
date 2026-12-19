import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { securityHeaders } from '../worker/security-headers.js';

const files = await readdir('dist', { recursive: true });
const pages = files.filter((file) => file.endsWith('/index.html'));
const posts = new Set(pages.flatMap((page) => page.match(/^(?:es\/)?blog\/([^/]+)\/index\.html$/)?.slice(1) ?? []));
assert(pages.includes('es/index.html') && pages.includes('en/index.html'), 'Missing homepage');

async function verify(url, check, options = {}) {
  // Allow time for the new version to reach Cloudflare's edge.
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const response = await fetch(url, { ...options, redirect: 'manual', signal: AbortSignal.timeout(8000) });
      await check(response);
      for (const [name, value] of Object.entries(securityHeaders)) {
        assert.equal(response.headers.get(name), value, `${url.host}${url.pathname} has missing or incorrect ${name}`);
      }
      console.log(`Verified HTTP ${response.status} and security headers on ${url.host}${url.pathname}`);
      return;
    } catch (error) {
      if (attempt === 6) throw error;
      await wait(5000);
    }
  }
}

async function verifyPage(file) {
  const expected = await readFile(`dist/${file}`, 'utf8');
  const url = new URL(file.replace(/index\.html$/, ''), 'https://delapava.dev/');
  if (process.env.GITHUB_SHA) url.searchParams.set('release', process.env.GITHUB_SHA);
  await verify(url, async (response) => {
    assert.equal(response.status, 200, `${url.pathname} returned HTTP ${response.status}`);
    const actual = await response.text();
    assert(actual === expected, `${url.pathname} does not match the build`);
  });
}

function verifyRedirect(address, status, target, language) {
  const url = new URL(address);
  const headers = language ? { 'Accept-Language': language } : {};
  return verify(url, (response) => {
    assert.equal(response.status, status, `Unexpected status for ${url}`);
    const location = response.headers.get('Location');
    assert(location, `Missing redirect target for ${url}`);
    assert.equal(new URL(location, url).href, new URL(target, url).href);
    if (language) {
      const vary = response.headers.get('Vary')?.toLowerCase().split(/\s*,\s*/);
      assert(vary?.includes('accept-language'), 'Language redirect must vary by Accept-Language');
      assert.equal(response.headers.get('Cache-Control'), 'no-store', 'Language redirect must use no-store');
    }
  }, { method: 'HEAD', headers });
}

await Promise.all([
  ...pages.map(verifyPage),
  ...Array.from(posts, (slug) => verify(new URL(`https://delapava.dev/api/likes/${slug}`), async (response) => {
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    const { count, liked } = await response.json();
    assert(Number.isSafeInteger(count) && count >= 0);
    assert.equal(liked, false);
  })),
  verify(new URL('https://delapava.dev/video/nequi-poc.mp4'), (response) => {
    assert.equal(response.status, 206);
    assert.equal(response.headers.get('Content-Type'), 'video/mp4');
    assert.equal(response.headers.get('Accept-Ranges'), 'bytes');
    assert.match(response.headers.get('Content-Range') ?? '', /^bytes 0-99\/\d+$/);
    assert.equal(response.headers.get('Content-Length'), '100');
  }, { headers: { Range: 'bytes=0-99' } }),
  verifyRedirect('https://delapava.dev/?ref=check', 302, '/es/?ref=check', 'es-CO'),
  verifyRedirect('https://delapava.dev/?ref=check', 302, '/en/?ref=check', 'en-US'),
  verifyRedirect('https://delapava-dev.xz5zcpvkdr.workers.dev/es/?ref=check', 308, 'https://delapava.dev/es/?ref=check'),
  verifyRedirect('https://delapava.dev/favicon.svg', 301, '/favicon-32x32.png'),
]);
