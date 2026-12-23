// /page/page25·page26·page15 — 분류 쪽(가족요양·재가서비스·비용). page21(소개)은 옆 폴더의 고정 페이지
import { notFound } from 'next/navigation';
import CatView, { catMeta } from '../../../components/CatView';
import { PAGE_OF } from '../../../lib/cats';

const catOfPg = (pg: string) => Object.keys(PAGE_OF).find((k) => PAGE_OF[k] === pg);
export const dynamicParams = false;
export const generateStaticParams = () => Object.values(PAGE_OF).map((pg) => ({ pg }));
export const generateMetadata = ({ params }: { params: { pg: string } }) => catMeta(catOfPg(params.pg) || '');
export default function Page({ params }: { params: { pg: string } }) {
  const cat = catOfPg(params.pg);
  if (!cat) notFound();
  return <CatView slug={cat} />;
}
