// 정보 글 로더 — content/info/<분류>/<slug>.md (프런트매터 + 마크다운 일부). 빌드 전용.
// 형식: 첫 '##' 앞 = 도입 문단, '##' = 절(목차), '###' = 작은 제목, 표(| |), 목록(- / 1.), [글자](/경로) 링크, {{키}} = data/facts.json 수치.
// '## 자주 묻는 질문' 안의 '### 질문' + 답 문단 → FAQ, '## 출처' 안의 '- 기관 | 문서 | 주소 | 확인일' → 출처 목록.
// 공개: date 가 빌드일(KST, env BUILD_DATE 우선)보다 미래면 목록·글·사이트맵·RSS 에서 빠진다. '_' 로 시작하는 파일은 비공개.
import fs from 'node:fs';
import path from 'node:path';
import { fill, FACTS } from './facts';
import { catOf, catPath } from './cats';

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h3'; text: string }
  | { t: 'list'; ol: boolean; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] };
export interface Section { h: string; id: string; blocks: Block[] }
export interface Source { org: string; doc: string; url: string; checked: string }
export interface Post {
  slug: string; cat: string; title: string; description: string; keyword: string; volume: number;
  date: string; updated: string; baseYear: number; summary: string[]; guide?: number; related: string[];
  lead: Block[]; sections: Section[]; faq: { q: string; a: string }[]; sources: Source[]; chars: number;
}

const ROOT = path.join(process.cwd(), 'content', 'info');
export const BUILD_DATE = process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

function front(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const k = line.indexOf(':');
    if (k > 0) meta[line.slice(0, k).trim()] = line.slice(k + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return { meta, body: m[2] };
}

const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

function blocks(lines: string[]): Block[] {
  const out: Block[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim()) continue;
    const h3 = l.match(/^###\s+(.*)$/);
    if (h3) { out.push({ t: 'h3', text: h3[1].trim() }); continue; }
    if (l.trim().startsWith('|')) {
      const rows: string[][] = [];
      for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
        if (!/^\s*\|?\s*:?-{2,}/.test(lines[i])) rows.push(cells(lines[i]));
      }
      i--;
      out.push({ t: 'table', head: rows[0] || [], rows: rows.slice(1) });
      continue;
    }
    const li = l.match(/^(?:([-*])|\d+\.)\s+(.*)$/);
    if (li) {
      const ol = !li[1];
      const last = out[out.length - 1];
      if (last && last.t === 'list' && last.ol === ol) last.items.push(li[2].trim());
      else out.push({ t: 'list', ol, items: [li[2].trim()] });
      continue;
    }
    out.push({ t: 'p', text: l.trim() });
  }
  return out;
}

function parse(file: string, cat: string): Post | null {
  const r = front(fs.readFileSync(file, 'utf-8'));
  if (!r) return null;
  const m = r.meta;
  if (!m.slug || !m.title || !/^\d{4}-\d{2}-\d{2}$/.test(m.date || '')) return null;
  const used = new Set<string>();
  const body = fill(r.body, used);
  const parts = body.split(/\r?\n(?=##\s)/);
  const head = parts[0].startsWith('## ') ? '' : parts.shift() || '';
  const lead = blocks(head.split(/\r?\n/));
  const sections: Section[] = [];
  let faq: { q: string; a: string }[] = [];
  let sources: Source[] = [];
  for (const part of parts) {
    const [first, ...rest] = part.split(/\r?\n/);
    const h = first.replace(/^##\s+/, '').trim();
    const bs = blocks(rest);
    if (h === '자주 묻는 질문') {
      for (const b of bs) {
        if (b.t === 'h3') faq.push({ q: b.text, a: '' });
        else if (b.t === 'p' && faq.length) faq[faq.length - 1].a += (faq[faq.length - 1].a ? ' ' : '') + b.text;
      }
      continue;
    }
    if (h === '출처') {
      for (const b of bs) if (b.t === 'list') for (const it of b.items) {
        const [org, doc, url, checked] = it.split('|').map((x) => x.trim());
        if (org && url) sources.push({ org, doc: doc || '', url, checked: checked || '' });
      }
      continue;
    }
    sections.push({ h, id: `s${sections.length + 1}`, blocks: bs });
  }
  // 본문에 쓴 수치의 출처를 자동으로 덧붙인다(같은 주소는 한 번)
  for (const k of used) {
    const f = FACTS.get(k)!;
    if (!sources.some((s) => s.url === f.url)) sources.push({ org: f.source_org, doc: f.source_doc, url: f.url, checked: f.checked });
  }
  const years = [...used].map((k) => FACTS.get(k)!.base_year);
  const text = [...lead, ...sections.flatMap((s) => s.blocks)].map((b) => b.t === 'p' || b.t === 'h3' ? b.text : b.t === 'list' ? b.items.join('') : b.rows.flat().join('')).join('') + faq.map((f) => f.q + f.a).join('');
  return {
    slug: m.slug, cat, title: m.title, description: m.description || '', keyword: m.keyword || '', volume: Number(m.volume || 0),
    date: m.date, updated: m.updated && m.updated > m.date ? m.updated : m.date,
    baseYear: Number(m.base_year) || (years.length ? Math.max(...years) : Number(m.date.slice(0, 4))),
    summary: fill(m.summary || '').split('||').map((s) => s.trim()).filter(Boolean),
    guide: m.guide ? Number(m.guide) : undefined,
    related: (m.related || '').split(',').map((s) => s.trim()).filter(Boolean),
    lead, sections, faq, sources, chars: text.replace(/\s/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').length,
  };
}

let cache: Post[] | null = null;
export function getPosts(): Post[] {
  if (cache) return cache;
  const all: Post[] = [];
  let dirs: string[] = [];
  try { dirs = fs.readdirSync(ROOT).filter((d) => catOf(d)); } catch {}
  for (const d of dirs) {
    for (const f of fs.readdirSync(path.join(ROOT, d))) {
      if (!f.endsWith('.md') || f.startsWith('_')) continue;
      const p = parse(path.join(ROOT, d, f), d);
      if (p && p.date <= BUILD_DATE) all.push(p);
    }
  }
  all.sort((a, b) => b.date.localeCompare(a.date) || b.volume - a.volume);
  return (cache = all);
}

export const getPost = (cat: string, slug: string) => getPosts().find((p) => p.cat === cat && p.slug === slug);
export const postsIn = (cat: string) => getPosts().filter((p) => p.cat === cat);
export const postPath = (p: Pick<Post, 'cat' | 'slug'>) => `${catPath(p.cat)}/${p.slug}`;
export const ogKey = (p: Pick<Post, 'cat' | 'slug'>) => `info-${p.cat}-${p.slug}`;

// 관련 글: 프런트매터 related 먼저, 모자라면 같은 분류 검색량 순
export function relatedOf(p: Post, n = 5) {
  const all = getPosts();
  const picked = p.related.map((s) => all.find((x) => x.slug === s)).filter(Boolean) as Post[];
  for (const x of all.filter((x) => x.cat === p.cat && x.slug !== p.slug).sort((a, b) => b.volume - a.volume)) {
    if (picked.length >= n) break;
    if (!picked.includes(x)) picked.push(x);
  }
  return picked.slice(0, n);
}

// 글마다 FAQ 를 모은 목록 — 메인(앞 6개, 읽는 순서 글에서)과 자주 묻는 질문(전부)에 쓴다
export const allFaqs = () => getPosts().flatMap((p) => p.faq.map((f) => ({ ...f, post: p })));
export function homeFaqs(n = 6) {
  const g = getPosts().filter((p) => p.guide).sort((a, b) => a.guide! - b.guide!);
  return g.map((p) => p.faq[0] && { ...p.faq[0], post: p }).filter(Boolean).slice(0, n) as ReturnType<typeof allFaqs>;
}
