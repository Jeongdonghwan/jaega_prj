// 사이트 설정 — 이름·도메인·연락처는 이 파일만 고치면 전 페이지에 반영된다.
// 재가요양 정보 사이트(기획서: Downloads/재가요양-정보사이트-기획서.html, 2026-12-17). 1단계 = 정보 글, 2단계 = 지역 페이지, 3단계 = 센터 소개(은평구 개업 때).

export const SITE_URL = process.env.SITE_URL || 'https://yoyangguide.kr'; // 2026-12-17 사용자 결정(whois 미등록 확인). deploy.yml 도 여기서 읽는다
export const BRAND = '요양가이드';
export const SITE_NAME = `노인장기요양보험·장기요양등급·방문요양·요양보호사 | ${BRAND}`;
export const SITE_DESC = '장기요양등급 신청부터 방문요양 비용, 가족요양, 복지용구, 요양보호사 자격까지 공단 자료를 기준으로 정리한 재가요양 정보.';
export const AREA = '서울·경기';

// 운영 주체·연락처 — 사용자에게 받으면 채운다. 비어 있으면 화면에 표시하지 않는다(지어내지 않음).
export const OPERATOR = { name: '', email: '' };

export const CENTER_ENABLED = false; // 3단계(센터 소개·상담) — 개업 때 true

export const UPDATED = '2026-12-17'; // 사이트 공통 개정일(sitemap lastmod 기본값)

export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저·서치콘솔 소유확인 content 값 (도메인 연결 뒤 받기)
export const NAVER_VERIFY = '';
export const GOOGLE_VERIFY = '';
