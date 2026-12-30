import { DROPS, type CeramicPiece, type DropWindow } from '../data/catalog';
export type DropState = 'active'|'upcoming'|'archived';
export const dropState = (d: DropWindow, now = new Date()): DropState =>
  now < new Date(d.start) ? 'upcoming' : now < new Date(d.end) ? 'active' : 'archived';
export function pieceStatus(p: CeramicPiece, now = new Date(), drops = DROPS): 'available'|'preview'|'sold'|'archive' {
  const d = drops.find(x => x.id === p.dropId);
  const s = d ? dropState(d, now) : 'archived';
  if (p.stock < 1) return 'sold';
  return s === 'active' ? 'available' : s === 'upcoming' ? 'preview' : 'archive';
}
