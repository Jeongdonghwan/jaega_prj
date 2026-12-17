import { SITE_URL, BRAND, SITE_DESC } from './site';
import type { Post } from './posts';
import { postPath, ogKey } from './posts';

const abs = (p: string) => `${SITE_URL}${p.split('/').map((s) => encodeURIComponent(decodeURIComponent(s))).join('/')}`;

export const orgJsonLd = () => ({ '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: BRAND, url: `${SITE_URL}/` });
export const siteJsonLd = () => ({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: BRAND, url: `${SITE_URL}/`, description: SITE_DESC, inLanguage: 'ko', publisher: { '@id': `${SITE_URL}/#org` } });

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: abs(x.path) })),
});

export const itemListJsonLd = (posts: Post[]) => ({
  '@context': 'https://schema.org', '@type': 'ItemList',
  itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(postPath(p)), name: p.title, image: `${SITE_URL}/og/${encodeURIComponent(ogKey(p))}.jpg` })),
});

export const articleJsonLd = (p: Post) => ({
  '@context': 'https://schema.org', '@type': 'Article',
  headline: p.title, description: p.description, inLanguage: 'ko',
  datePublished: p.date, dateModified: p.updated,
  image: `${SITE_URL}/og/${encodeURIComponent(ogKey(p))}.jpg`,
  mainEntityOfPage: abs(postPath(p)),
  author: { '@id': `${SITE_URL}/#org` }, publisher: { '@id': `${SITE_URL}/#org` },
  keywords: p.keyword,
  citation: p.sources.map((s) => s.url),
});

export const faqJsonLd = (faq: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') } })),
});
