import Image from "next/image";
import Link from "next/link";
import { getFeaturedVehicles, getPublicVehicles } from "@/lib/data";
import { toLite } from "@/lib/vehicles/lite";
import { isInStock } from "@/lib/vehicles/types";
import { ArrowRight, Compare, Heart, Sliders, Swipe } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyStock } from "@/components/vehicles/empty-stock";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { BudgetGauge } from "./budget-gauge";

/** Coches destacados: carrusel deslizable en móvil, cuadrícula en escritorio. */
export async function Showcase() {
  const [featured, all] = await Promise.all([
    getFeaturedVehicles(6),
    getPublicVehicles(),
  ]);
  const total = all.filter(isInStock).length;
  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-title"
      className="scroll-mt-16 py-16 sm:py-24"
    >
      <div className="container-x flex items-end justify-between gap-6">
        <SectionHeading
          eyebrow="A la venta ahora"
          title={<span id="catalogo-title">Recién llegados</span>}
        />
        {total > 0 && (
          <Link
            href="/vehiculos"
            className="hidden min-h-11 shrink-0 items-center gap-2 font-semibold hover:text-red-hi sm:inline-flex"
          >
            Ver todos los coches <ArrowRight />
          </Link>
        )}
      </div>
      {featured.length === 0 ? (
        <div className="container-x mt-8">
          <EmptyStock />
        </div>
      ) : (
        <>
          <ul className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 sm:container-x sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-3">
            {featured.map((v) => (
              <li key={v.id} className="w-[84vw] shrink-0 snap-start sm:w-auto">
                <VehicleCard v={toLite(v)} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 84vw" />
              </li>
            ))}
          </ul>
          <div className="container-x mt-5 sm:hidden">
            <Link
              href="/vehiculos"
              className="flex min-h-14 items-center justify-center gap-2.5 rounded-lg bg-white/[.07] font-semibold ring-1 ring-white/15"
            >
              Ver todos los coches <ArrowRight className="size-5" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

/** Buscador por presupuesto. Necesita al menos dos coches con precio. */
export async function Budget() {
  const prices = (await getPublicVehicles())
    .filter(isInStock)
    .map((v) => v.price)
    .filter((p): p is number => p != null);
  if (prices.length < 2) return null;
  const top = Math.max(...prices);
  const unit = top > 40000 ? 20000 : 8000 /* divisible entre los 4 números de la esfera */;
  return (
    <section
      aria-labelledby="presupuesto"
      className="relative isolate overflow-hidden border-y border-white/10 bg-graphite"
    >
      <div className="container-x grid items-center gap-6 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2
            id="presupuesto"
            className="display text-[clamp(3.3rem,7vw,5.6rem)]"
          >
            ¿Cuánto quieres <span className="text-red-hi">gastar?</span>
          </h2>
          <p className="mt-4 max-w-md text-metal">
            Mueve el botón blanco con el dedo y te decimos qué coches hay por
            ese dinero.
          </p>
        </div>
        <BudgetGauge prices={prices} max={Math.ceil(top / unit) * unit} />
      </div>
    </section>
  );
}

const tools = [
  {
    href: "/asistente",
    title: "Te ayudamos a elegir",
    text: "Contesta cuatro preguntas fáciles y te decimos qué coche te va mejor.",
    Icon: Sliders,
  },
  {
    href: "/comparar",
    title: "Comparar coches",
    text: "Pon dos o tres coches juntos y mira cuál te conviene.",
    Icon: Compare,
  },
  {
    href: "/guardados",
    title: "Mis guardados",
    text: "Los coches que has marcado con el corazón, todos en un sitio.",
    Icon: Heart,
  },
];

/** Entrada a Descubrir y a las herramientas para decidir sin moverse de casa. */
export async function Tools() {
  const cars = (await getPublicVehicles())
    .filter((v) => isInStock(v) && v.images.length > 0)
    .slice(0, 3);
  return (
    <section
      aria-labelledby="herramientas"
      className="cv-auto container-x py-16 sm:py-24"
    >
      <SectionHeading
        eyebrow="Sin moverte de casa"
        title={<span id="herramientas">Elige desde el sofá</span>}
      />
      <div className="mt-8 grid gap-3 lg:grid-cols-[1.2fr_1fr] lg:gap-5">
        <Reveal>
          <Link
            href="/descubrir"
            className="group relative isolate flex h-full min-h-[23rem] flex-col justify-end overflow-hidden rounded-xl bg-red p-6 text-white sm:p-9"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-7 -z-10 flex justify-center gap-3"
            >
              {cars.map((v, i) => (
                <Image
                  key={v.id}
                  src={v.images[0].url}
                  alt=""
                  width={320}
                  height={512}
                  sizes="160px"
                  className={`h-56 w-32 rounded-xl object-cover shadow-2xl transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-2 sm:h-72 sm:w-44 ${
                    cars.length > 1
                      ? ["-rotate-6 translate-y-4", "scale-110", "rotate-6 translate-y-4"][i]
                      : ""
                  }`}
                />
              ))}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-t from-red from-20% via-red/85 via-38% to-transparent to-58%"
            />
            <span className="display flex items-center gap-3 text-[3.2rem]">
              Ver las fotos <Swipe className="size-9" />
            </span>
            <span className="mt-2 max-w-sm leading-snug text-white/90">
              Los coches en grande, uno detrás de otro. Pasa el dedo hacia arriba
              para ver el siguiente.
            </span>
          </Link>
        </Reveal>
        <ul className="grid gap-3 lg:gap-5">
          {tools.map(({ href, title, text, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-full items-center gap-4 rounded-xl bg-graphite p-5 ring-1 ring-white/10 transition-colors hover:bg-anthracite"
              >
                <Icon className="size-7 shrink-0 text-red-hi" />
                <span className="min-w-0 flex-1">
                  <span className="display block text-[1.9rem]">{title}</span>
                  <span className="mt-1 block text-base leading-snug text-metal">
                    {text}
                  </span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-paper/50 transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
