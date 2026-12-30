'use client';
import { useEffect, useState } from 'react';
import { type CeramicPiece, type DropWindow } from '../../data/catalog';
import { dropState, pieceStatus } from '../../lib/drops';
import { money } from '../../lib/cart';
import { CeramicPlaceholder } from '../ui/CeramicPlaceholder';
import { useBag } from './Store';
const LABEL = { available: '1 of 1, 1 in stock', preview: 'Coming soon', sold: 'Sold', archive: 'Archive' };

export function DropBanner({ drop }: { drop: DropWindow }) {
  const [now, setNow] = useState<Date>();
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  if (!now) return <p>{drop.name}</p>;
  const state = dropState(drop, now);
  const mins = Math.max(0, Math.floor((Date.parse(state === 'upcoming' ? drop.start : drop.end) - now.getTime()) / 60000));
  return <p className="badge">{drop.name}: {state === 'archived' ? 'closed' : `${state === 'upcoming' ? 'opens' : 'closes'} in ${Math.floor(mins / 1440)}d ${Math.floor(mins / 60) % 24}h ${mins % 60}m`}</p>;
}
export function Grid({ pieces }: { pieces: CeramicPiece[] }) {
  const { drops } = useBag();
  if (!pieces.length) return <p>No pieces here yet. <a href="/drops">See upcoming drops</a></p>;
  return <div className="grid">{pieces.map(p => (
    <a key={p.sku} href={`/pieces/${p.sku}`}>
      <CeramicPlaceholder label={p.title} src={p.images[0]} />
      <div className="row"><span>{p.title}</span><span>{money(p.priceCents)}</span></div><p className="badge">{LABEL[pieceStatus(p, new Date(), drops)]}</p>
    </a>))}</div>;
}
export function Detail({ piece: p }: { piece: CeramicPiece }) {
  const { cart, add, drops } = useBag();
  const status = pieceStatus(p, new Date(), drops);
  const drop = drops.find(d => d.id === p.dropId)!;
  return (
    <main className="split">
      <div className="stack">{(p.images.length ? p.images : [undefined]).map((src, i) => <CeramicPlaceholder key={i} label={p.title} src={src} />)}</div>
      <div className="stack sticky">
        <h1>{p.title}</h1><p>{money(p.priceCents)}</p><p className="badge">{LABEL[status]}</p>
        {status === 'preview' && <><DropBanner drop={drop} /><a href={`mailto:hello@example.com?subject=Notify me: ${p.sku}`}>Email me about this drop</a></>}
        <button className="solid" disabled={status !== 'available' || cart.includes(p.sku)} onClick={() => add(p.sku)}>{cart.includes(p.sku) ? 'In your bag' : status === 'available' ? 'Add to bag' : LABEL[status]}</button>
        <details open><summary>Details</summary><p>{p.heightCm} cm high, {p.widthCm} cm wide. {p.clay}, {p.glaze}. SKU {p.sku}</p>{p.details && <p>{p.details}</p>}</details>
        <details><summary>Packing and shipping</summary><p>Each piece is packed in its own fragile box. The buyer pays shipping, estimated in your bag.</p></details>
      </div>
    </main>
  );
}
