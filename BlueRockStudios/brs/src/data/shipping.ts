// PLACEHOLDER RATES: confirm against real carrier quotes before launch.
export const ZONES = {
  us: { country:'US', label:'Contiguous US', multiplier:1 },
  akhi: { country:'US', label:'Alaska and Hawaii', multiplier:1.6 },
  ca: { country:'CA', label:'Canada', multiplier:1.9 },
} as const;
export type Zone = keyof typeof ZONES;
export const WEIGHT_TIERS = [ {maxG:1500,cents:1200}, {maxG:4000,cents:1900}, {maxG:9000,cents:3000}, {maxG:20000,cents:5200} ];
export const PACKING_G = 350;
export const FRAGILE_CENTS = 400; // per piece
