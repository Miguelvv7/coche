import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  children,
  as: Tag = "h2",
  size = "lg",
  tone = "dark",
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  as?: "h1" | "h2";
  /** "md" para titulares en columnas estrechas */
  size?: "lg" | "md";
  /** "light" cuando el fondo es claro */
  tone?: "dark" | "light";
}) {
  return (
    <div className="max-w-4xl">
      <p
        className={`eyebrow flex items-center gap-2.5 ${tone === "light" ? "!text-red" : ""}`}
      >
        <span aria-hidden="true" className="inline-flex gap-[3px]">
          <span className="h-3 w-[4px] -skew-x-[20deg] bg-red" />
          <span className="h-3 w-[4px] -skew-x-[20deg] bg-red" />
        </span>
        {eyebrow}
      </p>
      <Tag
        className={`display mt-3 ${size === "md" ? "text-[clamp(2.9rem,5.5vw,4rem)]" : "text-[clamp(3.3rem,7vw,5.6rem)]"}`}
      >
        {title}
      </Tag>
      {children && (
        <div
          className={`mt-5 max-w-xl text-base leading-relaxed ${tone === "light" ? "text-black/60" : "text-metal"}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
