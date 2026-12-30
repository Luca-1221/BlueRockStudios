import { notFound } from 'next/navigation';
import { CATEGORIES } from '../../../data/catalog';
import { getShop } from '../../../lib/store';
import { searchPieces } from '../../../lib/search';
import { Grid } from '../../../components/storefront/Pieces';
export default async function Collection({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!(CATEGORIES as readonly string[]).includes(category)) notFound();
  return <main><h1 style={{ textTransform: 'capitalize' }}>{category}</h1><Grid pieces={searchPieces((await getShop()).pieces, '', category)} /></main>;
}
