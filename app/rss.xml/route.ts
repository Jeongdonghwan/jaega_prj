// out/rss.xml — 네이버 서치어드바이저 제출용. 글 최신 50편, 본문 전체(네이버 RSS 가이드, 2026-12-03 표준).
import { SITE_URL, SITE_NAME, SITE_DESC } from '../../lib/site';
import { getPosts, postPath } from '../../lib/posts';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '');

export function GET() {
  const items = getPosts().slice(0, 50).map((p) => {
    const link = `${SITE_URL}${enc(postPath(p))}`;
    const body = [p.summary.join(' '), ...p.lead.map((b) => (b.t === 'p' ? b.text : '')), ...p.sections.flatMap((s) => [s.h, ...s.blocks.map((b) => (b.t === 'p' || b.t === 'h3' ? b.text : b.t === 'list' ? b.items.join(' ') : b.rows.map((r) => r.join(' ')).join(' ')))]), ...(p.faq.length ? ['자주 묻는 질문', ...p.faq.flatMap((f) => [f.q, f.a])] : [])].map(plain).filter(Boolean).join('\n');
    return `<item><title>${esc(p.title)}</title><link>${link}</link><description>${esc(body)}</description><pubDate>${new Date(`${p.date}T09:00:00+09:00`).toUTCString()}</pubDate><guid isPermaLink="true">${link}</guid></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>${esc(SITE_DESC)}</description><language>ko</language>
${items.join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
