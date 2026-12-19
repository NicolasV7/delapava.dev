import { getCollection } from 'astro:content';
import type { Language } from '../content/landing';

async function postsFor(language: Language, includeDrafts = false) {
  const posts = await getCollection('blog', ({ data }) => !data.draft || includeDrafts);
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

export const publishedPosts = (language: Language) => postsFor(language);
export type Post = Awaited<ReturnType<typeof postsFor>>[number];

export const cardKey = (language: Language, post?: Post) =>
  `${language}/blog${post ? '/' + post.slug : ''}`;

export async function postPaths(language: Language) {
  // Drafts have a direct local URL but never appear in the homepage or blog index.
  const posts = await postsFor(language, import.meta.env.DEV || import.meta.env.MODE === 'draft');
  return posts.map((post) => ({ params: { slug: post.slug }, props: { post, language } }));
}
