/** Rayo de Nami Eléctrico. Toma el color del texto salvo que se pase otro. */
export function BoltIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 2 5 13.5h5.5L9 22l9.5-12.5H13z" />
    </svg>
  );
}
