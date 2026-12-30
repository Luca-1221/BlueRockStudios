# Blue Rock Studios storefront
Next.js 16 and TypeScript. Checks: `npm run typecheck && npm test && npm run build`.

## Run on your computer
Install Node 22, then `npm install && npm run dev`. Shop: http://localhost:3000. Admin: http://localhost:3000/admin (no password locally). Sample pieces show only here; the published shop starts empty.

## Publish
1. Put this folder in a private GitHub repository.
2. In Vercel, import the repository. Use the Pro plan: the free plan does not allow commercial use.
3. In the project's Storage tab, add **Upstash Redis** (listings and holds) and a **public Blob** store (photos). Connect both to the project.
4. Under Environment Variables, add `ADMIN_PASSWORD` (long and unique). Redeploy.
5. Create a Stripe account. Add `STRIPE_SECRET_KEY` (start with the test key).
6. In Stripe, add a webhook to `https://YOUR-DOMAIN/api/webhook` for `checkout.session.completed` and `checkout.session.expired`. Add its signing secret as `STRIPE_WEBHOOK_SECRET`. Redeploy.
7. Visit `/admin` (any username), add a listing, and buy it with card `4242 4242 4242 4242`. It should show as Sold.
8. Replace the placeholder rates in `src/data/shipping.ts` and the email `hello@example.com` in `src/components/storefront/Pieces.tsx`.
9. Switch to the live Stripe key and a live webhook (new signing secret). Add your domain.

Optional: `SITE_URL` (your domain), `STRIPE_TAX=true` (only after setting up Stripe Tax).

## Making changes
Listings, photos, sold status and drop dates: `/admin`. Design, wording and shipping rates: edit the file in GitHub and Vercel redeploys it. Colors and type are in `src/components/ui/tokens.css`.

## One-of-one inventory locking
- **Stripe (built in):** checkout holds each SKU with an atomic `SET NX`. A second buyer is refused. Payment marks it sold; an expired session releases it. Holds lapse after 2 hours if Stripe never reports back, so keep the webhook healthy.
- **Shippo:** not connected. Buy labels using the Stripe order address. For live rates, replace `calculateShippingQuote` with a server call to Shippo.
- **Shopify instead:** track quantity 1 per product with "continue selling when out of stock" off, and replace `/api/checkout` with Shopify checkout.

## Know before selling
- Stripe limits addresses by country, not state. Check that no Alaska or Hawaii order paid the contiguous US rate.
- If you sell a piece in person, mark it sold before someone online starts checkout.
