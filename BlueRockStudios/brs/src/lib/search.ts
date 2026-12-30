import type { CeramicPiece } from '../data/catalog';
export function searchPieces(pieces: CeramicPiece[], query: string, category?: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return pieces.filter(p => {
    const text = `${p.title} ${p.category} ${p.clay} ${p.glaze} ${p.heightCm}x${p.widthCm}cm ${p.sku}`.toLowerCase();
    return (!category || p.category === category) && words.every(w => text.includes(w));
  });
}
