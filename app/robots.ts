import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/*?_rsc=', '/bbs/*.txt$', '/page/*.txt$', '/shop_info/*.txt$', '/contact.txt$', '/index.txt$', '/welfare.txt$', '/homecare.txt$', '/fit.txt$', '/find.txt$', '/find/*.txt$'] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
