import { securityHeaders } from './security-headers.js';
import { handleLikes } from './likes.js';
export { PostLikes } from './likes.js';

function redirect(url, status, location, extraHeaders = {}) {
  const headers = { ...securityHeaders, ...extraHeaders, Location: location };
  if (url.protocol !== 'https:') delete headers['Strict-Transport-Security'];
  return new Response(null, { status, headers });
}

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  let start, end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!suffix) return null;
    start = Math.max(size - suffix, 0);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : size - 1;
  }
  if (start >= size || start > end) return null;
  return { start, end: Math.min(end, size - 1) };
}

async function serveAsset(request, env) {
  const asset = await env.ASSETS.fetch(request);
  const rangeHeader = request.headers.get('Range');
  if (!rangeHeader || request.method !== 'GET' || asset.status !== 200) return asset;
  const body = await asset.arrayBuffer();
  const headers = new Headers(asset.headers);
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  headers.set('Accept-Ranges', 'bytes');
  const range = parseRange(rangeHeader, body.byteLength);
  if (!range) {
    headers.set('Content-Range', `bytes */${body.byteLength}`);
    headers.set('Content-Length', '0');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${range.start}-${range.end}/${body.byteLength}`);
  headers.set('Content-Length', String(range.end - range.start + 1));
  return new Response(body.slice(range.start, range.end + 1), { status: 206, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'delapava-dev.xz5zcpvkdr.workers.dev') {
      return redirect(url, 308, `https://delapava.dev${url.pathname}${url.search}`);
    }

    if (url.pathname.startsWith('/api/likes/')) return handleLikes(request, env, url);

    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname === '/') {
      const languages = (request.headers.get('Accept-Language') || '')
        .split(',')
        .map((entry) => {
          const [language, ...parameters] = entry.trim().toLowerCase().split(';');
          const quality = parameters.find((parameter) => parameter.trim().startsWith('q='));
          const weight = quality === undefined ? 1 : Number(quality.trim().slice(2));
          return { language: language.trim(), weight };
        })
        .filter(({ weight }) => Number.isFinite(weight) && weight > 0 && weight <= 1)
        .sort((left, right) => right.weight - left.weight);
      const preferred = languages.find(({ language }) => /^(es|en)(-|$)/.test(language));
      const language = preferred?.language.startsWith('es') ? 'es' : 'en';
      return redirect(url, 302, `/${language}/${url.search}`, {
        Vary: 'Accept-Language',
        'Cache-Control': 'no-store',
      });
    }
    const response = await serveAsset(request, env);
    const navigation = request.method === 'GET' && request.headers.get('Sec-Fetch-Dest') === 'document';
    const html = response.status === 200 && response.headers.get('Content-Type')?.startsWith('text/html');
    if (url.hostname === 'delapava.dev' && navigation && html) {
      try {
        env.PAGE_VIEWS.writeDataPoint({ blobs: [url.pathname] });
      } catch {
        console.warn('Page view could not be recorded.');
      }
    }
    return response;
  },
};
