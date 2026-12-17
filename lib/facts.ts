// 제도 수치 한 곳(data/facts.json) — 글 본문은 {{키}} 로만 쓴다. 연초에 이 파일 값만 바꾸면 전 글이 바뀐다(기획서 rate_values).
// 없는 키를 쓰면 빌드가 멈춘다(틀린 숫자가 조용히 나가지 않게).
import facts from '../data/facts.json';

export interface Fact { key: string; label: string; value: string; unit?: string; base_year: number; source_org: string; source_doc: string; url: string; checked: string }

const ITEMS: Fact[] = ((facts as any).items || []) as Fact[];
export const FACTS = new Map(ITEMS.map((f) => [f.key, f]));

// 숫자 값 = 쉼표 + 단위 첫 낱말('원/월' → '원', '% (급여비용 대비)' → '%'). 글자 값(설명문)은 그대로 — 본문에서는 숫자 키만 쓴다.
const show = (f: Fact) => {
  const v = String(f.value);
  if (!/^\d+(\.\d+)?$/.test(v)) return v;
  const n = Number(v).toLocaleString('ko-KR', { maximumFractionDigits: 4 });
  return `${n}${(f.unit || '').split(/[\s/(]/)[0]}`;
};

// "{{키}}" → 값+단위. 쓰인 키 목록도 돌려준다(글의 기준 연도·출처에 쓴다).
export function fill(text: string, used?: Set<string>) {
  return text.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, k) => {
    const f = FACTS.get(k);
    if (!f) throw new Error(`facts.json 에 없는 키: ${k}`);
    used?.add(k);
    return show(f);
  });
}
