'use client';
import { useEffect, useRef, type ReactNode } from 'react';
export function Drawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (open && !d?.open) d?.showModal(); if (!open) d?.close(); }, [open]);
  return <dialog ref={ref} onClose={onClose} aria-label="Bag"><button onClick={onClose}>Close</button>{children}</dialog>;
}
