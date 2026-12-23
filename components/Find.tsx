// 기관 찾기 공통 조각 — 출처 줄, 정보 칸, 질문 목록
import { SOURCES } from '../lib/find';

export const Facts = ({ items }: { items: [string, string][] }) => (
  <dl className="kv">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
);

export const Faq = ({ items }: { items: { q: string; a: string }[] }) => (
  <dl className="faq-open">{items.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
);

export const Sources = () => (
  <aside className="src" id="src" aria-label="자료 출처">
    <h2>자료 출처와 기준일</h2>
    <ul>{SOURCES.map((s) => <li key={s.url}>국민건강보험공단, <a href={s.url} target="_blank" rel="noopener">{s.name}</a> <span>기준일 {s.base}</span></li>)}</ul>
    <p>공개 파일에 없는 전화번호·현원·비급여 금액은 싣지 않았습니다. 기관을 추천하거나 순위를 매기지 않습니다.</p>
  </aside>
);

// 옆 칸 — PC 에서는 본문 오른쪽 빈 자리에 붙어 따라오고, 좁은 화면에서는 본문 위 상자가 된다
export const Toc = ({ items, title = '이 쪽의 순서' }: { items: [string, string][]; title?: string }) => (
  <nav className="toc" aria-label={title}><div><p>{title}</p><ol>{items.map(([id, t]) => <li key={id}><a href={`#${id}`}>{t}</a></li>)}</ol></div></nav>
);
export const Side = ({ title, rows, note }: { title: string; rows: [string, string][]; note?: string }) => (
  <aside className="toc side"><div><p>{title}</p><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{note && <small>{note}</small>}</div></aside>
);
