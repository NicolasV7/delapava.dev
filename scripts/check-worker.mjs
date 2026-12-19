import assert from 'node:assert/strict';
import worker from '../worker/index.js';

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

function visit(url, method = 'GET', destination = 'document') {
  const headers = { 'Accept-Language': 'es-CO', 'Sec-Fetch-Dest': destination };
  return worker.fetch(new Request(url, { method, headers }), env);
}

for (const path of ['/', '/en/projects/?ref=share', '/favicon-32x32.png']) {
  const redirect = await visit(alias + path);
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('Location'), origin + path);
}

const home = await visit(origin + '/?ref=share');
assert.equal(home.status, 302);
assert.equal(home.headers.get('Location'), '/es/?ref=share');
assert.equal(home.headers.get('Vary'), 'Accept-Language');

await visit(origin + '/es/', 'HEAD');
await visit(origin + '/es/', 'GET', 'empty');
await visit(origin + '/missing/');
await visit(origin + '/favicon-32x32.png');
await visit('https://localhost/es/');
assert.deepEqual(views, []);

const page = await visit(origin + '/es/proyectos/?ref=share');
assert.equal(page.status, 200);
assert.deepEqual(views, [{ blobs: ['/es/proyectos/'] }]);
console.log('Verified domain redirects, language selection and page view data.');
