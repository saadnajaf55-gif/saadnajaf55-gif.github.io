import { getCollection } from 'astro:content';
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
