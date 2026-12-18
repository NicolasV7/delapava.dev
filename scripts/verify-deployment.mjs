import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';

const files = await readdir('dist', { recursive: true });
const pages = files.filter((file) => file.endsWith('/index.html'));
assert(pages.includes('es/index.html') && pages.includes('en/index.html'), 'Missing homepage');

async function verify(file) {
  const expected = await readFile(`dist/${file}`, 'utf8');
  const url = new URL(file.replace(/index\.html$/, ''), 'https://delapava.dev/');
  if (process.env.GITHUB_SHA) url.searchParams.set('release', process.env.GITHUB_SHA);

  // Allow time for the new version to reach Cloudflare's edge.
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8000) });
      assert.equal(response.status, 200, `${url.pathname} returned HTTP ${response.status}`);
      const actual = await response.text();
      assert(actual === expected, `${url.pathname} does not match the build`);
      console.log(`Verified ${url.pathname}`);
      return;
    } catch (error) {
      if (attempt === 6) throw error;
      await wait(5000);
    }
  }
}

await Promise.all(pages.map(verify));
