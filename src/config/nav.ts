/** Nombres cortos y de la calle: los tiene que entender cualquiera a la primera. */
export const mainNav = [
  { href: "/", label: "Inicio" },
  { href: "/vehiculos", label: "Coches" },
  { href: "/descubrir", label: "Fotos" },
  { href: "/asistente", label: "Te ayudamos a elegir" },
  { href: "/a-la-carta", label: "Te lo buscamos" },
  { href: "/sobre-nosotros", label: "Quiénes somos" },
  { href: "/contacto", label: "Contacto" },
] as const;

/** Menú del móvil: además, lo que el visitante ha ido guardando. */
export const mobileNav = [
  ...mainNav.slice(0, 3),
  { href: "/guardados", label: "Mis guardados" },
  ...mainNav.slice(3),
] as const;
