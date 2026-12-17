import { BoltIcon } from "./BoltIcon";

/** Placeholder de marca para familias sin fotos todavía. */
export function ImagePlaceholder({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-mist to-[#dcebe3] text-slate/50 ${className}`}
      role="img"
      aria-label={label ? `${label}: imagen no disponible` : "Imagen no disponible"}
    >
      <BoltIcon className="h-10 w-10" />
      <span className="heading text-xs tracking-widest">Nami Eléctrico</span>
    </div>
  );
}
