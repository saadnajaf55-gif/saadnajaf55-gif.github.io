import { blogDescription } from './blog-posts.js';
import { siteName } from './search.js';

// Divides evenly into the two and three column layouts and keeps each page well under 100 KiB.
export const postsPerPage = 24;

/** @param {number} number */
export function blogPageURL(number) {
  if (!Number.isInteger(number) || number < 1)
    throw new Error(`Blog page must be a positive whole number, received ${number}`);
  return number === 1 ? '/blog/' : `/blog/page/${number}/`;
}

/** The page number for a listing route. Articles and other routes have none.
 * @param {string} pathname */
export function blogPageNumber(pathname) {
  if (pathname === '/blog/') return 1;
  const number = Number(/^\/blog\/page\/([1-9]\d*)\/$/.exec(pathname)?.[1]);
  return number > 1 ? number : undefined;
}

/** @template T @param {T[]} posts @param {number} [size] */
export function paginatePosts(posts, size = postsPerPage) {
  const total = Math.max(1, Math.ceil(posts.length / size));
  return Array.from({ length: total }, (_, index) => ({
    number: index + 1,
    total,
    posts: posts.slice(index * size, (index + 1) * size),
  }));
}

/** @param {number} number @param {number} total */
export function blogPageDetails(number, total) {
  if (number === 1)
    return {
      title: `Digital Marketing Blog | ${siteName}`,
      heading: 'Blog',
      description: blogDescription,
    };
  return {
    title: `Digital Marketing Blog, page ${number} | ${siteName}`,
    heading: `Blog, page ${number}`,
    description: `Earlier articles on branding, websites, social media and digital marketing for small businesses. Page ${number} of ${total}.`,
  };
}

/** Listing routes in reading order. Every page up to the last must exist.
 * @param {string[]} pathnames */
export function blogListingPaths(pathnames) {
  const numbers = pathnames.flatMap((pathname) => blogPageNumber(pathname) ?? []);
  const last = Math.max(0, ...numbers);
  return Array.from({ length: last }, (_, index) => {
    if (!numbers.includes(index + 1)) throw new Error(`Missing blog page ${index + 1}`);
    return blogPageURL(index + 1);
  });
}
