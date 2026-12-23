import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED, FIND_ON } from '../lib/site';
import { TOOLS } from '../lib/tools';
import { FIND, kindPath, sidoPath, sggPath, orgPath, openLists, openOrgs } from '../lib/find';
import { CATS, P, catPath } from '../lib/cats';
import { getPosts, postsIn, postPath } from '../lib/posts';

// lastmod = 글은 수정일, 목록은 그 안 글의 최신 수정일, 고정 페이지는 사이트 개정일. 빌드 시각을 쓰지 않는다.
const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');
const newest = (ds: string[]) => new Date(ds.reduce((a, b) => (b > a ? b : a), UPDATED));

// 기관 찾기 표본 — FIND_SAMPLE=1 빌드에서만 사이트맵에 넣는다(기본 빌드는 scripts/postbuild.js 가 out/find 를 지운다)
const findPaths = () => { const l = openLists(); return [FIND, ...new Set(l.map((x) => kindPath(x.cat))), ...new Set(l.map((x) => sidoPath(x.cat, x.sido))), ...l.map((x) => sggPath(x.cat, x.sido, x.sgg)), ...openOrgs().map(orgPath)]; };

export default function sitemap(): MetadataRoute.Sitemap {
  const all = getPosts();
  return [
    { url: SITE_URL, lastModified: newest(all.map((p) => p.updated)) },
    { url: `${SITE_URL}${P.all}`, lastModified: newest(all.map((p) => p.updated)) },
    { url: `${SITE_URL}${P.qna}`, lastModified: newest(all.map((p) => p.updated)) },
    ...CATS.filter((c) => postsIn(c.slug).some((p) => p.faq.length)).map((c) => ({ url: `${SITE_URL}${P.qna}/${c.slug}`, lastModified: newest(postsIn(c.slug).map((p) => p.updated)) })),
    { url: `${SITE_URL}${P.guide}`, lastModified: newest(all.filter((p) => p.guide).map((p) => p.updated)) },
    ...CATS.filter((c) => postsIn(c.slug).length).map((c) => ({ url: `${SITE_URL}${catPath(c.slug)}`, lastModified: newest(postsIn(c.slug).map((p) => p.updated)) })),
    ...all.map((p) => ({ url: `${SITE_URL}${enc(postPath(p))}`, lastModified: new Date(p.updated) })),
    ...[P.about, P.privacy, P.contact].map((s) => ({ url: `${SITE_URL}${s}`, lastModified: new Date(UPDATED) })),
    ...Object.values(TOOLS).map((t) => ({ url: `${SITE_URL}${t.path}`, lastModified: new Date(UPDATED) })),
    ...(FIND_ON ? findPaths() : []).map((p) => ({ url: `${SITE_URL}${enc(p)}`, lastModified: new Date(UPDATED) })),
  ];
}
