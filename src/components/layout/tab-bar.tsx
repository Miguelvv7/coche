"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { useFavorites } from "@/components/vehicles/saved";
import { Car, Heart, Home, Swipe, WhatsApp } from "@/components/ui/icons";

/** La ficha de un coche tiene su propia barra con el precio y el contacto. */
const isVehiclePage = (p: string) => /^\/vehiculos\/[^/]+$/.test(p);

const itemCls =
  "flex min-h-14 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium text-paper/60 transition-colors active:text-white aria-[current=page]:text-white";

function Item({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={itemCls}
    >
      {children}
      {label}
    </Link>
  );
}

/** Móvil: barra inferior tipo app. Escritorio: botón flotante de WhatsApp. */
export function TabBar() {
  const pathname = usePathname();
  const { favs } = useFavorites();
  if (isVehiclePage(pathname)) return null;
  const wa = whatsappUrl(whatsappMessages.general);

  return (
    <>
      <div aria-hidden="true" className="h-20 lg:hidden" />
      <nav
        aria-label="Accesos rápidos"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 px-1">
          <Item href="/" label="Inicio" active={pathname === "/"}>
            <Home className="size-[22px]" />
          </Item>
          <Item
            href="/vehiculos"
            label="Coches"
            active={pathname.startsWith("/vehiculos")}
          >
            <Car className="size-[22px]" />
          </Item>
          <Item
            href="/descubrir"
            label="Descubrir"
            active={pathname === "/descubrir"}
          >
            <span className="-mt-5 inline-flex size-12 items-center justify-center rounded-full bg-red text-white shadow-[0_8px_24px_-4px_rgba(201,31,44,.9)] ring-4 ring-ink">
              <Swipe className="size-6" />
            </span>
          </Item>
          <Item
            href="/guardados"
            label="Guardados"
            active={pathname === "/guardados"}
          >
            <span className="relative">
              <Heart className="size-[22px]" filled={favs.length > 0} />
              {favs.length > 0 && (
                <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-red px-1 text-center text-[0.625rem] font-bold leading-4 text-white">
                  {favs.length}
                </span>
              )}
            </span>
          </Item>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={itemCls}
          >
            <WhatsApp className="size-[22px]" />
            WhatsApp
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        </div>
      </nav>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp (se abre en una pestaña nueva)"
        className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-red text-white shadow-[0_8px_24px_rgba(0,0,0,.45)] transition-transform hover:scale-105 hover:bg-red-hi lg:inline-flex"
      >
        <WhatsApp className="size-7" />
      </a>
    </>
  );
}
