import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "ghost" | "light";

const styles: Record<Variant, string> = {
  primary:
    "bg-red text-white shadow-[0_12px_32px_-12px_rgba(201,31,44,.8)] hover:bg-red-hi",
  ghost:
    "border border-white/25 text-paper hover:border-white hover:bg-white/5",
  light: "bg-paper text-ink hover:bg-white",
};

const base =
  "group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-md px-6 text-[0.95rem] font-semibold transition-[background-color,border-color,color] duration-200";

type Props = {
  href: string;
  variant?: Variant;
  children: ReactNode;
  external?: boolean;
  icon?: ReactNode;
  className?: string;
} & Omit<ComponentProps<"a">, "href" | "children">;

/** Botón-enlace. Los enlaces externos abren en pestaña nueva con rel seguro. */
export function ButtonLink({
  href,
  variant = "primary",
  children,
  external,
  icon,
  className = "",
  ...rest
}: Props) {
  const content = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );
  const cls = `${base} ${styles[variant]} ${className}`;
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        {...rest}
      >
        {content}
        <span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
    );
  }
  if (/^(tel:|mailto:|https?:)/.test(href)) {
    return (
      <a href={href} className={cls} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {content}
    </Link>
  );
}
