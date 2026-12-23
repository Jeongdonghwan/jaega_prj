// 기관 찾기 — data/find.json(scripts/build_find.py 가 국민건강보험공단 공공데이터 4종에서 만든다).
// 없는 값(전화·현원·비급여)은 싣지 않는다. 순위·추천 없음: 목록은 동 → 기관 이름 가나다순.
// 주소: /find → /find/<종류> → /find/<종류>/<시도> → /find/<종류>/<시도>/<시군구>(키워드 쪽) · 기관은 /find/org/<기관코드> 하나(여러 급여를 해도 한 쪽).
import data from '../data/find.json';
import { fill } from './facts';

export interface Unit { code: string; name: string; cap?: number | null; staff?: Record<string, number> }
export interface Eval { label: string; svc: string; owner: string; date: string; grade: string; total: string; subs: Record<string, string> }
export interface Org { code: string; name: string; sido: string; sgg: string; dong: string; since: string; addr: string; units: Unit[]; cats: string[]; evals: Eval[]; dementia: string[]; owner: string; detail?: boolean }

export const BASE = data.base as Record<string, string>;
export const ORGS = data.orgs as unknown as Org[];
export const OPEN_SGG = data.sample as string[];              // 열린 시·군·구('서울 은평구')
const COUNTS = data.counts as [string, string, string, number][];
export const count = (cat: string, sido: string, sgg = '') => COUNTS.find((x) => x[0] === cat && x[1] === sido && x[2] === sgg)?.[3] ?? 0;
export const sggCounts = (cat: string, sido: string) => COUNTS.filter((x) => x[0] === cat && x[1] === sido && x[2]).map((x) => [x[2], x[3]] as [string, number]);

// 종류 — q = 메뉴·첫 화면에 앞세우는 질문, kw = title·h1 에 쓰는 검색어, post = 설명 글
export const KINDS: Record<string, { q: string; kw: string; one: string; post: string; cap: boolean; cost: string }> = {
  요양원: { q: '부모님이 지내실 곳은 어디에 있나요?', kw: '요양원', one: '입소해서 지내는 노인요양시설과 노인요양공동생활가정', post: '/page/page26/nursing-home-admission', cap: true,
    cost: '노인요양시설의 1일 급여비용은 {{facility_nursinghome_g1}}(1등급), {{facility_nursinghome_g2}}(2등급), {{facility_nursinghome_g3_5}}(3~5등급)이고 노인요양공동생활가정은 {{facility_grouphome_g1}}(1등급)부터입니다. 수급자는 이 가운데 {{copay_facility}}를 내고 식재료비 같은 비급여는 기관마다 따로 정합니다.' },
  주야간보호: { q: '낮 동안만 맡길 수 있는 곳은요?', kw: '주야간보호', one: '낮 동안 센터에서 지내고 저녁에 집으로 돌아오는 재가급여', post: '/page/page26/day-care-center', cap: true,
    cost: '주야간보호를 하루 8시간 이상 10시간 미만 이용할 때 1일 급여비용은 {{daycare_8_10_g3}}(3등급), {{daycare_8_10_g4}}(4등급), {{daycare_8_10_g5}}(5등급)입니다. 수급자는 {{copay_home}}를 내고 식사비 같은 비급여는 센터마다 다릅니다.' },
  방문요양: { q: '집으로 와 주는 곳은 어디인가요?', kw: '방문요양', one: '요양보호사가 집으로 와서 신체활동과 가사활동을 돕는 재가급여', post: '/page/page26/home-care-visit', cap: false,
    cost: '방문요양 1회 급여비용은 60분 이상 {{visit_care_60}}, 120분 이상 {{visit_care_120}}, 180분 이상 {{visit_care_180}}입니다. 수급자는 {{copay_home}}를 내고 등급별 월 한도액 안에서 횟수를 정합니다.' },
  방문목욕: { q: '집에서 목욕을 도와주는 곳은요?', kw: '방문목욕', one: '목욕 장비를 갖춘 요양보호사가 집으로 와서 씻겨 드리는 재가급여', post: '/page/page26/bath-visit', cap: false,
    cost: '방문목욕 1회 급여비용은 목욕 차량 안에서 하면 {{bath_vehicle_in}}, 차량을 쓰되 집 안에서 하면 {{bath_vehicle_home}}, 차량 없이 하면 {{bath_no_vehicle}}입니다. 수급자 부담은 {{copay_home}}입니다.' },
  방문간호: { q: '간호사가 집으로 오는 곳은요?', kw: '방문간호', one: '간호사 등이 방문간호지시서에 따라 집에서 간호를 하는 재가급여', post: '/page/page26/home-nursing', cap: false,
    cost: '방문간호 1회 급여비용은 30분 미만 {{nursing_15_30}}, 30분 이상 60분 미만 {{nursing_30_60}}, 60분 이상 {{nursing_60}}입니다. 수급자 부담은 {{copay_home}}입니다.' },
  단기보호: { q: '며칠만 맡길 수 있는 곳은요?', kw: '단기보호', one: '일정 기간 시설에서 보호받는 재가급여', post: '/page/page26', cap: true,
    cost: '단기보호 1일 급여비용은 {{shortstay_g1}}(1등급), {{shortstay_g3}}(3등급), {{shortstay_g5}}(5등급)입니다. 수급자 부담은 {{copay_home}}입니다.' },
  복지용구: { q: '복지용구는 어디서 사거나 빌리나요?', kw: '복지용구', one: '복지용구를 팔거나 빌려주는 사업소', post: '/bbs/rwdboard/equipment/welfare-equipment', cap: false,
    cost: '복지용구는 1인당 연 {{welfare_equip_limit}} 한도 안에서 사거나 빌리고, 수급자는 그 {{copay_home}}를 냅니다.' },
};
export const KIND_NAMES = Object.keys(KINDS);
export const costOf = (cat: string) => fill(KINDS[cat].cost);

const seg = (s: string) => s.replace(/ /g, '-');
export const FIND = '/find';
export const kindPath = (c: string) => `${FIND}/${c}`;
export const sidoPath = (c: string, sido: string) => `${FIND}/${c}/${sido}`;
export const sggPath = (c: string, sido: string, sgg: string) => `${FIND}/${c}/${sido}/${seg(sgg)}`;
export const orgPath = (o: Org) => `${FIND}/org/${o.code}`;
export const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');

export const inSgg = (cat: string, sido: string, sgg: string) => ORGS.filter((o) => o.sido === sido && o.sgg === sgg && o.cats.includes(cat))
  .sort((a, b) => a.dong.localeCompare(b.dong, 'ko') || a.name.localeCompare(b.name, 'ko'));
export const openLists = () => KIND_NAMES.flatMap((c) => OPEN_SGG.map((k) => { const [sido, ...r] = k.split(' '); return { cat: c, sido, sgg: r.join(' ') }; })).filter((x) => inSgg(x.cat, x.sido, x.sgg).length > 0);
export const openOrgs = () => ORGS.filter((o) => o.detail);
export const orgOf = (code: string) => ORGS.find((o) => o.code === code);

// ── 글자 도우미
const hasBatchim = (w: string) => { const c = w.replace(/[^가-힣0-9A-Za-z]/g, '').slice(-1); if (/[가-힣]/.test(c)) return (c.charCodeAt(0) - 0xac00) % 28 !== 0; return /[013678LMNRlmnr]/.test(c); };
export const j = (w: string, a: string, b: string) => `${w}${hasBatchim(w) ? a : b}`;   // j('요양원','은','는')
export const ymd = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return `${y}년 ${m}월 ${dd}일`; };
export const short = (sgg: string) => sgg.split(' ').pop()!;                             // '고양시 덕양구' → '덕양구'
const unitsOf = (o: Org, cat?: string) => o.units.filter((u) => /^[ABCS]/.test(u.code) && (!cat || true));
export const mainUnits = (o: Org) => o.units.filter((u) => /^(A|B|C|S)/.test(u.code));
export const roomUnits = (o: Org) => o.units.filter((u) => /^(G|M|H|I)/.test(u.code));   // 치매전담실
export const capOf = (o: Org, cat: string) => mainUnits(o).filter((u) => kindOfUnit(u.code) === cat).reduce((n, u) => n + (u.cap || 0), 0);
export function kindOfUnit(code: string) {
  if (/^(A0[1-5]|S41)$/.test(code)) return '요양원';
  return ({ '1': '방문요양', '2': '방문목욕', '3': '주야간보호', '4': '단기보호', '5': '방문간호', '6': '복지용구' } as Record<string, string>)[code.slice(2)] || '';
}
export const staffSum = (o: Org) => { const t: Record<string, number> = {}; for (const u of o.units) for (const [k, n] of Object.entries(u.staff || {})) t[k] = (t[k] || 0) + n; return t; };
export const latest = (o: Org) => o.evals[0];
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2); };
export const capStats = (cat: string, sido: string, sgg: string) => { const a = inSgg(cat, sido, sgg).map((o) => capOf(o, cat)).filter(Boolean); return a.length ? { n: a.length, min: Math.min(...a), max: Math.max(...a), med: median(a), sum: a.reduce((x, y) => x + y, 0) } : null; };
export const gradeDist = (list: Org[]) => { const d: Record<string, number> = {}; for (const o of list) { const g = latest(o)?.grade || '기록 없음'; d[g] = (d[g] || 0) + 1; } return Object.entries(d).sort((a, b) => a[0].localeCompare(b[0])); };

export const SOURCES = [
  { name: '장기요양기관 시설별 현황(지정일·주소·정원·인력)', url: 'https://www.data.go.kr/data/15124763/fileData.do', base: BASE['지정'] },
  { name: '장기요양기관 평가결과(2021~2025 정기평가)', url: 'https://www.data.go.kr/data/15104801/fileData.do', base: BASE['평가'] },
  { name: '장기요양기관 수시평가결과', url: 'https://www.data.go.kr/data/15168158/fileData.do', base: BASE['수시평가'] },
  { name: '치매 관련 급여 제공기관', url: 'https://www.data.go.kr/data/15145962/fileData.do', base: BASE['치매'] },
];

// title 40자 이하: 길면 상호 → 수식어 순으로 뺀다(§5-3)
export const fit40 = (kw: string, sub: string, brand: string) => { const a = `${kw} ${sub} | ${brand}`; if (a.length <= 40) return a; const b = `${kw} ${sub}`; return b.length <= 40 ? b : kw.slice(0, 40); };
// description 45~80자: 문장 단위로 80자 안에서 가장 길게
export const fit80 = (parts: string[]) => { let d = ''; for (const p of parts) { const n = d ? `${d} ${p}` : p; if (n.length > 80) break; d = n; } return d; };

// ── 기관 쪽 글 — 문장마다 그 기관의 값이 들어간다
export function orgText(o: Org) {
  const cat = o.cats[0], K = KINDS[cat];
  const peers = inSgg(cat, o.sido, o.sgg), sameDong = peers.filter((p) => p.dong === o.dong).length;
  const mu = mainUnits(o), names = mu.map((u) => u.name).join(', ');
  const st = staffSum(o), ev = latest(o), cap = K.cap ? capOf(o, cat) : 0, cs = K.cap ? capStats(cat, o.sido, o.sgg) : null;
  const rooms = roomUnits(o), where = `${o.sido} ${o.sgg} ${o.dong}`.trim();
  const sub = K.cap ? '정원·인력·평가등급' : '급여 종류·인력·평가등급';
  const kw = `${o.name} ${short(o.sgg)} ${cat}`;
  const staffLine = Object.entries(st).map(([k, n]) => `${k} ${n}명`).join(', ');
  const cw = st['요양보호사'] || 0, nurse = (st['간호사'] || 0) + (st['간호조무사'] || 0);
  const subs = ev ? Object.entries(ev.subs).map(([k, v]) => [k.replace('(2025)', ''), Number(v)] as [string, number]).sort((a, b) => b[1] - a[1]) : [];
  const evalTxt = ev
    ? `가장 최근 기록은 ${ev.label}(${ymd(ev.date)})이고, '${ev.svc}' 급여로 ${ev.grade}등급에 총점 ${ev.total}점을 받았습니다.`
    : `공단이 공개한 정기평가(2021~2025년)와 수시평가 파일에 ${o.name}의 기록은 없습니다.`;
  const lead = `${j(o.name, '은', '는')} ${where}에 있는 ${names}입니다. ${ymd(o.since)}에 장기요양기관으로 지정됐고, ${K.cap && cap ? `정원은 ${cap}명입니다.` : `요양보호사 ${cw}명이 신고돼 있습니다.`}`;
  const summary = [
    `${j(o.name, '은', '는')} ${o.sgg} ${o.dong}에서 ${o.cats.join('·')} 급여를 하는 장기요양기관입니다.`,
    K.cap && cap ? `정원 ${cap}명에 요양보호사 ${cw}명${nurse ? `, 간호사·간호조무사 ${nurse}명` : ''}이 신고돼 있습니다.` : `신고된 인력은 ${staffLine || '자료에 없습니다'}${staffLine ? '입니다' : ''}.`,
    ev ? `최근 평가는 ${ev.label} ${ev.grade}등급입니다.` : '공개된 평가결과 파일에 기록이 없습니다.',
  ].join(' ');
  const sections: { h: string; ps: string[]; kind?: 'staff' | 'eval' | 'peers' }[] = [];
  sections.push({ h: `${o.name}, 어디에 있나요?`, ps: [
    `주소는 ${o.addr}입니다. ${o.sgg}에서 ${cat} 급여를 하는 기관은 ${peers.length}곳이고, 그 가운데 ${o.dong}에 주소를 둔 곳은 ${j(o.name, '을', '를')} 포함해 ${sameDong}곳입니다. 전화번호는 공단이 공개한 이 파일에 들어 있지 않아 싣지 않았습니다. 연락처는 노인장기요양보험 누리집의 장기요양기관 검색에서 기관 이름으로 찾을 수 있습니다.`,
  ] });
  if (K.cap) sections.push({ h: `${o.name}, 자리는 몇 명인가요?`, ps: [
    `${o.name}의 정원은 ${cap}명입니다.${rooms.length ? ` 이와 별도로 치매전담실 ${rooms.length}실(정원 합계 ${rooms.reduce((n, u) => n + (u.cap || 0), 0)}명)이 지정돼 있습니다.` : ''}${cs && cs.n > 1 ? ` ${o.sgg}의 ${cat} 기관 ${cs.n}곳은 정원이 ${cs.min}명에서 ${cs.max}명 사이이고 가운데값은 ${cs.med}명입니다.` : ''} 정원은 지정받은 최대 인원이며, 지금 비어 있는 자리(현원)는 이 자료에 없습니다. 이용할 수 있는지는 기관에 직접 물어봐야 합니다.`,
  ] });
  else sections.push({ h: `${o.name}, 어떤 급여를 하나요?`, ps: [
    `${j(o.name, '이', '가')} 지정받은 급여는 ${names}입니다. ${o.cats.length > 1 ? `한 기관이 ${j(o.cats.join(', '), '을', '를')} 함께 하므로 급여마다 다른 기관을 찾지 않아도 됩니다.` : `${cat} 한 가지만 지정받은 기관입니다.`} ${j(cat, '은', '는')} ${K.one}라서 시설처럼 정해진 정원이 없습니다.${o.dementia.length ? ` 공단의 치매 관련 급여 제공기관 자료(${BASE['치매']} 기준)에는 ${j(o.dementia.join(', '), '을', '를')} 제공하는 곳으로 올라 있습니다.` : ''}`,
  ] });
  sections.push({ h: `${o.name}, 직원은 몇 명인가요?`, kind: 'staff', ps: [
    `${BASE['지정']} 기준으로 신고된 인력은 ${staffLine || '자료에 없습니다'}${staffLine ? '입니다' : ''}.${mu.length > 1 ? ' 급여 종류마다 따로 신고하므로 같은 사람이 두 급여에 함께 올라 있을 수 있습니다.' : ''}${K.cap && cap && cw ? ` 정원 ${cap}명을 요양보호사 ${cw}명으로 나누면 요양보호사 1명에 ${(cap / cw).toFixed(1)}명꼴입니다. 정원 기준으로 계산한 값이어서 실제 근무표와는 다를 수 있습니다.` : ''}${nurse ? '' : ' 간호사와 간호조무사는 신고된 인원이 없습니다.'}`,
  ] });
  sections.push({ h: `${o.name}, 평가는 어땠나요?`, kind: 'eval', ps: [
    ev ? `${evalTxt}${subs.length > 1 ? ` 영역별로는 ${subs[0][0]} ${subs[0][1]}점이 가장 높고 ${subs[subs.length - 1][0]} ${subs[subs.length - 1][1]}점이 가장 낮습니다.` : ''}${o.evals[1] ? ` 그 앞의 ${o.evals[1].label}에서는 ${o.evals[1].grade}등급(${o.evals[1].total}점)이었습니다.` : ''} 등급과 점수는 공단 자료에 적힌 그대로 옮겼습니다.`
       : `${evalTxt} 지정일은 ${ymd(o.since)}입니다. 기록이 없다는 사실만으로 좋고 나쁨을 말할 수는 없으므로, 상담할 때 인력 배치와 급여 제공 계획을 직접 물어보는 편이 낫습니다.`,
  ] });
  sections.push({ h: `${o.name} 이용 비용은 어떻게 계산하나요?`, ps: [
    `${o.name}의 비급여 금액은 공단 공개 자료에 없습니다. 급여비용은 기관이 아니라 고시로 정해집니다. ${o.cats.map(costOf).join(' ')} 금액은 2026년 기준입니다.`,
  ] });
  sections.push({ h: `${o.sgg}의 다른 ${cat} 기관`, kind: 'peers', ps: [] });
  const faq = [
    K.cap ? { q: `${o.name}의 정원은 몇 명인가요?`, a: `${o.name}의 정원은 ${BASE['지정']} 기준 ${cap}명입니다. 현재 이용 인원과 빈자리는 공개 자료에 없어 기관에 직접 확인해야 합니다.` }
          : { q: `${j(o.name, '은', '는')} 어떤 급여를 하나요?`, a: `${j(o.name, '은', '는')} ${j(names, '으로', '로')} 지정받은 기관입니다. 급여 종류는 ${BASE['지정']} 기준 공단 자료를 따랐습니다.` },
    { q: `${o.name}에 요양보호사는 몇 명인가요?`, a: cw ? `${o.name}에 신고된 요양보호사는 ${cw}명입니다. 전체 인력은 ${staffLine}입니다.` : `${o.name}의 요양보호사 인원은 공단 자료에 없습니다. 신고된 인력은 ${staffLine || '없습니다'}.` },
    { q: `${o.name}의 평가등급은 무엇인가요?`, a: ev ? `${j(o.name, '은', '는')} ${ev.label}에서 ${ev.grade}등급(총점 ${ev.total}점)을 받았습니다. 평가일은 ${ymd(ev.date)}입니다.` : `${o.name}의 평가 기록은 공단이 공개한 2021~2025년 평가결과 파일에 없습니다. 평가 여부는 노인장기요양보험 누리집에서 다시 확인할 수 있습니다.` },
    { q: `${o.name} 전화번호와 빈자리는 어디서 확인하나요?`, a: `${o.name}의 전화번호와 현원은 노인장기요양보험 누리집(longtermcare.or.kr)의 장기요양기관 검색에서 확인합니다. 이 사이트는 공단 공개 파일에 있는 항목만 싣습니다.` },
  ];
  const title = fit40(kw, sub, '요양가이드');
  const description = fit80([`${kw} — ${o.dong} 소재, ${ymd(o.since)} 지정.`, K.cap && cap ? `정원 ${cap}명, 요양보호사 ${cw}명.` : `요양보호사 ${cw}명.`, ev ? `${ev.label} ${ev.grade}등급.` : '평가 기록 없음.', `공단 자료 ${BASE['지정']} 기준.`]);
  return { cat, kw, sub, title, description, lead, summary, sections, faq, peers, staff: st, facts: [['주소', o.addr], ['지정일', ymd(o.since)], ['급여 종류', names], ['최근 평가', ev ? `${ev.label} ${ev.grade}등급 (${ev.total}점)` : '공개 자료에 기록 없음']] as [string, string][] };
}

// ── 종류 + 시·군·구 목록 쪽 글
export function listText(cat: string, sido: string, sgg: string) {
  const K = KINDS[cat], list = inSgg(cat, sido, sgg), n = list.length, kw = `${short(sgg)} ${K.kw}`;
  const dongs: [string, Org[]][] = []; for (const o of list) { const d = dongs.find((x) => x[0] === o.dong); d ? d[1].push(o) : dongs.push([o.dong, [o]]); }
  const top = [...dongs].sort((a, b) => b[1].length - a[1].length).slice(0, 3);
  const dist = gradeDist(list), cs = K.cap ? capStats(cat, sido, sgg) : null;
  const olds = [...list].sort((a, b) => a.since.localeCompare(b.since)); const multi = list.filter((o) => o.cats.length > 1).length;
  const evd = n - (dist.find((x) => x[0] === '기록 없음')?.[1] || 0);
  const sub = `기관 ${n}곳 주소·평가등급·인력`;
  const lead = `${sido} ${sgg}에서 ${cat} 급여를 하는 장기요양기관은 ${BASE['지정']} 기준 ${n}곳입니다. ${dongs.length}개 동에 흩어져 있고 ${top.map(([d, a]) => `${d} ${a.length}곳`).join(', ')} 순으로 많습니다.`;
  const summary = [
    `${kw} 기관 ${n}곳 가운데 공단 평가 기록이 있는 곳은 ${evd}곳입니다.`,
    cs ? `정원은 ${cs.min}명에서 ${cs.max}명 사이이고 합치면 ${cs.sum.toLocaleString('ko-KR')}명입니다.` : `${multi}곳은 ${cat} 말고 다른 급여도 함께 지정받았습니다.`,
    `가장 먼저 지정된 곳은 ${ymd(olds[0].since)}, 가장 최근은 ${ymd(olds[n - 1].since)}입니다.`,
  ].join(' ');
  const sections = [
    { h: `${kw} 기관 평가등급 분포`, kind: 'dist', p: `${sgg} ${cat} 기관 ${n}곳의 최근 평가등급을 세면 ${dist.map(([g, c]) => `${g === '기록 없음' ? g : `${g}등급`} ${c}곳`).join(', ')}입니다. 등급은 공단 평가결과 파일의 값이고, 기록이 없는 곳은 평가 대상 기간에 평가를 받지 않았거나 파일에 실리지 않은 기관입니다. 등급만으로 순서를 매기지 않고 동별·이름순으로 적었습니다.` },
    cs ? { h: `${kw}, 정원은 얼마나 되나요?`, p: `${sgg} ${cat} 기관의 정원 가운데값은 ${cs.med}명입니다. 가장 작은 곳은 ${cs.min}명, 가장 큰 곳은 ${cs.max}명이고 ${cs.n}곳을 합친 정원은 ${cs.sum.toLocaleString('ko-KR')}명입니다. 정원은 지정받은 최대 인원이어서 지금 비어 있는 자리 수와는 다릅니다. 현원은 공단 누리집이나 기관에 직접 확인해야 합니다.` }
       : { h: `${kw}, 한 기관이 여러 급여를 하기도 하나요?`, p: `${sgg}의 ${cat} 기관 ${n}곳 가운데 ${multi}곳은 다른 급여도 함께 지정받았습니다. ${list.filter((o) => o.cats.length > 1).slice(0, 3).map((o) => `${o.name}(${o.cats.join('·')})`).join(', ')} 같은 곳이 그렇습니다. ${j(cat, '은', '는')} ${K.one}여서 시설처럼 정원이 정해져 있지 않고, 이용할 수 있는 시간대는 기관에 물어봐야 합니다.` },
    { h: `${kw} 비용은 어떻게 정해지나요?`, p: `${sgg}의 어느 기관을 이용해도 급여비용은 같습니다. ${costOf(cat)} 금액은 2026년 기준이고, ${n}곳의 비급여 금액은 공단 공개 자료에 없어 싣지 않았습니다.` },
  ];
  const faq = [
    { q: `${kw} 기관은 몇 곳인가요?`, a: `${sido} ${sgg}의 ${cat} 기관은 ${BASE['지정']} 기준 ${n}곳입니다. ${top[0][0]}에 ${top[0][1].length}곳으로 가장 많습니다.` },
    { q: `${kw} 기관의 평가등급은 어디서 나온 값인가요?`, a: `평가등급은 국민건강보험공단이 공개한 장기요양기관 평가결과 파일의 값입니다. ${n}곳 가운데 ${evd}곳에 기록이 있습니다.` },
    { q: `${kw} 기관의 전화번호는 왜 없나요?`, a: `전화번호와 현원은 공단이 공개한 파일에 들어 있지 않습니다. 노인장기요양보험 누리집의 장기요양기관 검색에서 기관 이름으로 찾을 수 있습니다.` },
    { q: `${kw} 기관 가운데 어디가 좋은가요?`, a: `이 사이트는 기관을 추천하거나 순위를 매기지 않습니다. ${n}곳의 주소와 인력, 평가 기록을 같은 형식으로 적어 두었으니 조건에 맞는 곳을 직접 견주어 보시면 됩니다.` },
  ];
  const title = fit40(kw, sub, '요양가이드');
  const description = fit80([`${kw} 기관 ${n}곳의 주소·지정일·인력·평가등급.`, `${top.map(([d, a]) => `${d} ${a.length}곳`).join(', ')}.`, `국민건강보험공단 자료 ${BASE['지정']} 기준.`]);
  return { K, list, n, kw, sub, title, description, lead, summary, sections, faq, dongs, dist, cs,
    facts: [['지역', `${sido} ${sgg}`], ['급여 종류', cat], ['기관 수', `${n}곳`], ['자료 기준일', BASE['지정']]] as [string, string][] };
}
