import Image from "next/image";
import { site } from "@/config/site";

/**
 * Logo oficial de JCL Automoción (sin redibujar).
 *  - "wide": logo horizontal (cabecera, pie, preloader).
 *  - "mark": versión circular del avatar (espacios cuadrados pequeños).
 * `size` es la altura en píxeles.
 */
export function Logo({
  size = 44,
  priority = false,
  className = "",
  variant = "wide",
}: {
  size?: number;
  priority?: boolean;
  className?: string;
  variant?: "wide" | "mark";
}) {
  const img = variant === "wide" ? site.logo : site.logoMark;
  const width = Math.round((size * img.width) / img.height);
  return (
    <Image
      src={img.src}
      alt="JCL Automoción"
      width={width}
      height={size}
      priority={priority}
      className={`${variant === "mark" ? "rounded-full" : ""} ${className}`}
      style={{ width, height: size }}
    />
  );
}
