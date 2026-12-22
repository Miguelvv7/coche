import Link from "next/link";
import { mainNav } from "@/config/nav";
import { directionsUrl, fullAddressLine, site } from "@/config/site";
import { telUrl, whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { Instagram, Phone, Pin, WhatsApp } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-ink">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo size={64} />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-metal">
            Concesionario en Peñaflor (Sevilla) con más de 20 años de
            experiencia. Coches seminuevos, de ocasión, Km 0 y de importación. Y si no
            tenemos el tuyo, te lo buscamos.
          </p>
        </div>

        <nav aria-label="Pie de página" className="md:col-span-3">
          <p className="mb-4 text-sm font-semibold text-paper">La web</p>
          <ul className="text-[0.95rem]">
            {mainNav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="inline-flex min-h-11 items-center text-paper/80 hover:text-white"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="mb-4 text-sm font-semibold text-paper">Contacto</p>
          <ul className="text-[0.95rem]">
            <li>
              <a
                href={telUrl}
                className="inline-flex min-h-11 items-center gap-3 hover:text-white"
              >
                <Phone className="size-4 text-red" /> {site.phone.display}
              </a>
            </li>
            <li>
              <a
                href={whatsappUrl(whatsappMessages.general)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-3 hover:text-white"
              >
                <WhatsApp className="size-4 text-red" /> WhatsApp
              </a>
            </li>
            <li>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-start gap-3 py-3 hover:text-white"
              >
                <Pin className="mt-0.5 size-4 shrink-0 text-red" />{" "}
                {fullAddressLine()}
              </a>
            </li>
            {site.email && (
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex min-h-11 items-center gap-3 hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4 text-red"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="1.5" />
                    <path d="m3.5 6 8.5 7 8.5-7" />
                  </svg>
                  {site.email}
                </a>
              </li>
            )}
            <li>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-3 hover:text-white"
              >
                <Instagram className="size-4 text-red" /> @jcl_automocion
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 pb-6 pt-6 lg:pr-24 font-medium text-[0.8125rem] text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© {site.name}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li>
              <Link
                href="/aviso-legal"
                className="inline-flex min-h-11 items-center hover:text-white"
              >
                Aviso legal
              </Link>
            </li>
            <li>
              <Link
                href="/privacidad"
                className="inline-flex min-h-11 items-center hover:text-white"
              >
                Privacidad
              </Link>
            </li>
            <li>
              <Link
                href="/cookies"
                className="inline-flex min-h-11 items-center hover:text-white"
              >
                Cookies
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
