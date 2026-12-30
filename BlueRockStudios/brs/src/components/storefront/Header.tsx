'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { CATEGORIES, type CeramicPiece } from '../../data/catalog';
import { searchPieces } from '../../lib/search';
export function Header({ pieces, count, onBag }: { pieces: CeramicPiece[]; count: number; onBag: () => void }) {
  const [q, setQ] = useState('');
  const path = usePathname();
  const hits = q.trim() ? searchPieces(pieces, q).slice(0, 6) : [];
  return (
    <header>
      <a className="brand" href="/">Blue Rock Studios</a>
      <details className="menu" key={path} style={{ border: 0, padding: 0 }}>
        <summary>Shop</summary>
        <nav className="pop">{CATEGORIES.map(c => <a key={c} href={`/collections/${c}`}>{c[0]!.toUpperCase() + c.slice(1)}</a>)}</nav>
      </details>
      <a href="/drops">Drops</a>
      <div className="menu">
        <input type="search" aria-label="Search pieces" placeholder="Search pieces" value={q} onChange={e => setQ(e.target.value)} />
        {q.trim() && <div className="pop">{hits.map(p => <a key={p.sku} href={`/pieces/${p.sku}`}>{p.title}</a>)}{!hits.length && <span>No match. Try a category or glaze.</span>}</div>}
      </div>
      <button onClick={onBag}>Bag ({count})</button>
    </header>
  );
}
