import type { CeramicPiece, DropWindow } from '../data/catalog';
import { pieceStatus } from './drops';
export type Cart = string[]; // SKUs; maxQty is 1 by construction
export type Shop = { pieces: CeramicPiece[]; drops: DropWindow[] };
export const cartPieces = ({ pieces, drops }: Shop, cart: Cart, now = new Date()) =>
  pieces.filter(p => cart.includes(p.sku) && pieceStatus(p, now, drops) === 'available');
export const addToCart = (shop: Shop, cart: Cart, sku: string, now = new Date()): Cart =>
  cart.includes(sku) || !cartPieces(shop, [sku], now).length ? cart : [...cart, sku];
export const removeFromCart = (cart: Cart, sku: string) => cart.filter(s => s !== sku);
export const money = (c: number) => `$${(c / 100).toFixed(2)}`;
