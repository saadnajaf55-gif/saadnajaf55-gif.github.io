import { z } from 'astro/zod';
import { services } from '../data/services.js';

export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const date = z.union([z.date(), z.iso.date().transform((value) => new Date(`${value}T00:00:00Z`))]);
const normalized = z
  .string()
  .trim()
  .transform((value) => value.replace(/\s+/g, ' '));
const text = normalized.pipe(z.string().min(1));

/** @template {z.ZodType} ImageSchema @param {ImageSchema} imageSchema */
export function blogSchema(imageSchema) {
  return z
    .object({
      title: text,
      seoTitle: text.optional(),
      description: normalized.pipe(z.string().min(20).max(155)),
      summary: normalized.pipe(z.string().min(20)),
      slug: slugSchema,
      pubDate: date,
      updatedDate: date.optional(),
      author: text,
      category: z.enum(services.map(({ name }) => name)),
      tags: z.array(text).default([]),
      featuredImage: imageSchema.optional(),
      imageAlt: text.optional(),
      faqs: z
        .array(
          z.object({
            question: normalized.pipe(z.string().min(5)),
            answer: normalized.pipe(z.string().min(10)),
          }),
        )
        .default([]),
      draft: z.boolean().default(true),
    })
    .strict()
    .refine((data) => (data.seoTitle ?? data.title).length <= 60, {
      path: ['seoTitle'],
      message: 'Effective SEO title must be 60 characters or fewer',
    })
    .refine((data) => !data.updatedDate || data.updatedDate >= data.pubDate, {
      path: ['updatedDate'],
      message: 'updatedDate must not precede pubDate',
    })
    .refine((data) => Boolean(data.featuredImage) === Boolean(data.imageAlt), {
      path: ['imageAlt'],
      message: 'Supply both featuredImage and imageAlt, or omit both',
    });
}
