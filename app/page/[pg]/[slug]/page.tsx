import { notFound } from 'next/navigation';
import PostView, { postMeta } from '../../../../components/PostView';
import { PAGE_OF } from '../../../../lib/cats';
import { getPosts } from '../../../../lib/posts';

const catOfPg = (pg: string) => Object.keys(PAGE_OF).find((k) => PAGE_OF[k] === pg);
export const dynamicParams = false;
export function generateStaticParams() {
  const ps = getPosts().filter((p) => PAGE_OF[p.cat]);
  return ps.length ? ps.map((p) => ({ pg: PAGE_OF[p.cat], slug: p.slug })) : [{ pg: 'page25', slug: '_none' }];
}
export const generateMetadata = ({ params }: { params: { pg: string; slug: string } }) => postMeta(catOfPg(params.pg) || '', params.slug);
export default function Page({ params }: { params: { pg: string; slug: string } }) {
  const cat = catOfPg(params.pg);
  if (!cat) notFound();
  return <PostView cat={cat} slug={params.slug} />;
}
