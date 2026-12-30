import { getShop } from '../../lib/store';
import { DropBanner, Grid } from '../../components/storefront/Pieces';
export default async function Drops() {
  const { pieces, drops } = await getShop();
  return <main><h1>Drops</h1>{[...drops].reverse().map(d => <section key={d.id} style={{ marginTop: 64 }}><DropBanner drop={d} /><Grid pieces={pieces.filter(p => p.dropId === d.id)} /></section>)}</main>;
}
