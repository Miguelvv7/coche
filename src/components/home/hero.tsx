import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import { getPublicVehicles } from "@/lib/data";
import { formatPrice } from "@/lib/vehicles/format";
import { isInStock } from "@/lib/vehicles/types";
import { ArrowRight, Phone } from "@/components/ui/icons";
import { telUrl } from "@/lib/whatsapp";
import { HeroLights } from "./hero-lights";

const facts = [
  { title: "Más de 20 años", text: "vendiendo coches" },
  { title: "Garantía", text: "mecánica incluida" },
  { title: "Revisados", text: "antes de entregarlos" },
];

/** Hero a pantalla completa: el coche a oscuras, los faros se encienden y aparece el titular. */
export async function Hero() {
  const { heroPoster: photo, heroRatio, heroLights } = site.media;
  const stock = (await getPublicVehicles()).filter(isInStock);
  // Si un coche publicado usa la foto del hero como portada, se enlaza su ficha.
  const heroCar = photo
    ? stock.find((v) => v.images[0]?.url === photo && v.status === "disponible")
    : undefined;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-ink"
    >
      <div className="pointer-events-none relative flex overflow-clip min-h-[calc(100svh-3.5rem)] flex-col justify-end lg:min-h-[min(100svh,1000px)] lg:justify-center">
        {photo && (
          <div
            className="absolute left-1/2 top-[calc(37svh-110vw)] -z-10 w-[138vw] -translate-x-1/2 lg:left-auto lg:right-[-6vw] lg:top-1/2 lg:w-[max(66vw,64svh)] lg:translate-x-0 lg:-translate-y-[53%] lg:[mask-image:linear-gradient(to_right,transparent,black_45%)]"
            style={{ aspectRatio: heroRatio }}
          >
            <Image
              src={photo}
              alt={
                heroCar
                  ? `${heroCar.make} ${heroCar.model}`
                  : "Coche en exposición"
              }
              fill
              priority
              sizes="(min-width: 1024px) 66vw, 138vw"
              quality={75}
              className="object-cover"
            />
            {heroLights && <HeroLights lights={heroLights} />}
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--color-ink)_22%,rgba(8,8,8,.55)_42%,transparent_58%,transparent_80%,rgba(8,8,8,.55))] lg:bg-[linear-gradient(to_top,var(--color-ink),transparent_35%)]"
        />

        <div className="container-x pointer-events-none pb-7 pt-24 lg:pb-24 lg:pt-40 [&_a]:pointer-events-auto">
          <p className="text-[0.95rem] font-medium text-paper/90 [text-shadow:0_1px_8px_rgba(0,0,0,.9)] max-[359px]:hidden">
            Coches de ocasión en Peñaflor, Sevilla
          </p>
          <h1
            id="hero-title"
            className="display mt-3 text-[clamp(4.4rem,21.5vw,7rem)] !leading-[0.82] text-white lg:text-[clamp(7rem,11vw,11.5rem)]"
          >
            <span className="reveal-line block">
              <span style={{ animationDelay: ".55s" }}>Encuentra</span>
            </span>
            <span className="reveal-line block">
              <span style={{ animationDelay: ".65s" }}>
                tu <span className="text-red-hi">coche</span>
              </span>
            </span>
          </h1>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex lg:mt-10">
            <Link
              href="/vehiculos"
              className="group inline-flex min-h-14 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-red px-3 sm:px-5 font-semibold text-white transition-colors hover:bg-red-hi lg:px-8"
            >
              {stock.length > 1 ? "Ver los coches" : "Ver coches"}
              <ArrowRight className="size-5 shrink-0 max-[384px]:hidden transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href={telUrl}
              className="inline-flex min-h-14 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white/12 px-3 sm:px-5 font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20 lg:px-8"
            >
              <Phone className="size-5" /> Llamar
            </a>
          </div>
          {heroCar && (
            <p className="mt-5 hidden text-sm text-paper/70 lg:block">
              En la foto:{" "}
              <Link
                href={`/vehiculos/${heroCar.slug}`}
                className="font-semibold text-white underline underline-offset-4"
              >
                {heroCar.make} {heroCar.model}, {formatPrice(heroCar.price)}
              </Link>
              {heroCar.demo && " (coche de ejemplo)"}
            </p>
          )}
        </div>
      </div>

      <ul className="container-x grid grid-cols-3 border-t border-white/10 py-5 lg:py-7">
        {facts.map((f) => (
          <li
            key={f.title}
            className="border-l border-white/10 px-3 first:border-l-0 first:pl-0 lg:px-8"
          >
            <span className="display block text-[1.35rem] text-white lg:text-3xl">
              {f.title}
            </span>
            <span className="mt-1 block text-sm leading-snug text-paper/75">
              {f.text}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
