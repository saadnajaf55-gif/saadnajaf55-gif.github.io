import { slugSchema } from './blog-schema.js';
import { siteName } from './search.js';

export const blogDescription =
  'Practical guidance on branding, websites, social media and digital marketing for small business owners from SK Visual Studio.';

/** @typedef {{id: string, data: {slug: string, draft: boolean, pubDate: Date, category: string}}} Post */

/** @param {{data: {slug: string}}} post */
export const postURL = (post) => `/blog/${slugSchema.parse(post.data.slug)}/`;

/** @template {Post} T @param {T[]} posts @param {Date} [now] */
export function publishedPosts(posts, now = new Date()) {
  const published = posts.filter(({ data }) => !data.draft && data.pubDate <= now);
  const urls = published.map(postURL);
  if (new Set(urls).size !== urls.length) throw new Error('Published blog slugs must be unique');
  return published.sort(
    (a, b) =>
      b.data.pubDate.getTime() - a.data.pubDate.getTime() ||
      a.data.slug.localeCompare(b.data.slug, 'en'),
  );
}

/** @template {Post} T @param {T} current @param {T[]} published @param {number} [limit] */
export function relatedPosts(current, published, limit = 3) {
  const others = published.filter(({ id }) => id !== current.id);
  return [
    ...others.filter(({ data }) => data.category === current.data.category),
    ...others.filter(({ data }) => data.category !== current.data.category),
  ].slice(0, limit);
}

/** @param {{title: string, seoTitle?: string}} data */
export function searchTitle(data) {
  const title = data.seoTitle ?? data.title;
  const branded = `${title} | ${siteName}`;
  return branded.length <= 60 ? branded : title;
}

/** @param {Date} value */
export const formatPostDate = (value) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(value);
