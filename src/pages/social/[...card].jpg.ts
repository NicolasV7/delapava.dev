import type { APIRoute } from 'astro';
import sharp from 'sharp';
import type { Language } from '../../content/landing';
import { cardKey, postPaths, type Post } from '../../lib/blog';

interface Props { language: Language; post?: Post }

export async function getStaticPaths() {
  const paths = await Promise.all((['es', 'en'] as const).map(async (language) => {
    const posts = await postPaths(language);
    const card = (post?: Post) => ({
      params: { card: cardKey(language, post) }, props: { language, post },
    });
    return [card(), ...posts.map(({ props }) => card(props.post))];
  }));
  return paths.flat();
}

// Sharp renders Pango markup. Only the template supplies formatting.
const escapeText = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

async function label(text: string, font: string, width: number, height: number) {
  const input = sharp({ text: { text, font, width, rgba: true, wrap: 'word-char' } });
  return input.resize({ width, height, fit: 'inside', withoutEnlargement: true })
    .png().toBuffer({ resolveWithObject: true });
}

export const GET: APIRoute<Props> = async ({ props: { language, post } }) => {
  const es = language === 'es';
  const [topic, subtitle] = es ? ['Seguridad web', 'y programación'] : ['Web security', 'and programming'];
  const end = post ? post.entry.data.titleEmphasis ?? '' : subtitle;
  const title = post?.entry.data.title;
  const start = title ? escapeText(title.slice(0, title.length - end.length)) : topic + '\n';
  const emphasis = end && `<span font_family="Liberation Serif,serif" style="italic" weight="normal" size="115%">${escapeText(end)}</span>`;
  const brand = 'delapava<span color="#aaaca5">.dev</span>   <span weight="normal" color="#777a73">/</span>   Blog';
  const meta = post?.dateLabel ?? (es ? 'Español' : 'English');
  const tags = post?.entry.data.tags.join('   ·   ') ?? 'Nicolas De La Pava';
  const [logo, date, headline, footer] = await Promise.all([
    label(`<span color="#f3f3ef" letter_spacing="-950">${brand}</span>`, 'Liberation Sans Bold 30', 620, 48),
    label(`<span color="#aaaca5">${escapeText(meta)}</span>`, 'Liberation Mono 24', 410, 42),
    label(`<span color="#f3f3ef" letter_spacing="-3000">${start}${emphasis}</span>`,
      `Lato,DejaVu Sans,sans Bold ${post ? 85 : 103}`, end ? 1056 : 820, 335),
    label(`<span color="#cdceca">${escapeText(tags)}</span>`, 'Liberation Mono 25', 1056, 55),
  ]);
  const divider = await sharp({ create: { width: 1056, height: 2, channels: 3, background: '#393b37' } })
    .png().toBuffer();
  const jpg = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#151614' } })
    .composite([
      { input: logo.data, left: 72, top: 46 },
      { input: date.data, left: 1128 - date.info.width, top: 49 },
      { input: divider, left: 72, top: 111 },
      { input: headline.data, left: 72, top: 315 - Math.round(headline.info.height / 2) },
      { input: divider, left: 72, top: 516 },
      { input: footer.data, left: 72, top: 574 - Math.round(footer.info.height / 2) },
    ])
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
