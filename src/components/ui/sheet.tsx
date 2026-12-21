"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Close } from "./icons";

/**
 * Hoja inferior en móvil y ventana centrada en escritorio. Usa <dialog> nativo:
 * foco atrapado, Escape y fondo inerte sin código extra.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="sheet rounded-t-2xl bg-graphite p-0 text-paper ring-1 ring-white/10 sm:rounded-2xl"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {open && (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 py-2 pl-5 pr-2">
            <h2 className="display text-[1.75rem]">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="inline-flex size-11 items-center justify-center"
            >
              <Close />
            </button>
          </div>
          <div className="overflow-y-auto overscroll-contain px-5 py-5">
            {children}
          </div>
          {footer && (
            <div className="border-t border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
