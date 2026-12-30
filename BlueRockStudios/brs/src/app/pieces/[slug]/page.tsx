import { notFound } from 'next/navigation';
import { getShop } from '../../../lib/store';
import { Detail } from '../../../components/storefront/Pieces';
export default async function Piece({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = (await getShop()).pieces.find(p => p.sku === slug);
  if (!piece) notFound();
  return <Detail piece={piece} />;
}
