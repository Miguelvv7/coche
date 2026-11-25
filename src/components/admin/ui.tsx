import type { ComponentProps, ReactNode } from "react";

export const inputCls =
  "h-12 w-full border border-white/15 bg-ink px-3 text-base text-paper placeholder:text-mute transition-colors hover:border-white/35 focus:border-white aria-[invalid=true]:border-red";

export const btn = {
  primary:
    "inline-flex min-h-12 items-center justify-center gap-2 bg-red px-5 font-medium text-xs text-white transition-colors hover:bg-red-hi disabled:opacity-50",
  ghost:
    "inline-flex min-h-12 items-center justify-center gap-2 border border-white/20 px-5 font-medium text-xs transition-colors hover:border-white disabled:opacity-50",
  small:
    "inline-flex min-h-10 items-center justify-center gap-2 border border-white/15 px-3 font-medium text-[0.8125rem] transition-colors hover:border-white disabled:opacity-40",
};

export function FieldWrap({
  id,
  label,
  hint,
  error,
  required,
  children,
  className = "",
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-red"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-hi" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({
  invalid,
  ...props
}: ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={`${inputCls} ${props.className ?? ""}`}
    />
  );
}
