import Link from 'next/link';
import { BRAND, OPERATOR, FIND_ON } from '../lib/site';
import { TOOLS } from '../lib/tools';
import { CATS, P, catPath } from '../lib/cats';
import type { Block, Post } from '../lib/posts';
import { postPath } from '../lib/posts';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />)}</>
);

export const fmt = (d: string) => d.replace(/-/g, '.');

// 기능 줄 — 질문형 이름 + 작은 원래 말. 기관 찾기는 표본 빌드(FIND_SAMPLE=1)에서만 나온다.
export const TOOL_NAV = [
  ...(FIND_ON ? [{ path: '/find', q: '우리 동네엔 어디 있나요?', name: '기관 찾기' }] : []),
  ...Object.values(TOOLS).map((t) => ({ path: t.path, q: t.q, name: t.small })),
];

export const Header = () => (
  <header className="site-head">
    <div className="wrap head-row">
      <Link prefetch={false} href="/" className="brand">{BRAND}</Link>
      <nav className="head-nav" aria-label="메뉴">
        <Link prefetch={false} href={P.guide}>처음이라면</Link>
        {['family-care', 'service', 'cost'].map((k) => <Link prefetch={false} key={k} href={catPath(k)}>{CATS.find((c) => c.slug === k)!.name}</Link>)}
        <Link prefetch={false} href={P.all}>전체 글</Link>
        <Link prefetch={false} href={P.qna}>자주 묻는 질문</Link>
        <Link prefetch={false} href={P.about}>사이트 소개</Link>
      </nav>
    </div>
    <nav className="head-tools" aria-label="찾기와 확인">
      <div className="wrap">
        <p>내 상황으로 찾기</p>
        <ul>{TOOL_NAV.map((t) => <li key={t.path}><Link prefetch={false} href={t.path}><strong>{t.q}</strong><span>{t.name}</span></Link></li>)}</ul>
      </div>
    </nav>
  </header>
);

export const Footer = () => (
  <footer className="site-foot">
    <div className="wrap foot-grid">
      <div>
        <p className="foot-brand">{BRAND}</p>
        <p>노인장기요양보험과 재가요양을 공단·보건복지부 자료 기준으로 정리하는 정보 사이트입니다. 개별 판정과 급여는 국민건강보험공단(1577-1000)에서 확인해 주세요. 의학적 판단이 필요한 내용은 의료진과 상담하시기 바랍니다.</p>
      </div>
      <ul className="foot-cats">{CATS.map((c) => <li key={c.slug}><Link prefetch={false} href={catPath(c.slug)}>{c.name}</Link></li>)}</ul>
      <ul className="foot-cats">
        {TOOL_NAV.map((t) => <li key={t.path}><Link prefetch={false} href={t.path}>{t.name}</Link></li>)}
        <li><Link prefetch={false} href={P.guide}>처음이라면</Link></li>
        <li><Link prefetch={false} href={P.qna}>자주 묻는 질문</Link></li>
        <li><Link prefetch={false} href={P.about}>사이트 소개</Link></li>
        <li><a href={P.privacy}>개인정보처리방침</a></li>
        <li><Link prefetch={false} href={P.contact}>문의</Link></li>
        {OPERATOR.email && <li>{OPERATOR.email}</li>}
      </ul>
    </div>
    <div className="wrap foot-bottom">© {new Date().getFullYear()} {BRAND}{OPERATOR.name ? ` · 운영 ${OPERATOR.name}` : ''}</div>
  </footer>
);

export const Crumbs = ({ items }: { items: { name: string; path?: string }[] }) => (
  <nav className="crumbs" aria-label="경로">
    {items.map((x, i) => <span key={i}>{i > 0 && <i aria-hidden="true">›</i>}{x.path ? <Link prefetch={false} href={x.path}>{x.name}</Link> : <span>{x.name}</span>}</span>)}
  </nav>
);

// [글자](/경로) → 내부 링크, 바깥 주소 → 새 창
export const Inline = ({ text }: { text: string }) => (
  <>{text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).map((t, i) => {
    const b = t.match(/^\*\*([^*]+)\*\*$/);
    if (b) return <strong key={i}>{b[1]}</strong>;
    const m = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return t;
    return m[2].startsWith('/') ? <Link key={i} href={m[2]} prefetch={false}>{m[1]}</Link> : <a key={i} href={m[2]} target="_blank" rel="noopener">{m[1]}</a>;
  })}</>
);

export const Blocks = ({ blocks }: { blocks: Block[] }) => (
  <>{blocks.map((b, i) => {
    if (b.t === 'p') return <p key={i}><Inline text={b.text} /></p>;
    if (b.t === 'h3') return <h3 key={i}><Inline text={b.text} /></h3>;
    if (b.t === 'list') { const T = b.ol ? 'ol' : 'ul'; return <T key={i}>{b.items.map((x, k) => <li key={k}><Inline text={x} /></li>)}</T>; }
    return (
      <div key={i} className="table">
        <table>
          <thead><tr>{b.head.map((h, k) => <th key={k} scope="col"><Inline text={h} /></th>)}</tr></thead>
          <tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j} data-l={b.head[j] || ''}><Inline text={c} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  })}</>
);

export const PostList = ({ posts, showCat, brief }: { posts: Post[]; showCat?: boolean; brief?: boolean }) => (
  <ol className="postlist">
    {posts.map((p) => (
      <li key={p.cat + p.slug}>
        <Link prefetch={false} href={postPath(p)}>
          <strong>{p.title}</strong>
          {!brief && <span>{p.description}</span>}
          <em>{showCat ? `${CATS.find((c) => c.slug === p.cat)?.name} · ` : ''}{p.baseYear}년 기준 · {fmt(p.updated)} 수정</em>
        </Link>
      </li>
    ))}
  </ol>
);

// 등급별 월 한도액 표 — 금액 아래 막대는 가장 큰 한도액에 견준 길이
export const LimitTable = ({ rows, last }: { rows: [string, string, string][]; last: string }) => {
  const n = (x: string) => Number(x.replace(/[^0-9]/g, ''));
  const max = Math.max(...rows.map((r) => n(r[1])));
  return (
    <table className="limit">
      <thead><tr><th scope="col">등급</th><th scope="col">월 한도액</th><th scope="col">{last}</th></tr></thead>
      <tbody>{rows.map(([g, a, b]) => <tr key={g}><td data-l="등급">{g}</td><td data-l="월 한도액"><span>{a}</span><i style={{ width: `${Math.round(n(a) / max * 100)}%` }} /></td><td data-l="본인부담">{b}</td></tr>)}</tbody>
    </table>
  );
};

// 순서 그림 — 번호 칸을 가로로 잇는다(좁은 화면은 세로)
export const Flow = ({ steps }: { steps: [string, string][] }) => (
  <ol className="flow">{steps.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ol>
);
