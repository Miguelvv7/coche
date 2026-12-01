import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import { getPublicVehicles } from "@/lib/data";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import { isInStock, type Category } from "@/lib/vehicles/types";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { ArrowRight, WhatsApp } from "@/components/ui/icons";

const services = [
  { title: "Más de 20 años", text: "de experiencia en compraventa" },
  { title: "Garantía mecánica", text: "y revisión antes de la entrega" },
  { title: "Búsqueda a la carta", text: "Te buscamos el coche que quieres" },
];

const categories: { key: Category | "carta"; label: string; href: string }[] = [
  {
    key: "seminuevo",
    label: "Seminuevos",
    href: "/vehiculos?categoria=seminuevo",
  },
  { key: "ocasion", label: "Ocasión", href: "/vehiculos?categoria=ocasion" },
  { key: "km0", label: "Km 0", href: "/vehiculos?categoria=km0" },
  { key: "carta", label: "A la carta", href: "/a-la-carta" },
];

/** Doble barra inclinada roja (eco del logotipo y de las líneas de la fachada). */
function Slashes({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex gap-[3px] ${className}`}>
      <span className="h-[0.9em] w-[0.28em] -skew-x-[20deg] bg-red" />
      <span className="h-[0.9em] w-[0.28em] -skew-x-[20deg] bg-red" />
    </span>
  );
}

/** Hero: titular a dos colores, dos llamadas a la acción y gran foto con corte diagonal rojo. */
export async function Hero() {
  const photo = site.media.heroPoster;
  const vehicles = await getPublicVehicles();
  const stock = vehicles.filter(isInStock);
  // Si un coche publicado usa la foto del hero como portada, se muestra su resumen sobre la imagen.
  const heroCar = photo
    ? stock.find((v) => v.images[0]?.url === photo && v.status === "disponible")
    : undefined;
  const count = (k: Category) => stock.filter((v) => v.category === k).length;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-ink"
    >
      {/* Fondo: líneas verticales tipo fachada + halo rojo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[.35] [background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.035)_0_1px,transparent_1px_88px)] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -left-40 top-1/3 -z-10 hidden size-[520px] rounded-full bg-red/20 blur-[140px] lg:block"
      />

      <div className="lg:grid lg:min-h-[min(100svh,980px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Foto (arriba en móvil, a la derecha en escritorio) */}
        <div className="relative h-[74svh] min-h-[440px] lg:order-2 lg:h-auto">
          {/* Lama roja diagonal */}
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-gradient-to-b from-red-hi to-red lg:block [clip-path:polygon(16%_0,30%_0,14%_100%,0_100%)] [mask-image:linear-gradient(to_bottom,transparent_60px,black_220px)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-red/40 lg:block [clip-path:polygon(32%_0,34%_0,18%_100%,16%_100%)] [mask-image:linear-gradient(to_bottom,transparent_60px,black_220px)]"
          />
          <div className="absolute inset-0 overflow-hidden lg:[clip-path:polygon(36%_0,100%_0,100%_100%,20%_100%)]">
            {photo ? (
              <div className="absolute inset-0 origin-[50%_68%] scale-[1.32] sm:scale-110 lg:scale-100">
                <Image
                  src={photo}
                  alt={
                    heroCar
                      ? `${heroCar.make} ${heroCar.model}`
                      : "Coche en exposición"
                  }
                  fill
                  priority
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  quality={75}
                  className="object-cover object-[50%_58%] lg:object-[50%_66%] [animation:hero-zoom_1.6s_var(--ease-out-expo)_both]"
                />
              </div>
            ) : (
              <div className="size-full bg-graphite" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/45 lg:bg-gradient-to-r lg:from-ink/70 lg:via-transparent lg:to-ink/20" />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink via-ink/70 to-transparent lg:h-1/3 lg:via-transparent" />
          </div>

          {heroCar && (
            <Link
              href={`/vehiculos/${heroCar.slug}`}
              className="group absolute bottom-8 right-4 hidden w-72 rounded-xl border border-white/10 bg-ink/70 p-5 text-paper shadow-2xl backdrop-blur-md transition-transform hover:-translate-y-1 sm:block lg:bottom-16 lg:right-28"
            >
              <span className="flex items-center gap-2 text-[0.8125rem] font-semibold text-red-hi">
                <span className="size-1.5 rounded-full bg-red-hi" /> Destacado
                {heroCar.demo && (
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[0.7rem] font-medium text-white">
                    Ejemplo
                  </span>
                )}
              </span>
              <span className="mt-2 block text-lg font-bold leading-snug text-white">
                {heroCar.make} {heroCar.model}
              </span>
              <span className="mt-0.5 block text-sm text-paper/55">
                {heroCar.year} · {formatKm(heroCar.km)}
              </span>
              <span className="mt-3 flex items-center justify-between gap-4">
                <span className="text-2xl font-bold text-red-hi">
                  {formatPrice(heroCar.price)}
                </span>
                <span className="inline-flex size-9 items-center justify-center rounded-md bg-white/10 transition-colors group-hover:bg-red">
                  <ArrowRight />
                </span>
              </span>
            </Link>
          )}
        </div>

        {/* Mensaje */}
        <div className="relative -mt-36 flex flex-col justify-center lg:order-1 lg:mt-0">
          <div className="px-4 pb-14 sm:px-6 lg:py-36 lg:pl-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] lg:pr-4">
            <p className="flex items-center gap-3 text-sm font-semibold text-paper/80 reveal-line">
              <span>
                <Slashes className="mr-2 align-[-0.1em]" />
                Concesionario en Peñaflor, Sevilla
              </span>
            </p>
            <h1
              id="hero-title"
              className="display mt-5 text-[clamp(2.9rem,6.4vw,5.6rem)] !leading-[0.98] !tracking-[-0.045em] text-white"
            >
              <span className="reveal-line block">
                <span>Encuentra tu</span>
              </span>
              <span className="reveal-line block text-red-hi">
                <span style={{ animationDelay: ".12s" }}>próximo coche</span>
              </span>
            </h1>
            <p className="mt-7 max-w-md text-lg leading-relaxed text-paper/70">
              Seminuevos, ocasión, Km 0 e importación con garantía. Y si no
              tenemos el coche que buscas, te lo encontramos.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/vehiculos"
                className="group inline-flex min-h-13 items-center gap-3 rounded-md bg-red px-6 py-3.5 font-semibold text-white shadow-[0_12px_32px_-10px_rgba(201,31,44,.8)] transition-colors hover:bg-red-hi"
              >
                Ver vehículos
                {stock.length > 0 && (
                  <span className="rounded bg-black/20 px-1.5 text-sm">
                    {stock.length}
                  </span>
                )}
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={whatsappUrl(whatsappMessages.general)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-13 items-center gap-2.5 rounded-md border border-white/25 px-6 py-3.5 font-semibold text-white transition-colors hover:border-white hover:bg-white/5"
              >
                <WhatsApp className="size-5" /> Pedir información
              </a>
            </div>

            <ul className="mt-12 grid max-w-xl gap-5 border-t border-white/10 pt-8 sm:grid-cols-3">
              {services.map((s) => (
                <li key={s.title}>
                  <span className="block text-[0.95rem] font-semibold leading-snug text-white">
                    <span className="mr-2 inline-block h-3 w-[3px] -skew-x-[20deg] bg-red align-[-0.05em]" />
                    {s.title}
                  </span>
                  <span className="mt-1 block text-sm text-paper/50">
                    {s.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Accesos rápidos por categoría */}
      <nav aria-label="Categorías" className="relative pb-10 lg:-mt-10">
        <ul className="container-x grid grid-cols-2 gap-3 lg:grid-cols-4">
          {categories.map((c) => {
            const n = c.key === "carta" ? null : count(c.key);
            return (
              <li key={c.key}>
                <Link
                  href={c.href}
                  className="group flex min-h-20 items-center justify-between gap-3 rounded-xl border border-white/10 bg-graphite/80 px-5 py-4 backdrop-blur transition-[border-color,background-color] hover:border-red/60 hover:bg-anthracite"
                >
                  <span>
                    <span className="block font-semibold text-white">
                      {c.label}
                    </span>
                    <span className="block text-sm text-paper/50">
                      {n === null
                        ? "Te lo buscamos"
                        : n > 0
                          ? `${n} ${n === 1 ? "coche" : "coches"}`
                          : "Consultar"}
                    </span>
                  </span>
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-white/5 text-paper/60 transition-colors group-hover:bg-red group-hover:text-white">
                    <ArrowRight />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}
