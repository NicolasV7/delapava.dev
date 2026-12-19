import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import worker from '../worker/index.js';
import { securityHeaders } from '../worker/security-headers.js';

const rules = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
const [pattern, ...lines] = rules.split(/\r?\n\r?\n/)[0].split(/\r?\n/);
assert.equal(pattern, '/*');
const assetHeaders = Object.fromEntries(lines.map((line) => {
  const colon = line.indexOf(':');
  return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
}));
assert.deepEqual(securityHeaders, assetHeaders, 'Worker and static security headers must match');

const origin = 'https://delapava.dev';
const alias = 'https://delapava-dev.xz5zcpvkdr.workers.dev';
const views = [];
const env = {
  PAGE_VIEWS: { writeDataPoint: (point) => views.push(point) },
  ASSETS: {
    fetch(request) {
      const { pathname } = new URL(request.url);
      const type = pathname === '/favicon-32x32.png' ? 'image/png' : 'text/html';
      return new Response(null, {
        status: pathname === '/missing/' ? 404 : 200,
        headers: { 'Content-Type': type },
      });
    },
  },
};

function visit(url, { method = 'GET', destination = 'document', language = 'es-CO' } = {}) {
  const headers = { 'Accept-Language': language, 'Sec-Fetch-Dest': destination };
  return worker.fetch(new Request(url, { method, headers }), env);
}

function checkRedirect(response, status, location) {
  assert.equal(response.status, status);
  assert.equal(response.headers.get('Location'), location);
  for (const [name, value] of Object.entries(assetHeaders)) {
    assert.equal(response.headers.get(name), value, `HTTP ${status} must include ${name}`);
  }
}

for (const method of ['GET', 'HEAD']) {
  for (const path of ['/', '/en/projects/?ref=share', '/favicon-32x32.png']) {
    checkRedirect(await visit(alias + path, { method }), 308, origin + path);
  }
  for (const [language, locale] of [['es-CO', 'es'], ['en-US', 'en']]) {
    const home = await visit(origin + '/?ref=share', { method, language });
    checkRedirect(home, 302, `/${locale}/?ref=share`);
    assert.equal(home.headers.get('Vary'), 'Accept-Language');
    assert.equal(home.headers.get('Cache-Control'), 'no-store');
  }
}

const local = await visit('http://localhost/');
assert.equal(local.headers.has('Strict-Transport-Security'), false);

await visit(origin + '/es/', { method: 'HEAD' });
await visit(origin + '/es/', { destination: 'empty' });
await visit(origin + '/missing/');
await visit(origin + '/favicon-32x32.png');
await visit('https://localhost/es/');
assert.deepEqual(views, []);

const page = await visit(origin + '/es/proyectos/?ref=share');
assert.equal(page.status, 200);
assert.deepEqual(views, [{ blobs: ['/es/proyectos/'] }]);

const video = new Uint8Array(1000);
const range = await worker.fetch(new Request(origin + '/video/nequi-poc.mp4', { headers: { Range: 'bytes=10-19' } }), {
  ...env,
  ASSETS: { fetch: async () => new Response(video, { headers: { 'Content-Type': 'video/mp4' } }) },
});
assert.equal(range.status, 206);
assert.equal(range.headers.get('Content-Type'), 'video/mp4');
assert.equal(range.headers.get('Accept-Ranges'), 'bytes');
assert.equal(range.headers.get('Content-Range'), 'bytes 10-19/1000');
assert.equal(range.headers.get('Content-Length'), '10');
assert.equal((await range.arrayBuffer()).byteLength, 10);
for (const [name, value] of Object.entries(assetHeaders)) {
  assert.equal(range.headers.get(name), value, `206 must include ${name}`);
}
console.log('Verified security headers, redirects, language selection, page view data and video ranges.');
