import { PIECES, DROPS } from '../src/data/catalog';
import { pieceErrors } from '../src/lib/validate';
const errors = DROPS.filter(d => !(Date.parse(d.start) < Date.parse(d.end))).map(d => `${d.id}: bad dates`);
for (const p of PIECES) errors.push(...pieceErrors(p, DROPS).map(e => `${p.sku}: ${e}`));
if (new Set(PIECES.map(p => p.sku)).size !== PIECES.length) errors.push('Duplicate SKU');
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Catalog OK: ${PIECES.length} pieces, ${DROPS.length} drops`);
