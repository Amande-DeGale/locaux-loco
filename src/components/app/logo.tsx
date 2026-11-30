export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="12" className="fill-primary" />
      <path d="M12 32 32 14l20 18v18H12z" className="fill-primary-foreground" />
      <path d="M8 34 32 12l24 22" fill="none" className="stroke-wood" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="27" y="36" width="10" height="14" className="fill-wood" />
    </svg>
  );
}
