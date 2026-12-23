'use client';
// 고르면 알아볼 것만 남기는 작은 도구. 고른 답은 이 화면의 상태로만 두고 저장하거나 보내지 않는다.
// 아무것도 고르지 않으면 전부 보인다(HTML 에 본문이 그대로 있다).
import { useState } from 'react';

export interface Q { id: string; label: string; options: [string, string][] }           // [값, 보이는 말]
export interface Item { id: string; title: string; tag: string; body: string[]; rows?: [string, string][]; links: [string, string][]; src: string; match?: Record<string, string[]> }

export default function Picker({ questions, items, noun }: { questions: Q[]; items: Item[]; noun: string }) {
  const [a, setA] = useState<Record<string, string>>({});
  const picked = Object.keys(a).length > 0;
  const ok = (it: Item) => Object.entries(a).every(([q, v]) => !it.match?.[q] || it.match[q].includes(v));
  const shown = items.filter(ok).length;
  return (
    <div className="picker">
      <form className="pk-q" onSubmit={(e) => e.preventDefault()}>
        {questions.map((q) => (
          <fieldset key={q.id}>
            <legend>{q.label}</legend>
            {q.options.map(([v, t]) => (
              <label key={v} className={a[q.id] === v ? 'on' : ''}>
                <input type="radio" name={q.id} value={v} checked={a[q.id] === v} onChange={() => setA({ ...a, [q.id]: v })} />{t}
              </label>
            ))}
          </fieldset>
        ))}
        <p className="pk-state" aria-live="polite">
          {picked ? `고른 답에 맞춰 ${noun} ${shown}가지를 남겼습니다.` : `아직 고르지 않아 ${noun} ${items.length}가지를 모두 보여 드립니다.`}
          {picked && <button type="button" onClick={() => setA({})}>처음부터 다시</button>}
        </p>
      </form>
      <ol className="pk-list">
        {items.map((it) => (
          <li key={it.id} id={it.id} hidden={!ok(it)}>
            <p className="pk-tag">{it.tag}</p>
            <h3>{it.title}</h3>
            {it.body.map((p) => <p key={p}>{p}</p>)}
            {it.rows && <dl className="kv">{it.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            <p className="pk-links">{it.links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</p>
            <p className="pk-src">출처 {it.src}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
