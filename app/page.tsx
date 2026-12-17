import Link from "next/link";
import { FamilyCard } from "@/components/FamilyCard";
import { HeroCarousel, type HeroSlide } from "@/components/HeroCarousel";
import { toCard } from "@/lib/cards";
import { getCategoriesWithFamilies, getFamilies, getVariants, type Category, type Family } from "@/lib/data";

export const revalidate = 60;

const STEPS = [
  { n: "1", title: "Elegí tu kit", text: "48, 72, 96 o 144 V según el vehículo, la potencia y la autonomía que buscás." },
  { n: "2", title: "Tocá «Consultar»", text: "Se abre WhatsApp con el kit y el código ya escritos." },
  { n: "3", title: "Te asesoramos", text: "Un vendedor de Nami te pasa precio y disponibilidad, y te ayuda a sumar baterías u opcionales." },
];

/** Categoría de los kits: la protagonista de la portada. */
const KITS = "kits";

/** Fotos de componentes para el carrusel de abajo (una por categoría, intercaladas). */
function componentSlides(categories: Category[], families: Family[]): HeroSlide[] {
  const queues = categories
    .filter((c) => c.slug !== KITS)
    .map((c) =>
      families
        .filter((f) => f.categorySlug === c.slug && f.images.length)
        .slice(0, 2)
        .map((f) => ({
          slug: f.slug,
          categoryTitle: c.title,
          title: f.title,
          series: f.series,
          shortDescription: f.shortDescription,
          highlights: f.highlights.slice(0, 3),
          image: f.images[0] ?? null,
        })),
    );
  const out: HeroSlide[] = [];
  for (let round = 0; queues.some((q) => q.length > round); round++) {
    for (const q of queues) if (q[round]) out.push(q[round]);
  }
  return out;
}

function KitCard({ kit, index }: { kit: Family; index: number }) {
  const voltage = kit.highlights.find((h) => h.label === "Voltaje")?.value ?? kit.title.replace(/^Kit de conversión\s*/i, "");
  const rest = kit.highlights.filter((h) => h.label !== "Voltaje").slice(0, 3);
  const pieces = kit.components.reduce((n, c) => n + c.quantity, 0);
  return (
    <Link
      href={`/producto/${kit.slug}`}
      className={`group flex h-full flex-col rounded-2xl p-5 transition sm:p-6 ${
        index % 2 ? "bg-white/[0.06] hover:bg-white/[0.1]" : "bg-white/[0.09] hover:bg-white/[0.13]"
      } ring-1 ring-white/10 hover:ring-mint/60`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="heading text-5xl leading-none text-white sm:text-6xl">{voltage.replace(/\s*V$/, "")}<span className="text-2xl text-mint sm:text-3xl"> V</span></p>
        {kit.series && <span className="heading shrink-0 rounded-full bg-mint px-3 py-1 text-xs text-night">{kit.series}</span>}
      </div>
      <dl className="mt-5 space-y-2 text-sm">
        {rest.map((h) => (
          <div key={h.label} className="flex justify-between gap-3 border-b border-white/10 pb-2">
            <dt className="text-white/60">{h.label}</dt>
            <dd className="text-right font-semibold text-white">{h.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-white/70">{pieces} piezas listas para instalar, todas compatibles entre sí.</p>
      <span className="heading mt-auto pt-5 text-sm text-mint group-hover:underline">Ver qué incluye →</span>
    </Link>
  );
}

export default async function Home() {
  const [categories, families, variants] = await Promise.all([getCategoriesWithFamilies(), getFamilies(), getVariants()]);

  const kits = families.filter((f) => f.categorySlug === KITS && f.components.length).sort((a, b) => parseFloat(a.highlights[0]?.value ?? "0") - parseFloat(b.highlights[0]?.value ?? "0"));
  const componentCats = categories.filter((c) => c.slug !== KITS);
  const slides = componentSlides(componentCats, families);
  const featured = families.filter((f) => f.isFeatured && f.categorySlug !== KITS).slice(0, 3);

  return (
    <>
      {/* Hero: los kits */}
      <section className="on-dark relative overflow-hidden bg-night text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(5,150,105,0.5),transparent_60%),radial-gradient(ellipse_at_0%_100%,rgba(190,242,100,0.16),transparent_50%)]"
        />
        <div className="container-rf relative pb-12 pt-8 md:pb-16 md:pt-12">
          <p className="heading text-xs text-mint sm:text-sm">Movilidad eléctrica · Nami Uruguay</p>
          <h1 className="heading mt-3 max-w-3xl text-3xl text-balance sm:text-5xl">Convertí tu vehículo a eléctrico</h1>
          <p className="mt-4 max-w-2xl text-white/80 sm:text-lg">
            Kits completos con motor AC, controlador, baterías LiFePO4, BMS, cargador de a bordo, conversor DC-DC y
            acelerador. Elegí el voltaje y te armamos el resto.
          </p>

          {kits.length > 0 ? (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {kits.map((k, i) => (
                <li key={k.slug}>
                  <KitCard kit={k} index={i} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-white/80">
              <Link href="/contacto" className="font-semibold text-mint hover:underline">
                Consultanos por los kits
              </Link>
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <Link href="/buscador?que=kits" className="font-semibold text-mint hover:underline">
              ¿No sabés qué voltaje? Te ayudamos a elegir →
            </Link>
            <Link href={`/${KITS}`} className="text-white/70 hover:text-white">
              Comparar los kits
            </Link>
          </div>
        </div>
      </section>

      {/* Componentes por separado */}
      {componentCats.length > 0 && (
        <section className="container-rf pb-6 pt-12 sm:pt-16" aria-labelledby="comp-h">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="comp-h" className="heading text-2xl text-night sm:text-3xl">
              Componentes por separado
            </h2>
            <p className="text-sm text-slate/80">Para armar tu propio proyecto o ampliar un kit.</p>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {componentCats.map((c) => {
              const n = families.filter((f) => f.categorySlug === c.slug).length;
              return (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="flex h-full flex-col rounded-xl bg-mist p-4 transition hover:bg-blue hover:text-white">
                    <span className="heading text-base sm:text-lg">{c.title}</span>
                    <span className="mt-1 text-sm opacity-75">
                      {n} {n === 1 ? "producto" : "productos"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {slides.length > 0 && (
        <section className="on-dark mt-10 bg-night py-10 text-white" aria-label="Componentes destacados">
          <div className="container-rf">
            <HeroCarousel slides={slides} />
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="container-rf pb-4 pt-12" aria-labelledby="dest-h">
          <h2 id="dest-h" className="heading text-2xl text-night sm:text-3xl">
            Destacados
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((f, i) => (
              <li key={f.slug}>
                <FamilyCard f={toCard(f, variants)} index={i} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Cómo comprar */}
      <section className="mt-12 bg-mist py-14" aria-labelledby="comprar-h">
        <div className="container-rf">
          <h2 id="comprar-h" className="heading text-2xl text-night sm:text-3xl">
            Cómo comprar
          </h2>
          <ol className="mt-6 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-xl bg-white p-6">
                <span className="heading text-3xl text-blue" aria-hidden="true">
                  {s.n}
                </span>
                <h3 className="heading mt-2 text-lg text-night">{s.title}</h3>
                <p className="mt-1 text-sm">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
