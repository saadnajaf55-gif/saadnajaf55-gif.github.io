import { describe, expect, it } from 'vitest';
import {
  blogListingPaths,
  blogPageDetails,
  blogPageNumber,
  blogPageURL,
  paginatePosts,
  postsPerPage,
} from '../../src/lib/blog-pages.js';

const posts = Array.from({ length: 5 }, (_, index) => `post-${index + 1}`);

describe('blog pages', () => {
  it('keeps the first page at /blog/ and numbers the older pages', () => {
    expect(blogPageURL(1)).toBe('/blog/');
    expect(blogPageURL(2)).toBe('/blog/page/2/');
    expect(blogPageURL(12)).toBe('/blog/page/12/');
    for (const value of [0, -1, 1.5, NaN]) expect(() => blogPageURL(value)).toThrow(/page/i);
  });

  it('recognises listing routes without confusing them with articles', () => {
    expect(blogPageNumber('/blog/')).toBe(1);
    expect(blogPageNumber('/blog/page/2/')).toBe(2);
    for (const path of [
      '/blog/page/1/',
      '/blog/page/0/',
      '/blog/page/02/',
      '/blog/page/two/',
      '/blog/page/',
      '/blog/page-2/',
      '/blog/choose-brand-colours/',
      '/services/',
    ])
      expect(blogPageNumber(path), path).toBeUndefined();
  });

  it('lists every post once, in order, across pages of a fixed size', () => {
    const pages = paginatePosts(posts, 2);
    expect(pages.map(({ number, total, posts }) => ({ number, total, posts }))).toEqual([
      { number: 1, total: 3, posts: ['post-1', 'post-2'] },
      { number: 2, total: 3, posts: ['post-3', 'post-4'] },
      { number: 3, total: 3, posts: ['post-5'] },
    ]);
    expect(pages.flatMap((page) => page.posts)).toEqual(posts);
    expect(paginatePosts(posts.slice(0, 4), 2)).toHaveLength(2);
  });

  it('always provides a first page, even before anything is published', () => {
    expect(paginatePosts([])).toEqual([{ number: 1, total: 1, posts: [] }]);
    expect(paginatePosts(posts)).toHaveLength(1);
    // Whole rows in the two and three column layouts.
    expect(postsPerPage).toBe(12);
    expect(postsPerPage % 6).toBe(0);
  });

  it('gives each page a distinct title, heading and description', () => {
    const details = [1, 2, 3].map((number) => blogPageDetails(number, 3));
    expect(details[0]).toMatchObject({
      title: 'Digital Marketing Blog | SK Visual Studio',
      heading: 'Blog',
    });
    expect(details[1]).toMatchObject({
      title: 'Digital Marketing Blog, page 2 | SK Visual Studio',
      heading: 'Blog, page 2',
    });
    for (const field of ['title', 'heading', 'description'])
      expect(new Set(details.map((page) => page[field])).size, field).toBe(3);
    for (const { title, description } of details) {
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(155);
    }
  });

  it('orders built listing routes by number and rejects a gap', () => {
    const built = ['/blog/page/10/', '/blog/a-post/', '/', '/blog/'];
    const middle = Array.from({ length: 8 }, (_, index) => `/blog/page/${index + 2}/`);
    expect(blogListingPaths([...built, ...middle])).toEqual([
      '/blog/',
      ...middle,
      '/blog/page/10/',
    ]);
    expect(() => blogListingPaths(built)).toThrow(/missing.*page 2/i);
  });
});
