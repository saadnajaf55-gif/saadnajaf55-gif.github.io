import { getPublishedPosts } from '../lib/blog.js';
import { rssFeed } from '../lib/blog-rss.js';

/** @type {import('astro').APIRoute} */
export async function GET({ site }) {
  if (!site) throw new Error('Configure the public site origin');
  return new Response(rssFeed(site.origin, await getPublishedPosts()), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
