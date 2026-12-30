import { CATEGORIES, type CeramicPiece, type DropWindow } from '../data/catalog';
import { PACKING_G, WEIGHT_TIERS } from '../data/shipping';
export function nextSku(drop: string, category: string, taken: string[]) {
  const stem = `brs-${drop}-${category.replace(/(planter|vessel|mug|set)s$/, '$1')}-`;
  const max = Math.max(0, ...taken.filter(s => s.startsWith(stem)).map(s => Number(s.slice(stem.length))));
  return stem + String(max + 1).padStart(3, '0');
}
export function pieceErrors(p: CeramicPiece, drops: DropWindow[]) {
  const e: string[] = [];
  if (!p.title.trim()) e.push('Add a title.');
  if (!/^brs-(sp|su|au|wi)\d{2}-(planter|vessel|tableware|mug|sculptural|set)-\d{3,}$/.test(p.sku)) e.push('SKU pattern is wrong.');
  if (!drops.some(d => d.id === p.dropId)) e.push('Choose a drop.');
  if (!CATEGORIES.includes(p.category)) e.push('Choose a category.');
  if (!(Number.isInteger(p.priceCents) && p.priceCents >= 50)) e.push('Price must be at least $0.50.');
  if (!(p.weightG > 0 && p.weightG + PACKING_G <= WEIGHT_TIERS.at(-1)!.maxG)) e.push('Weight is missing or too heavy for the shipping tiers.');
  if (!(p.heightCm > 0 && p.widthCm > 0)) e.push('Add height and width.');
  return e;
}
