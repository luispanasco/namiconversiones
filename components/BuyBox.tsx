"use client";

import { useEffect, useRef, useState } from "react";
import type { Variant } from "@/lib/data";
import { MAIN_WHATSAPP, variantMessage, whatsappUrl } from "@/lib/contacts";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { WhatsAppPicker } from "./WhatsAppPicker";

type Props = { title: string; variants: Variant[]; message: string };

/**
 * Recuadro de consulta: elegir la versión (48 V / 72 V / 96 V…) y un botón
 * "Consultar" que abre WhatsApp con el producto y el código ya escritos. No hay
 * tienda online: precio, stock y envío se arreglan con el vendedor. En el
 * celular, cuando el recuadro sale de la pantalla, aparece una barra fija abajo
 * con la misma consulta.
 */
export function BuyBox({ title, variants, message }: Props) {
  const [sel, setSel] = useState(0);
  const [boxVisible, setBoxVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const v = variants[sel];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBoxVisible(e.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!v) {
    return (
      <div className="rounded-2xl bg-white p-5 text-slate shadow-xl shadow-black/30">
        <p className="text-sm">Consultanos por este producto y te pasamos precio y disponibilidad.</p>
        <WhatsAppPicker
          message={message}
          className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-base font-semibold text-night hover:brightness-95"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Consultar
        </WhatsAppPicker>
      </div>
    );
  }

  const consultUrl = whatsappUrl(MAIN_WHATSAPP, variantMessage(title, v.label, v.code));

  return (
    <>
      <div ref={ref} className="rounded-2xl bg-white p-5 text-slate shadow-xl shadow-black/30">
        {variants.length > 1 && (
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-wide text-slate/70">Elegí la versión</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {variants.map((x, n) => (
                <button
                  key={x.code}
                  type="button"
                  onClick={() => setSel(n)}
                  aria-pressed={n === sel}
                  className={`heading rounded-lg border-2 px-4 py-2 text-base transition ${
                    n === sel ? "border-blue bg-blue/10 text-night" : "border-black/10 text-slate hover:border-blue/50"
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <p className={`text-sm ${variants.length > 1 ? "mt-4" : ""}`}>
          Código <span className="select-all font-mono font-semibold text-night">{v.code}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={consultUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-base font-semibold text-night transition hover:brightness-95"
            aria-label={`Consultar por ${title} ${v.label} por WhatsApp (abre en una pestaña nueva)`}
          >
            <WhatsAppIcon className="h-5 w-5" />
            Consultar
          </a>
          <WhatsAppPicker
            message={variantMessage(title, v.label, v.code)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-black/10 px-4 py-3 text-sm font-semibold text-night transition hover:border-blue"
          >
            Elegir vendedor
          </WhatsAppPicker>
        </div>
        <p className="mt-3 text-xs text-slate/70">Te respondemos con precio, disponibilidad y envío.</p>
      </div>

      {/* Barra fija en el celular cuando el recuadro no se ve */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform lg:hidden ${
          boxVisible ? "translate-y-full" : "translate-y-0"
        }`}
        aria-hidden={boxVisible}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-night">{title}</p>
            <p className="truncate text-xs text-slate/70">
              {v.label !== "Único" ? `${v.label} · ` : ""}
              {v.code}
            </p>
          </div>
          <a
            href={consultUrl}
            target="_blank"
            rel="noopener"
            tabIndex={boxVisible ? -1 : 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-night"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Consultar
          </a>
        </div>
      </div>
    </>
  );
}
