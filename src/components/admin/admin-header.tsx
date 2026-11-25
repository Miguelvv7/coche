import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { Logo } from "@/components/ui/logo";
import { btn } from "./ui";

export function AdminHeader({ email }: { email: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/admin" className="flex items-center gap-3">
          <Logo size={36} variant="mark" />
          <span className="display text-xl">Panel</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-mute sm:inline">{email}</span>
          <Link href="/" target="_blank" className={btn.small}>
            Ver web
          </Link>
          <form action={logoutAction}>
            <button type="submit" className={btn.small}>
              Salir
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
