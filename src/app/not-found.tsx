import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ButtonLink } from "@/components/ui/button";

export default function GlobalNotFound() {
  return (
    <>
      <Header pathname={null} />
      <main className="container-x flex min-h-[80vh] flex-1 flex-col justify-center pb-24 pt-32">
        <p className="eyebrow">Error 404</p>
        <h1 className="display mt-4 text-[clamp(2.2rem,6vw,3.6rem)]">
          Esta página ya no está.
        </h1>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/vehiculos">Ver los coches</ButtonLink>
          <ButtonLink href="/" variant="ghost">
            Inicio
          </ButtonLink>
        </div>
      </main>
      <Footer />
    </>
  );
}
