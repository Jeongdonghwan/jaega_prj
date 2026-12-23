import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Header, Footer, JsonLd } from '../components/Common';
import { orgJsonLd, siteJsonLd } from '../lib/jsonld';
import { SITE_URL, SITE_NAME, SITE_DESC, BRAND, NAVER_VERIFY, GOOGLE_VERIFY, keywordsFor } from '../lib/site';

const other: Record<string, string> = {};
if (NAVER_VERIFY) other['naver-site-verification'] = NAVER_VERIFY;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESC,
  keywords: keywordsFor(),
  applicationName: BRAND,
  verification: { ...(GOOGLE_VERIFY ? { google: GOOGLE_VERIFY } : {}), other },
};

export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="alternate" type="application/rss+xml" title={BRAND} href={`${SITE_URL}/rss.xml`} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700&display=swap" />
      </head>
      <body>
        <JsonLd data={[orgJsonLd(), siteJsonLd()]} />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
