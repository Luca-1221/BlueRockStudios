import { ZONES, WEIGHT_TIERS, PACKING_G, FRAGILE_CENTS, type Zone } from '../data/shipping';
import type { CeramicPiece } from '../data/catalog';
// SEAM: swap for live Shippo/EasyPost rates (server side) or Shopify/Stripe checkout rates.
export function calculateShippingQuote(pieces: CeramicPiece[], zone: Zone) {
  if (!pieces.length) return { ok:true as const, weightG:0, cents:0 };
  const weightG = pieces.reduce((n,p) => n + p.weightG + PACKING_G, 0);
  const tier = WEIGHT_TIERS.find(t => weightG <= t.maxG);
  if (!tier || !ZONES[zone]) return { ok:false as const, reason:'Contact the studio for a shipping quote.' };
  return { ok:true as const, weightG, cents: Math.round(tier.cents * ZONES[zone].multiplier) + FRAGILE_CENTS * pieces.length };
}
