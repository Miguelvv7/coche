import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** Permite «Añadir a pantalla de inicio» en el móvil con nombre, color, icono y accesos directos. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: site.name,
    short_name: "JCL",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#080808",
    lang: "es",
    categories: ["shopping", "auto"],
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/brand/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Ver coches", url: "/vehiculos" },
      { name: "Fotos de los coches", url: "/descubrir" },
      { name: "Guardados", url: "/guardados" },
    ],
  };
}
