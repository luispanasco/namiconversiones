"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MAIN_WHATSAPP, variantMessage, whatsappUrl } from "@/lib/contacts";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { WhatsAppIcon } from "./WhatsAppIcon";

export type FinderVariant = { code: string; label: string; voltage: string | null };
export type FinderFamily = {
  slug: string;
  categorySlug: string;
  title: string;
  series: string | null;
  image: string | null;
  compatibility: string[];
  variants: FinderVariant[];
};
export type FinderCategory = { slug: string; title: string };
export type FinderAnswers = { que?: string; voltaje?: string };

const ANY_VOLTAGE = "no-se";

// Cómo se nombra cada categoría dentro de la frase ("Busco una batería…").
const SINGULAR: Record<string, string> = {
  kits: "un kit de conversión",
  "estaciones-de-carga": "una estación de carga",
  cargadores: "un cargador de a bordo",
  conversores: "un conversor DC-DC",
  baterias: "una batería",
  motores: "un motor",
  controladores: "un controlador",
  bms: "un BMS",
  conectores: "un conector",
  pantallas: "una pantalla",
  "accesorios-para-kit": "un accesorio para kit",
};
const singular = (c: FinderCategory) => SINGULAR[c.slug] ?? c.title.toLowerCase();

/**
 * Buscador guiado: qué buscás → de qué voltaje (si hay más de uno). Arma la
 * frase con las respuestas y muestra los equipos con su botón de consulta. Las
 * respuestas viajan en la URL para poder compartir el resultado.
 */
export function ProductFinder({
  categories,
  families,
  initial,
}: {
  categories: FinderCategory[];
  families: FinderFamily[];
  initial: FinderAnswers;
}) {
  const [a, setA] = useState<FinderAnswers>(initial);

  useEffect(() => {
    const qs = new URLSearchParams(Object.entries(a).filter(([, v]) => v) as [string, string][]).toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [a]);

  // Solo se ofrecen las categorías que tienen algo publicado.
  const withFamilies = categories.filter((c) => families.some((f) => f.categorySlug === c.slug));
  const category = withFamilies.find((c) => c.slug === a.que);
  const inCategory = useMemo(() => families.filter((f) => f.categorySlug === a.que), [families, a.que]);

  const voltages = useMemo(() => {
    const set = new Set(inCategory.flatMap((f) => f.variants.map((v) => v.voltage)).filter(Boolean) as string[]);
    return [...set].sort((x, y) => parseFloat(x) - parseFloat(y) || x.localeCompare(y));
  }, [inCategory]);
  const askVoltage = voltages.length > 1;

  const step = !category ? 1 : askVoltage && !a.voltaje ? 2 : 3;

  const voltageLabel = a.voltaje && a.voltaje !== ANY_VOLTAGE ? a.voltaje : null;
  const results = inCategory
    .map((f) => {
      const variants = voltageLabel ? f.variants.filter((x) => !x.voltage || x.voltage === voltageLabel) : f.variants;
      return variants.length ? { ...f, variants } : null;
    })
    .filter((f): f is FinderFamily => !!f);

  return (
    <div>
      {/* La frase */}
      <p className="heading text-2xl leading-snug text-night sm:text-3xl" aria-live="polite">
        Busco{" "}
        <Slot active={step === 1} onClick={() => setA({})} filled={category ? singular(category) : null} placeholder="…" />
        {category && askVoltage && (
          <>
            {" "}de{" "}
            <Slot
              active={step === 2}
              onClick={() => setA({ que: a.que })}
              filled={a.voltaje ? (voltageLabel ?? "cualquier voltaje") : null}
              placeholder="…"
            />
          </>
        )}
      </p>

      {/* Pasos */}
      <div className="mt-8">
        {step === 1 && (
          <Question title="¿Qué buscás?">
            {withFamilies.map((c) => (
              <Option key={c.slug} onClick={() => setA({ que: c.slug })} title={c.title} />
            ))}
            {withFamilies.length === 0 && <p>Estamos cargando el catálogo. Volvé pronto.</p>}
          </Question>
        )}

        {step === 2 && (
          <Question title="¿De qué voltaje?">
            {voltages.map((v) => (
              <Option key={v} onClick={() => setA({ ...a, voltaje: v })} title={v} />
            ))}
            <Option onClick={() => setA({ ...a, voltaje: ANY_VOLTAGE })} title="No sé" hint="Te mostramos todos" />
          </Question>
        )}

        {step === 3 && (
          <div className="space-y-10">
            {results.length === 0 ? (
              <p className="rounded-xl border border-dashed border-black/15 p-6">
                No encontramos un equipo para esa combinación.{" "}
                <button type="button" className="font-semibold text-deep underline" onClick={() => setA({ que: a.que })}>
                  Probá con otro voltaje
                </button>
                .
              </p>
            ) : (
              <Results title={category!.title} families={results} voltage={voltageLabel} />
            )}
            <button
              type="button"
              onClick={() => setA({})}
              className="text-sm font-semibold text-deep underline-offset-2 hover:underline"
            >
              Empezar de nuevo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Slot({
  active,
  filled,
  placeholder,
  onClick,
}: {
  active: boolean;
  filled: string | null;
  placeholder: string;
  onClick: () => void;
}) {
  if (!filled) {
    return (
      <span className={`inline-block min-w-16 border-b-4 ${active ? "border-blue" : "border-black/15"} text-black/30`}>
        {placeholder}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="heading border-b-4 border-blue text-blue hover:border-deep hover:text-deep"
      aria-label={`Cambiar: ${filled}`}
    >
      {filled}
    </button>
  );
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="heading text-lg text-night">{title}</legend>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </fieldset>
  );
}

function Option({ title, hint, onClick }: { title: string; hint?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-start gap-1 rounded-xl border-2 border-black/10 bg-white p-4 text-left transition hover:border-blue hover:bg-mist"
    >
      <span className="heading text-lg text-night">{title}</span>
      {hint && <span className="text-sm text-slate/80">{hint}</span>}
    </button>
  );
}

function Results({ title, families, voltage }: { title: string; families: FinderFamily[]; voltage: string | null }) {
  return (
    <section aria-label={title}>
      <h2 className="heading text-xl text-night">
        {title}
        {voltage ? ` de ${voltage}` : ""} <span className="text-base font-normal text-slate/70">({families.length})</span>
      </h2>
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">
        {families.map((f) => (
          <li key={f.slug} className="flex gap-4 rounded-xl border border-black/10 bg-white p-4">
            <Link href={`/producto/${f.slug}`} className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-lg bg-mist sm:w-32">
              {f.image ? (
                <Image src={f.image} alt={f.title} fill sizes="128px" className="object-contain p-2" />
              ) : (
                <ImagePlaceholder />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {f.series && <p className="text-xs font-semibold uppercase tracking-wide text-deep">{f.series}</p>}
              <Link href={`/producto/${f.slug}`} className="heading text-base text-night hover:text-deep">
                {f.title}
              </Link>
              <ul className="space-y-1.5">
                {f.variants.map((v) => (
                  <li key={v.code} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-mist px-3 py-1.5 text-sm">
                    <span className="min-w-0">
                      <code className="break-all font-semibold">{v.code}</code>
                      {!voltage && v.label !== "Único" && <span className="text-slate/80"> · {v.label}</span>}
                    </span>
                    <a
                      href={whatsappUrl(MAIN_WHATSAPP, variantMessage(f.title, v.label, v.code))}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-3 py-1 text-xs font-semibold text-night hover:brightness-95"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      Consultar
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
