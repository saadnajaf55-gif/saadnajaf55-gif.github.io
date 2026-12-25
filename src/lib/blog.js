import { getCollection } from 'astro:content';
import { paginatePosts } from './blog-pages.js';
import { publishedPosts } from './blog-posts.js';

const publicationTime = new Date();
export const getPublishedPosts = async () =>
  publishedPosts(await getCollection('blog'), publicationTime);

export async function getBlogStaticPaths() {
  return (await getPublishedPosts()).map((post) => ({
    params: { slug: post.data.slug },
    props: { post },
  }));
}

/** The first page is served at /blog/. */
export async function getBlogPagePaths() {
  return paginatePosts(await getPublishedPosts())
    .slice(1)
    .map((page) => ({ params: { number: String(page.number) }, props: page }));
}
