const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-like]')];
const slug = buttons[0]?.dataset.like;

if (slug) setupLikes(slug);

// A read/write transaction serializes first clicks across tabs, including both translations.
function articleKey(slug: string, create: boolean) {
  return new Promise<string | null>((resolve, reject) => {
    const open = indexedDB.open('post-likes', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('articles');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('articles', create ? 'readwrite' : 'readonly');
      const store = tx.objectStore('articles');
      const read = store.get(slug);
      let id: string | null = null;
      read.onsuccess = () => {
        id = read.result ?? null;
        if (create && !id) {
          id = crypto.randomUUID();
          store.add(id, slug);
        }
      };
      tx.oncomplete = () => resolve(id);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

function setupLikes(slug: string) {
  const es = document.documentElement.lang === 'es';
  const format = new Intl.NumberFormat(es ? 'es-CO' : 'en-US');
  const endpoint = `/api/likes/${slug}`;
  let liked = false;
  let busy = false;
  let revision = 0;
  let channel: BroadcastChannel | undefined;

  function render(count: number, saved: boolean) {
    liked = saved;
    const total = format.format(count);
    const description = es ? `${total} Me gusta` : `${total} ${count === 1 ? 'like' : 'likes'}`;
    for (const button of buttons) {
      button.parentElement!.hidden = false;
      button.setAttribute('aria-pressed', String(liked));
      button.setAttribute('aria-disabled', String(liked));
      button.title = liked ? (es ? 'Ya te gusta' : 'Liked') : button.getAttribute('aria-label')!;
      const label = button.querySelector('.like-label');
      if (label) label.textContent = liked && es ? 'Te gusta' : button.title;
      button.querySelector('.like-count')!.textContent = total;
      const status = button.nextElementSibling!;
      status.classList.remove('error');
      status.textContent = description;
    }
  }

  async function refresh(source?: HTMLButtonElement) {
    if (busy || (source && liked)) return;
    const current = ++revision;
    busy = Boolean(source);
    let id: string | null = null;
    try {
      if (source) {
        for (const button of buttons) {
          button.setAttribute('aria-busy', 'true');
          button.setAttribute('aria-disabled', 'true');
          button.nextElementSibling!.setAttribute('aria-live', button === source ? 'polite' : 'off');
        }
        id = await articleKey(slug, true);
      } else {
        id = await articleKey(slug, false).catch(() => null);
      }
      const response = await fetch(endpoint, {
        method: source ? 'PUT' : 'GET',
        headers: id ? { 'X-Like-Key': id } : {},
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error('Likes unavailable');
      const { count, liked: saved } = await response.json();
      if (current !== revision) return;
      if (!Number.isSafeInteger(count) || count < 0 || typeof saved !== 'boolean' || (source && !saved)) {
        throw new Error('Invalid like response');
      }
      render(count, saved);
      if (source) channel?.postMessage('saved');
    } catch {
      if (!source) return;
      const status = source.nextElementSibling!;
      status.classList.add('error');
      status.textContent = id
        ? (es ? 'No se pudo guardar. Inténtalo de nuevo.' : 'Couldn’t save your like. Try again.')
        : (es ? 'Activa el almacenamiento del sitio.' : 'Enable site storage to like this post.');
    } finally {
      if (current === revision) {
        busy = false;
        for (const button of buttons) {
          button.removeAttribute('aria-busy');
          button.setAttribute('aria-disabled', String(liked));
        }
      }
    }
  }

  for (const button of buttons) button.addEventListener('click', () => refresh(button));
  try {
    channel = new BroadcastChannel(`post-like:${slug}`);
    channel.addEventListener('message', () => refresh());
  } catch {
    // Cross-tab messaging can be unavailable in private browsers.
    window.addEventListener('focus', () => refresh());
  }
  window.addEventListener('pageshow', (event) => { if (event.persisted) refresh(); });
  window.addEventListener('online', () => refresh());
  refresh();
}
