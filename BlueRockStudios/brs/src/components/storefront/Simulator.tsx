'use client';
import { useState } from 'react';
import type { Shop } from '../../lib/cart';
import { dropState, pieceStatus } from '../../lib/drops';
export function Simulator({ pieces, drops }: Shop) {
  const [time, setTime] = useState('2026-12-29T18:00');
  const now = new Date(`${time}Z`);
  return <main className="stack"><h2>Time simulator</h2><p>Preview any moment. Nothing changes on the live site.</p>
    <label>Date and time (UTC)<input type="datetime-local" value={time} onChange={e => setTime(e.target.value)} /></label>
    {!Number.isNaN(now.getTime()) && drops.map(d => <p key={d.id}><strong>{d.name}: {dropState(d, now)}</strong><br />
      {pieces.filter(p => p.dropId === d.id).map(p => `${p.title} (${pieceStatus(p, now, drops)})`).join(', ') || 'No pieces'}</p>)}
  </main>;
}
