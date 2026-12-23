import CatView, { catMeta } from '../../../../components/CatView';
import { BOARD_CATS } from '../../../../lib/cats';

export const dynamicParams = false;
export const generateStaticParams = () => BOARD_CATS.map((c) => ({ cat: c.slug }));
export const generateMetadata = ({ params }: { params: { cat: string } }) => catMeta(params.cat);
export default function Page({ params }: { params: { cat: string } }) { return <CatView slug={params.cat} />; }
