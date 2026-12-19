import { securityHeaders } from './security-headers.js';

function redirect(url, status, location, extraHeaders = {}) {
  const headers = { ...securityHeaders, ...extraHeaders, Location: location };
  if (url.protocol !== 'https:') delete headers['Strict-Transport-Security'];
  return new Response(null, { status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'delapava-dev.xz5zcpvkdr.workers.dev') {
      return redirect(url, 308, `https://delapava.dev${url.pathname}${url.search}`);
    }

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
    const response = await env.ASSETS.fetch(request);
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
