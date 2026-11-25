import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** Permite «Añadir a pantalla de inicio» en el móvil con nombre, color e icono correctos. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "JCL",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#080808",
    lang: "es",
    icons: [
      {
        src: site.logoMark.src,
        sizes: `${site.logoMark.width}x${site.logoMark.height}`,
        type: "image/png",
      },
    ],
  };
}
