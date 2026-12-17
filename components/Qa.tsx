import Link from 'next/link';
import { Inline } from './Common';
import { postPath } from '../lib/posts';
import type { allFaqs } from '../lib/posts';

// 질문·답 접기 목록 — 답 아래에 원래 글 링크
export default function Qa({ items }: { items: ReturnType<typeof allFaqs> }) {
  return (
    <div className="qa">
      {items.map((f, i) => (
        <details key={i}>
          <summary>{f.q}</summary>
          <p><Inline text={f.a} /></p>
          <p className="from"><Link prefetch={false} href={postPath(f.post)}>{f.post.title}</Link></p>
        </details>
      ))}
    </div>
  );
}
