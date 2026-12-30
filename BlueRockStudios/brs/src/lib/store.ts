// Server only. Upstash Redis when its env vars exist, otherwise a local JSON file.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { DROPS, PIECES, type CeramicPiece, type DropWindow } from '../data/catalog';
const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
function local(a: string[]): unknown {
  const file = process.env.BRS_DATA_FILE || '.data/store.json';
  const db: any = existsSync(/*turbopackIgnore: true*/ file) ? JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, 'utf8')) : {};
  const [op, key = '', x = '', y = ''] = a;
  if (op === 'HGETALL') return Object.entries(db[key] ?? {}).flat();
  if (op === 'SMEMBERS') return db[key] ?? [];
  let out: unknown = null;
  if (op === 'HSET') (db[key] ??= {})[x] = y;
  if (op === 'HDEL') delete db[key]?.[x];
  if (op === 'SADD') db[key] = [...new Set([...(db[key] ?? []), x])];
  if (op === 'SREM') db[key] = (db[key] ?? []).filter((v: string) => v !== x);
  if (op === 'SET' && !(db[key]?.until > Date.now())) { db[key] = { v: x, until: Date.now() + Number(a[5]) * 1000 }; out = 'OK'; }
  if (op === 'EVAL' && db[a[3]!]?.v === a[4]) delete db[a[3]!];
  mkdirSync(/*turbopackIgnore: true*/ dirname(file), { recursive: true }); writeFileSync(/*turbopackIgnore: true*/ file, JSON.stringify(db, null, 2));
  return out;
}
async function cmd(...a: string[]): Promise<any> {
  if (!url()) { if (process.env.VERCEL) throw new Error('Database is not connected.'); return local(a); }
  const res = await fetch(url()!, { method: 'POST', headers: { Authorization: `Bearer ${token()}` }, body: JSON.stringify(a), cache: 'no-store' });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}
const hash = async <T,>(key: string) => ((await cmd('HGETALL', key)) as string[]).filter((_, i) => i % 2).map(v => JSON.parse(v) as T);
export async function getShop() {
  if (!url() && process.env.VERCEL) return { pieces: [] as CeramicPiece[], drops: DROPS };
  const [saved, sold, custom] = await Promise.all([hash<CeramicPiece>('brs:pieces'), cmd('SMEMBERS', 'brs:sold') as Promise<string[]>, hash<DropWindow>('brs:drops')]);
  const list = saved.length || process.env.NODE_ENV !== 'development' ? saved : PIECES; // samples show in dev only
  const pieces = list.map(p => ({ ...p, stock: sold.includes(p.sku) ? 0 as const : p.stock })).sort((a, b) => a.sku.localeCompare(b.sku));
  const drops = [...new Map([...DROPS, ...custom].map(d => [d.id, d])).values()].sort((a, b) => a.start.localeCompare(b.start));
  return { pieces, drops };
}
export const savePiece = (p: CeramicPiece) => cmd('HSET', 'brs:pieces', p.sku, JSON.stringify(p));
export const deletePiece = (sku: string) => cmd('HDEL', 'brs:pieces', sku);
export const saveDrop = (d: DropWindow) => cmd('HSET', 'brs:drops', d.id, JSON.stringify(d));
export const setSold = (sku: string, sold: boolean) => cmd(sold ? 'SADD' : 'SREM', 'brs:sold', sku);
const RELEASE = "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) end return 0";
export async function unlock(skus: string[], id: string) { for (const s of skus) await cmd('EVAL', RELEASE, '1', `brs:lock:${s}`, id); }
export async function lockAll(skus: string[], id: string) {
  for (const [i, s] of skus.entries()) {
    if (await cmd('SET', `brs:lock:${s}`, id, 'NX', 'EX', '7200') !== 'OK') { await unlock(skus.slice(0, i), id); return false; }
  }
  return true;
}
