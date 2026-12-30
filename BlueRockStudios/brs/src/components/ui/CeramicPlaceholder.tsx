export function CeramicPlaceholder({ label, src, ratio = '4:5' }: { label: string; src?: string; ratio?: '4:5' | '1:1' }) {
  const cls = ratio === '1:1' ? 'frame square' : 'frame';
  if (src) return <img className={cls} src={/^(https:|\/)/.test(src) ? src : `/images/pieces/${src}`} alt={label} />;
  return (
    <svg className={cls} viewBox={ratio === '1:1' ? '0 50 400 400' : '0 0 400 500'} role="img" aria-label={`Photo coming: ${label}`} data-todo="TODO: replace with high-res photo">
      <path d="M130 190h140l-18 150h-104z" fill="none" stroke="#1f3a93" strokeWidth="2" />
      <text x="200" y="390" textAnchor="middle" fill="#666a70" fontSize="16">Photo coming</text>
    </svg>
  );
}
