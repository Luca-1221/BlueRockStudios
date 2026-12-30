import Stripe from 'stripe';
import { setSold, unlock } from '../../../lib/store';
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY, secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return new Response('Not configured', { status: 503 });
  let event: Stripe.Event;
  try { event = new Stripe(key).webhooks.constructEvent(await req.text(), req.headers.get('stripe-signature') ?? '', secret); }
  catch { return new Response('Bad signature', { status: 400 }); }
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.expired') {
    const s = event.data.object, skus = s.metadata?.skus?.split(',') ?? [];
    if (event.type === 'checkout.session.completed' && s.payment_status === 'paid') for (const sku of skus) await setSold(sku, true);
    await unlock(skus, s.metadata?.lockId ?? '');
  }
  return new Response('ok');
}
