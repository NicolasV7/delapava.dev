import { securityHeaders } from './security-headers.js';

const keyHeader = 'X-Like-Key';
const validKey = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// Use the same Durable Object for both translations. A retry never adds a second vote.
export class PostLikes {
  constructor(ctx) {
    this.storage = ctx.storage;
  }

  fetch(request) {
    const key = request.headers.get(keyHeader);
    const { kv } = this.storage;
    const result = this.storage.transactionSync(() => {
      const count = kv.get('count') ?? 0;
      const liked = key !== null && kv.get(key) === true;
      if (request.method !== 'PUT' || liked) return { count, liked };
      kv.put(key, true);
      kv.put('count', count + 1);
      return { count: count + 1, liked: true };
    });
    return Response.json(result);
  }
}

async function published(env, url, slug) {
  for (const prefix of ['/blog/', '/es/blog/']) {
    const path = new URL(prefix + slug + '/', url);
    const asset = await env.ASSETS.fetch(path, { method: 'HEAD' });
    if (asset.status === 200 && asset.headers.get('Content-Type')?.startsWith('text/html')) return true;
  }
  return false;
}

export async function handleLikes(request, env, url) {
  const headers = new Headers({
    ...securityHeaders,
    'Cache-Control': 'private, no-store',
    'Content-Type': 'application/json',
  });
  if (url.protocol !== 'https:') headers.delete('Strict-Transport-Security');
  const fail = (status) => new Response(null, { status, headers });
  const { method } = request;
  const slug = /^\/api\/likes\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(url.pathname)?.[1];
  if (!slug || slug.length > 120) return fail(404);
  if (method !== 'GET' && method !== 'PUT') {
    headers.set('Allow', 'GET, PUT');
    return fail(405);
  }
  const origin = request.headers.get('Origin');
  if ((method === 'PUT' || origin) && origin !== url.origin) return fail(403);
  const key = request.headers.get(keyHeader);
  if ((key !== null || method === 'PUT') && !validKey.test(key ?? '')) return fail(400);

  try {
    if (!await published(env, url, slug)) return fail(404);
    const counter = env.POST_LIKES.getByName(slug);
    const response = await counter.fetch('https://counter/', {
      method, headers: key ? { [keyHeader]: key } : {},
    });
    if (!response.ok) return fail(503);
    return new Response(response.body, { headers });
  } catch {
    return fail(503);
  }
}
