import PostView, { postMeta } from '../../../../../components/PostView';
import { PAGE_OF } from '../../../../../lib/cats';
import { getPosts } from '../../../../../lib/posts';

export const dynamicParams = false;
export function generateStaticParams() {
  const ps = getPosts().filter((p) => !PAGE_OF[p.cat]);
  return ps.length ? ps.map((p) => ({ cat: p.cat, slug: p.slug })) : [{ cat: 'grade', slug: '_none' }];
}
export const generateMetadata = ({ params }: { params: { cat: string; slug: string } }) => postMeta(params.cat, params.slug);
export default function Page({ params }: { params: { cat: string; slug: string } }) { return <PostView cat={params.cat} slug={params.slug} />; }
