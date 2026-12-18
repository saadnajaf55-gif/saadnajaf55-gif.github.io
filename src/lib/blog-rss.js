import { blogDescription, postURL } from './blog-posts.js';
import { siteName } from './search.js';

/** @param {string} text */
const xml = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

/** @param {string} site @param {{data:{slug:string,title:string,description:string,pubDate:Date,category:string,tags:string[]}}[]} posts */
export function rssFeed(site, posts) {
  const items = posts.map(({ data }) => {
    const url = xml(new URL(postURL({ data }), site).href);
    return `<item><title>${xml(data.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${xml(data.description)}</description><pubDate>${data.pubDate.toUTCString()}</pubDate>${[data.category, ...data.tags].map((category) => `<category>${xml(category)}</category>`).join('')}</item>`;
  });
  const feed = xml(new URL('/rss.xml', site).href);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${siteName} Blog</title><link>${xml(new URL('/blog/', site).href)}</link><description>${xml(blogDescription)}</description><language>en-GB</language><atom:link href="${feed}" rel="self" type="application/rss+xml"/>${items.join('')}</channel></rss>\n`;
}
