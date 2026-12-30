'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { mkdir, writeFile } from 'node:fs/promises';
import { put } from '@vercel/blob';
import type { CeramicPiece, Category, DropWindow } from '../../data/catalog';
import { isAdmin } from '../../lib/auth';
import { deletePiece, getShop, saveDrop, savePiece, setSold } from '../../lib/store';
import { nextSku, pieceErrors } from '../../lib/validate';
async function guard() { if (!isAdmin((await headers()).get('authorization'))) throw new Error('Sign in required'); }
function done(message: string): never { redirect(`/admin?message=${encodeURIComponent(message)}`); }
export async function save(form: FormData) {
  await guard();
  const text = (k: string) => String(form.get(k) ?? '').trim();
  const { pieces, drops } = await getShop();
  const old = pieces.find(p => p.sku === text('sku'));
  const category = old?.category ?? (text('category') as Category), dropId = old?.dropId ?? text('dropId');
  const sku = old?.sku ?? nextSku(dropId, category, pieces.map(p => p.sku));
  const piece: CeramicPiece = {
    sku, category, dropId, stock: 1, title: text('title'),
    priceCents: Math.round(Number(text('price')) * 100), weightG: Math.round(Number(text('weight'))),
    heightCm: Number(text('height')), widthCm: Number(text('width')), clay: text('clay'), glaze: text('glaze'), details: text('details'),
    images: form.get('clearPhotos') ? [] : [...(old?.images ?? [])],
  };
  const errors = pieceErrors(piece, drops);
  if (errors.length) done(errors.join(' '));
  const photo = form.get('photo');
  if (photo instanceof File && photo.size) {
    const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[photo.type];
    if (!ext) done('Photos must be JPG, PNG or WebP.');
    const name = `${sku}-${Date.now()}.${ext}`;
    if (process.env.VERCEL) piece.images.push((await put(`pieces/${name}`, photo, { access: 'public' })).url);
    else {
      await mkdir('public/images/pieces', { recursive: true });
      await writeFile(/*turbopackIgnore: true*/ `public/images/pieces/${name}`, Buffer.from(await photo.arrayBuffer()));
      piece.images.push(name);
    }
  }
  await savePiece(piece);
  done(`Saved ${piece.title}.`);
}
export async function change(form: FormData) {
  await guard();
  const sku = String(form.get('sku')), action = form.get('action');
  if (action === 'delete') { if (!form.get('confirm')) done('Tick the box to confirm deleting.'); await deletePiece(sku); }
  else await setSold(sku, action === 'sold');
  done('Updated.');
}
export async function addDrop(form: FormData) {
  await guard();
  const id = String(form.get('id')).trim(), start = `${form.get('start')}:00Z`, end = `${form.get('end')}:00Z`;
  const season = ({ sp: 'spring', su: 'summer', au: 'autumn', wi: 'winter' } as const)[id.slice(0, 2) as 'sp'];
  if (!/^(sp|su|au|wi)\d{2}$/.test(id) || !(Date.parse(start) < Date.parse(end))) done('Use an id like su27, with the end after the start.');
  await saveDrop({ id, season, start, end, name: String(form.get('name')) } satisfies DropWindow);
  done('Drop saved.');
}
