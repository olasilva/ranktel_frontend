export default function Loader({ label = 'Loading…', className = '' }) {
  return (
    <div role="status" aria-live="polite" className={`flex items-center gap-3 text-sm text-muted ${className}`}>
      <img src="/images/logo.png" alt="" aria-hidden="true" className="h-8 w-8 shrink-0 animate-spin object-contain motion-reduce:animate-none" />
      <span>{label}</span>
    </div>
  );
}
