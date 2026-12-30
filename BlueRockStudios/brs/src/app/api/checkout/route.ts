import { cookies } from 'next/headers';
import Stripe from 'stripe';
import { cartPieces } from '../../../lib/cart';
import { calculateShippingQuote } from '../../../lib/shipping';
import { getShop, lockAll, unlock } from '../../../lib/store';
import { ZONES, type Zone } from '../../../data/shipping';
const say = (message: string, status: number) => Response.json({ message }, { status });
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { skus?: unknown; zone?: string } | null;
  const skus = Array.isArray(body?.skus) ? [...new Set(body.skus.map(String))] : [];
  if (!skus.length || skus.length > 15 || !body?.zone || !Object.hasOwn(ZONES, body.zone)) return say('Your bag could not be read. Reload and try again.', 400);
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return say('Checkout is not connected yet.', 503);
  const stripe = new Stripe(key), jar = await cookies(), zone = body.zone as Zone, id = crypto.randomUUID();
  // Returning from an abandoned checkout: close it so the buyer is not blocked by their own hold.
  const previous = jar.get('brs-session')?.value;
  if (previous) try {
    const old = await stripe.checkout.sessions.retrieve(previous);
    if (old.status === 'open') { await stripe.checkout.sessions.expire(previous); await unlock(old.metadata!.skus!.split(','), old.metadata!.lockId!); }
  } catch {}
  if (!(await lockAll(skus, id))) return say('Someone else is checking out one of these pieces. Try again later.', 409);
  try {
    const items = cartPieces(await getShop(), skus); // read after locking; prices come from the server
    const quote = calculateShippingQuote(items, zone);
    if (items.length !== skus.length || !quote.ok) { await unlock(skus, id); return say('A piece is no longer available. Remove it and try again.', 409); }
    const origin = process.env.SITE_URL || new URL(req.url).origin;
    const session = await stripe.checkout.sessions.create({
      mode: 'payment', allowed_payment_method_types: ['card'], expires_at: Math.floor(Date.now() / 1000) + 1860,
      line_items: items.map(p => ({ quantity: 1, price_data: { currency: 'usd', unit_amount: p.priceCents, product_data: { name: p.title, metadata: { sku: p.sku } } } })),
      shipping_address_collection: { allowed_countries: [ZONES[zone].country] },
      shipping_options: [{ shipping_rate_data: { type: 'fixed_amount', display_name: `Shipping, ${ZONES[zone].label}`, fixed_amount: { amount: quote.cents, currency: 'usd' } } }],
      ...(process.env.STRIPE_TAX === 'true' ? { automatic_tax: { enabled: true } } : {}),
      metadata: { skus: skus.join(','), lockId: id, zone },
      success_url: `${origin}/success`, cancel_url: origin,
    });
    jar.set('brs-session', session.id, { httpOnly: true, sameSite: 'lax', secure: origin.startsWith('https'), maxAge: 3600 });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error(error); await unlock(skus, id);
    return say('Checkout did not open. Try again in a moment.', 502);
  }
}
