'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { addToCart, cartPieces, money, removeFromCart, type Cart, type Shop } from '../../lib/cart';
import { calculateShippingQuote } from '../../lib/shipping';
import { ZONES, type Zone } from '../../data/shipping';
import { Drawer } from '../ui/Drawer';
import { CeramicPlaceholder } from '../ui/CeramicPlaceholder';
import { Header } from './Header';

const Ctx = createContext<Shop & { cart: Cart; add: (sku: string) => void }>({ pieces: [], drops: [], cart: [], add: () => {} });
export const useBag = () => useContext(Ctx);

export function Store({ pieces, drops, children }: Shop & { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>([]);
  const [open, setOpen] = useState(false);
  const [zone, setZone] = useState<Zone>('us');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { try { if (location.pathname === '/success') localStorage.removeItem('brs-bag'); const v = JSON.parse(localStorage.getItem('brs-bag') ?? '[]'); if (Array.isArray(v)) setCart(v); } catch {} setLoaded(true); }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem('brs-bag', JSON.stringify(cart)); } catch {} }, [cart, loaded]);
  const shop = { pieces, drops };
  const items = cartPieces(shop, cart);
  const quote = calculateShippingQuote(items, zone);
  const subtotal = items.reduce((n, p) => n + p.priceCents, 0);
  const add = (sku: string) => { setCart(c => addToCart(shop, c, sku)); setNote(''); setOpen(true); };
  async function checkout() {
    setBusy(true); setNote('');
    try {
      const res = await fetch('/api/checkout', { method: 'POST', body: JSON.stringify({ skus: items.map(p => p.sku), zone }) });
      const data = await res.json();
      if (data.url) return location.assign(data.url);
      setNote(data.message);
    } catch { setNote('Checkout did not open. Check your connection and try again.'); }
    setBusy(false);
  }
  return (
    <Ctx.Provider value={{ ...shop, cart, add }}>
      <Header pieces={pieces} count={items.length} onBag={() => setOpen(true)} />
      {children}
      <Drawer open={open} onClose={() => setOpen(false)}>
        <div className="stack">
          <h2>Your bag</h2>
          {!items.length && <p>Your bag is empty. Browse the current drop to add a piece.</p>}
          {items.map(p => <div className="line" key={p.sku}><CeramicPlaceholder ratio="1:1" label={p.title} src={p.images[0]} /><div>{p.title}<br />{money(p.priceCents)}<br /><button className="link" onClick={() => setCart(c => removeFromCart(c, p.sku))}>Remove</button></div></div>)}
          <label>Ship to <select value={zone} onChange={e => setZone(e.target.value as Zone)}>{Object.entries(ZONES).map(([k, z]) => <option key={k} value={k}>{z.label}</option>)}</select></label>
          <p>Subtotal {money(subtotal)}</p>
          <p>{quote.ok ? `Estimated shipping ${money(quote.cents)}` : quote.reason}</p>
          {quote.ok && <p><strong>Total before tax {money(subtotal + quote.cents)}</strong></p>}
          <button className="solid" disabled={busy || !items.length || !quote.ok} onClick={checkout}>{busy ? 'Opening checkout…' : 'Check out'}</button>
          <p role="status">{note}</p>
        </div>
      </Drawer>
    </Ctx.Provider>
  );
}
