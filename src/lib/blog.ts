import { getCollection } from 'astro:content';
import type { Language } from '../content/landing';

export async function publishedPosts(language: Language) {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  const ids = new Set(posts.map(({ id }) => id));
  const formatter = new Intl.DateTimeFormat(language, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

  return posts
    .filter(({ id }) => id.startsWith('es/') === (language === 'es'))
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id))
    .map((entry) => {
      const slug = entry.id.replace(/^es\//, '');
      const translated = ids.has(language === 'es' ? slug : 'es/' + slug);
      const dateLabel = formatter.format(new Date(entry.data.date));
      return { entry, slug, translated, dateLabel };
    });
}

export type Post = Awaited<ReturnType<typeof publishedPosts>>[number];

export async function postPaths(language: Language) {
  const posts = await publishedPosts(language);
  return posts.map((post) => ({ params: { slug: post.slug }, props: { post, language } }));
}
