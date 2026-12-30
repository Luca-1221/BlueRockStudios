import { getShop } from '../lib/store';
import { dropState, pieceStatus } from '../lib/drops';
import { DropBanner, Grid } from '../components/storefront/Pieces';
export default async function Home() {
  const { pieces, drops } = await getShop();
  const drop = drops.find(d => dropState(d) === 'active') ?? drops.find(d => dropState(d) === 'upcoming');
  return <><section className="hero"><h1>Made once. Fired by hand.</h1>{drop && <DropBanner drop={drop} />}</section>
    <main><h2>{drop && dropState(drop) === 'active' ? 'Available now' : 'Coming next'}</h2>
      <Grid pieces={pieces.filter(p => p.dropId === drop?.id && ['available', 'preview'].includes(pieceStatus(p, new Date(), drops)))} /></main></>;
}
