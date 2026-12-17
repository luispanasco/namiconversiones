import { BoltIcon } from "./BoltIcon";
import { NamiLogo } from "./NamiLogo";

// Logo de Nami + rayo + "Eléctrico". Va sobre fondo oscuro (header y footer).
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 sm:gap-3 ${className}`}>
      <NamiLogo className="h-4 min-[420px]:h-5 sm:h-6" />
      <span aria-hidden="true" className="h-6 w-px bg-white/20 sm:h-7" />
      <span className="heading flex items-center gap-1 pt-0.5 text-sm tracking-wider text-mint sm:text-base">
        <BoltIcon className="h-4 w-4 sm:h-5 sm:w-5" />
        Eléctrico
      </span>
    </span>
  );
}
