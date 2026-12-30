import type { ReactNode } from 'react';
import '../components/ui/tokens.css';
import { Store } from '../components/storefront/Store';
import { getShop } from '../lib/store';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Blue Rock Studios', description: 'One-of-one handmade ceramics, released in seasonal drops.' };
export default async function Layout({ children }: { children: ReactNode }) {
  const shop = await getShop();
  return <html lang="en"><body><Store {...shop}>{children}</Store><footer>Blue Rock Studios. Each piece is made once. Shipping is calculated in your bag.</footer></body></html>;
}
