import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '{*,es/*}.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    titleEmphasis: z.string().trim().min(1).optional(),
    description: z.string().trim().min(1),
    date: z.iso.date(),
    tags: z.array(z.string().trim().min(1)).min(1),
    draft: z.boolean().default(false),
  }).refine(({ title, titleEmphasis }) => !titleEmphasis || title.endsWith(titleEmphasis), {
    message: 'Title emphasis must match the end of the title.',
    path: ['titleEmphasis'],
  }),
});

export const collections = { blog };
