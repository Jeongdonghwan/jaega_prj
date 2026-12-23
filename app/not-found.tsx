import Link from 'next/link';
import { BRAND } from '../lib/site';

export const metadata = { title: `페이지를 찾을 수 없습니다 | ${BRAND}`, robots: { index: false } };

export default function NotFound() {
  return (
    <main className="wrap article">
      <h1>페이지를 찾을 수 없습니다</h1>
      <div className="body"><p>주소가 바뀌었거나 없는 글입니다. <Link prefetch={false} href="/bbs/rwdboard">전체 글</Link>에서 찾아보세요.</p></div>
    </main>
  );
}
