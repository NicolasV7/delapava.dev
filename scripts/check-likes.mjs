import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createTestHarness } from 'wrangler';
import { securityHeaders } from '../worker/security-headers.js';

const pages = (await readdir('dist', { recursive: true }))
  .filter((name) => /^(?:es\/)?blog\/[^/]+\/index\.html$/.test(name));
assert(pages.length, 'Build the blog before checking likes');
for (const page of pages) {
  const slug = page.split('/').at(-2);
  const html = await readFile(`dist/${page}`, 'utf8');
  assert.equal(html.split(`data-like="${slug}"`).length - 1, 2, `Invalid like buttons on ${page}`);
}

// All requests and storage are isolated inside Wrangler's local runtime.
const server = createTestHarness({ workers: [{ configPath: './wrangler.jsonc' }] });
const slug = pages[0].split('/').at(-2);
const origin = 'https://blog.test';
const endpoint = `${origin}/api/likes/${slug}`;
const key = crypto.randomUUID();

async function request(method, id, status = 200, source = origin, url = endpoint) {
  const headers = {};
  if (id) headers['X-Like-Key'] = id;
  if (source) headers.Origin = source;
  const response = await server.getWorker().fetch(url, { method, headers });
  assert.equal(response.status, status, `${method} ${url}`);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert(!response.headers.has('Set-Cookie'));
  for (const [name, value] of Object.entries(securityHeaders)) {
    assert.equal(response.headers.get(name), value, `Missing ${name}`);
  }
  if (response.ok) return response.json();
  await response.body?.cancel();
}

try {
  await server.listen();
  const worker = server.getWorker();
  await request('POST', key, 405);
  await request('PUT', null, 400);
  await request('PUT', 'invalid', 400);
  await request('PUT', key, 403, null);
  await request('PUT', key, 403, 'https://other.test');
  await request('PUT', key, 404, origin, origin + '/api/likes/missing-article');
  assert.deepEqual(await worker.listDurableObjectIds('POST_LIKES'), []);
  assert.deepEqual(await request('GET', null, 200, null), { count: 0, liked: false });

  const retries = await Promise.all(Array.from({ length: 10 }, () => request('PUT', key)));
  for (const result of retries) assert.deepEqual(result, { count: 1, liked: true });

  const readers = Array.from({ length: 10 }, () => crypto.randomUUID());
  await Promise.all(readers.map((id) => request('PUT', id)));
  const count = readers.length + 1;
  assert.equal((await worker.listDurableObjectIds('POST_LIKES')).length, 1);
  await worker.evictDurableObject('POST_LIKES', { name: slug });
  assert.deepEqual(await request('GET'), { count, liked: false });
  assert.deepEqual(await request('GET', key), { count, liked: true });
  assert.deepEqual(await request('PUT', readers[0]), { count, liked: true });
  console.log('Verified article buttons, unique likes, concurrent writes and persistent counts.');
} finally {
  await server.close();
}
