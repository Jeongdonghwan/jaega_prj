import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED } from '../lib/site';
import { CATS } from '../lib/cats';
import { getPosts, postsIn, postPath } from '../lib/posts';

// lastmod = 글은 수정일, 목록은 그 안 글의 최신 수정일, 고정 페이지는 사이트 개정일. 빌드 시각을 쓰지 않는다.
const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');
const newest = (ds: string[]) => new Date(ds.reduce((a, b) => (b > a ? b : a), UPDATED));

export default function sitemap(): MetadataRoute.Sitemap {
  const all = getPosts();
  return [
    { url: `${SITE_URL}/`, lastModified: newest(all.map((p) => p.updated)) },
    { url: `${SITE_URL}/info/`, lastModified: newest(all.map((p) => p.updated)) },
    { url: `${SITE_URL}/qna/`, lastModified: newest(all.map((p) => p.updated)) },
    ...CATS.filter((c) => postsIn(c.slug).some((p) => p.faq.length)).map((c) => ({ url: `${SITE_URL}/qna/${c.slug}/`, lastModified: newest(postsIn(c.slug).map((p) => p.updated)) })),
    { url: `${SITE_URL}/guide/`, lastModified: newest(all.filter((p) => p.guide).map((p) => p.updated)) },
    ...CATS.filter((c) => postsIn(c.slug).length).map((c) => ({ url: `${SITE_URL}/info/${c.slug}/`, lastModified: newest(postsIn(c.slug).map((p) => p.updated)) })),
    ...all.map((p) => ({ url: `${SITE_URL}${enc(postPath(p))}`, lastModified: new Date(p.updated) })),
    ...['about', 'privacy', 'contact'].map((s) => ({ url: `${SITE_URL}/${s}/`, lastModified: new Date(UPDATED) })),
  ];
}
