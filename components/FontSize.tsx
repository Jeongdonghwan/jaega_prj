'use client';
// 글자 크기 보통/크게 (기획서 13절) — html 에 class 'big'. 고른 값은 그 브라우저에만 기억.
import { useEffect, useState } from 'react';

export default function FontSize() {
  const [big, setBig] = useState(false);
  useEffect(() => { try { setBig(localStorage.getItem('fs') === 'big'); } catch {} }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('big', big);
    try { localStorage.setItem('fs', big ? 'big' : ''); } catch {}
  }, [big]);
  return (
    <div className="fontsize" role="group" aria-label="글자 크기">
      <button type="button" aria-pressed={!big} onClick={() => setBig(false)}>보통</button>
      <button type="button" aria-pressed={big} onClick={() => setBig(true)}>크게</button>
    </div>
  );
}
