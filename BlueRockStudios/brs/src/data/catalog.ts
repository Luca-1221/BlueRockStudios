export const CATEGORIES = ['planters','vessels','tableware','mugs','sculptural','sets'] as const;
export type Category = (typeof CATEGORIES)[number];
export interface DropWindow { id: string; name: string; season: 'spring'|'summer'|'autumn'|'winter'; start: string; end: string }
export interface CeramicPiece {
  sku: string; title: string; category: Category; dropId: string; priceCents: number;
  stock: 0 | 1; clay: string; glaze: string; heightCm: number; widthCm: number; weightG: number;
  images: string[]; details?: string;
}
export const DROPS: DropWindow[] = [
  { id:'sp26', name:'Spring 2026', season:'spring', start:'2026-03-20T16:00:00Z', end:'2026-06-01T04:00:00Z' },
  { id:'su26', name:'Summer 2026', season:'summer', start:'2026-06-20T16:00:00Z', end:'2026-09-01T04:00:00Z' },
  { id:'au26', name:'Autumn 2026', season:'autumn', start:'2026-09-22T16:00:00Z', end:'2026-11-25T05:00:00Z' },
  { id:'wi26', name:'Winter 2026', season:'winter', start:'2026-12-01T17:00:00Z', end:'2027-03-01T05:00:00Z' },
  { id:'sp27', name:'Spring 2027', season:'spring', start:'2027-03-20T16:00:00Z', end:'2027-06-01T04:00:00Z' },
];
// SAMPLE DATA: replace every item, price and weight with the studio's real pieces.
const p = (sku:string, title:string, category:Category, priceCents:number, weightG:number, stock:0|1=1): CeramicPiece =>
  ({ sku, title, category, priceCents, weightG, stock, dropId: sku.split('-')[1]!, clay:'Stoneware', glaze:'Sample glaze', heightCm:14, widthCm:12, images:[] });
export const PIECES: CeramicPiece[] = [
  p('brs-wi26-planter-001','Sample Footed Planter','planters',8800,1400),
  p('brs-wi26-planter-002','Sample Hanging Planter','planters',6400,900),
  p('brs-wi26-vessel-001','Sample Tall Vessel','vessels',12000,1700),
  p('brs-wi26-mug-001','Sample Mug','mugs',3800,420),
  p('brs-wi26-tableware-001','Sample Serving Bowl','tableware',7200,1100,0),
  p('brs-sp27-sculptural-001','Sample Stacked Form','sculptural',15000,2200),
  p('brs-sp27-set-001','Sample Cup Pair','sets',7600,900),
  p('brs-sp26-planter-001','Sample Ridge Planter','planters',8200,1300,0),
];
