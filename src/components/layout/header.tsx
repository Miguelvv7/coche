"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav, mobileNav } from "@/config/nav";
import { fullAddressLine, site } from "@/config/site";
import { whatsappMessages, whatsappUrl, telUrl } from "@/lib/whatsapp";
import {
  Close,
  Heart,
  Instagram,
  Menu,
  Phone,
  Pin,
  Search,
  WhatsApp,
} from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { useFavorites } from "@/components/vehicles/saved";

/** Lee la ruta actual (hook dinámico) y la pasa al header. Se envuelve en <Suspense> en el layout. */
export function HeaderWithPath() {
  return <Header pathname={usePathname()} />;
}

export function Header({ pathname }: { pathname: string | null }) {
  const { favs } = useFavorites();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bloqueo de scroll, Escape y trampa de foco mientras el menú está abierto
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        ) ?? [],
      );
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") {
        const els = focusables();
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [open]);

  // Escape cierra el buscador y devuelve el foco a la lupa
  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        searchBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  const isActive = (href: string) =>
    pathname == null
      ? false
      : href === "/"
        ? pathname === "/"
        : pathname.startsWith(href);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open || searchOpen
            ? "border-b border-white/10 bg-ink/95 backdrop-blur-md lg:bg-ink/85"
            : "border-b border-transparent"
        }`}
      >
        <div
          className={`hidden overflow-hidden border-b border-white/10 transition-[max-height,opacity] duration-300 lg:block ${scrolled ? "max-h-0 opacity-0" : "max-h-10 opacity-100"}`}
        >
          <div className="container-x flex h-9 items-center justify-between text-[0.8125rem] text-paper/70">
            <p className="flex items-center gap-2">
              <Pin className="size-3.5 text-red" /> {fullAddressLine()}
            </p>
            <div className="flex items-center gap-6">
              <a
                href={telUrl}
                className="flex items-center gap-2 hover:text-white"
              >
                <Phone className="size-3.5 text-red" /> {site.phone.display}
              </a>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white"
              >
                <Instagram className="size-3.5 text-red" /> @jcl_automocion
              </a>
            </div>
          </div>
        </div>
        <div className="container-x flex h-16 items-center justify-between lg:h-20">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-3"
            aria-label="JCL Automoción — Inicio"
          >
            <Logo size={46} priority />
          </Link>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {mainNav.slice(1).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="relative whitespace-nowrap px-2 py-2 text-[0.9rem] font-medium text-paper/85 xl:px-3 transition-colors hover:text-white aria-[current=page]:text-red-hi"
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2 -bottom-1 xl:inset-x-3 h-[2px] origin-left bg-red-hi transition-transform duration-500 ${
                        isActive(item.href) ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              ref={searchBtnRef}
              type="button"
              aria-label={searchOpen ? "Cerrar buscador" : "Buscar vehículos"}
              aria-expanded={searchOpen}
              aria-controls="header-search"
              onClick={() => {
                setOpen(false);
                setSearchOpen((s) => !s);
              }}
              className="hidden size-11 items-center justify-center rounded-md text-red-hi xl:inline-flex transition-colors hover:bg-white/5 hover:text-white"
            >
              {searchOpen ? <Close /> : <Search />}
            </button>
            <Link
              href="/guardados"
              aria-label={`Coches guardados${favs.length ? ` (${favs.length})` : ""}`}
              className="relative inline-flex size-11 items-center justify-center rounded-md hover:bg-white/5"
            >
              <Heart className="size-6" filled={favs.length > 0} />
              {favs.length > 0 && (
                <span className="absolute right-0 top-0.5 min-w-5 rounded-full bg-red px-1 text-center text-[0.75rem] font-bold leading-5 text-white">
                  {favs.length}
                </span>
              )}
            </Link>
            <a
              href={whatsappUrl(whatsappMessages.general)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center gap-2 rounded-md bg-red px-4 font-semibold text-sm text-white transition-colors hover:bg-red-hi md:inline-flex"
            >
              <WhatsApp className="size-4" /> WhatsApp
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 font-semibold ring-1 ring-white/25 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              onClick={() => {
                setSearchOpen(false);
                setOpen((o) => !o);
              }}
            >
              {open ? (
                <Close className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
              <span aria-hidden="true">{open ? "Cerrar" : "Menú"}</span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div
            id="header-search"
            className="border-t border-white/10 bg-ink"
            style={{ animation: "fade-in .25s ease both" }}
          >
            <Form
              action="/vehiculos"
              role="search"
              onSubmit={() => setSearchOpen(false)}
              className="container-x flex gap-2 py-3"
            >
              <label htmlFor="header-q" className="sr-only">
                Buscar coche
              </label>
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-paper/50" />
                <input
                  id="header-q"
                  name="q"
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  maxLength={80}
                  required
                  autoFocus
                  placeholder="Marca, modelo, año, combustible…"
                  className="h-12 w-full rounded-md border border-white/15 bg-graphite pl-12 pr-3 text-base text-paper placeholder:text-paper/45 focus:border-red-hi focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-md bg-red px-5 text-sm font-semibold text-white transition-colors hover:bg-red-hi"
              >
                Buscar
              </button>
            </Form>
          </div>
        )}
      </header>

      {/* Menú móvil fullscreen */}
      <div
        id="mobile-menu"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        hidden={!open}
        className="fixed inset-0 z-[35] overflow-y-auto overscroll-contain bg-ink pt-16 lg:hidden"
        style={{ animation: open ? "fade-in .35s ease both" : undefined }}
      >
        <nav
          aria-label="Principal móvil"
          className="container-x flex min-h-full flex-col justify-between gap-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4"
        >
          <ul className="space-y-1">
            {mobileNav.map((item, i) => (
              <li key={item.href} className="overflow-hidden">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline display border-b border-white/10 py-2.5 text-[2.1rem] text-paper aria-[current=page]:text-red-hi"
                  style={{
                    animation: open
                      ? `rise .7s var(--ease-out-expo) ${0.04 * i}s both`
                      : undefined,
                  }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="space-y-3">
            <a
              href={whatsappUrl(whatsappMessages.general)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 items-center justify-center gap-3 rounded-lg bg-red font-semibold text-white"
            >
              <WhatsApp className="size-5" /> Escríbenos por WhatsApp
            </a>
            <a
              href={telUrl}
              className="flex min-h-14 items-center justify-center gap-3 rounded-lg border border-white/25 font-semibold"
            >
              <Phone className="size-5" /> Llamar al {site.phone.display}
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
