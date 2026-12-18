import { describe, expect, it } from 'vitest';
import { z } from 'astro/zod';
import { blogSchema } from '../../src/lib/blog-schema.js';
import { postURL, publishedPosts, relatedPosts, searchTitle } from '../../src/lib/blog-posts.js';
import { rssFeed } from '../../src/lib/blog-rss.js';

const fields = {
  title: 'A useful business article',
  description: 'A practical explanation for business owners researching their options.',
  summary: 'This answer explains the question and gives business owners a clear next step.',
  slug: 'useful-article',
  pubDate: '2025-01-01',
  author: 'SK Visual Studio',
  category: 'Branding & Design',
  tags: ['Branding', 'Small business'],
  draft: false,
};
const schema = blogSchema(z.string());
const entry = (id, overrides = {}) => ({
  id,
  data: schema.parse({ ...fields, slug: id, ...overrides }),
});

describe('blog publication', () => {
  it('validates fields, date boundaries, categories and paired image metadata', () => {
    expect(schema.parse({ ...fields, draft: undefined }).draft).toBe(true);
    expect(
      schema.parse({ ...fields, featuredImage: './photo.webp', imageAlt: 'A product display' })
        .imageAlt,
    ).toBe('A product display');
    expect(schema.parse({ ...fields, pubDate: '2024-02-29' }).pubDate.toISOString()).toBe(
      '2024-02-29T00:00:00.000Z',
    );
    for (const override of [
      { title: '' },
      { author: ' ' },
      { description: 'x'.repeat(156) },
      { summary: 'Too short' },
      { slug: '../private' },
      { category: 'Unknown' },
      { pubDate: '2025-02-30' },
      { pubDate: 'not-a-date' },
      { updatedDate: '2024-01-01' },
      { seoTitle: 'x'.repeat(61) },
      { title: 'x'.repeat(61) },
      { featuredImage: './photo.webp' },
      { imageAlt: 'A photo' },
      { tags: [''] },
      { faqs: [{ question: '', answer: 'An answer' }] },
    ])
      expect(schema.safeParse({ ...fields, ...override }).success, JSON.stringify(override)).toBe(
        false,
      );
  });

  it('selects only published posts, sorts newest first and resolves ties without mutating inputs', () => {
    const input = [
      entry('old'),
      entry('zeta', { pubDate: '2025-04-01' }),
      entry('draft', { draft: true }),
      entry('future', { pubDate: '2099-01-01' }),
      entry('alpha', { pubDate: '2025-04-01' }),
    ];
    expect(publishedPosts(input, new Date('2025-05-01')).map(postURL)).toEqual([
      '/blog/alpha/',
      '/blog/zeta/',
      '/blog/old/',
    ]);
    expect(input.map(({ id }) => id)).toEqual(['old', 'zeta', 'draft', 'future', 'alpha']);
    expect(() => publishedPosts([entry('first'), entry('second', { slug: 'first' })])).toThrow(
      /unique|duplicate/i,
    );
  });

  it('keeps the effective SEO title within the limit and prioritises related categories', () => {
    const current = entry('current');
    const others = [
      entry('other', { category: 'Local Marketing', pubDate: '2025-08-01' }),
      entry('same', { pubDate: '2025-02-01' }),
    ];
    expect(relatedPosts(current, publishedPosts([current, ...others])).map(({ id }) => id)).toEqual(
      ['same', 'other'],
    );
    expect(searchTitle({ title: 'x'.repeat(60) })).toBe('x'.repeat(60));
    expect(searchTitle({ title: 'Longer title', seoTitle: 'Distinct search title' })).toContain(
      'Distinct search title',
    );
  });

  it('escapes feed text and uses the configured origin', () => {
    const rss = rssFeed('https://studio.example', [entry('test', { title: 'Branding & design' })]);
    expect(rss).toContain('Branding &amp; design');
    expect(rss).toContain('https://studio.example/blog/test/');
    expect(rss).toContain('https://studio.example/rss.xml');
  });
});
