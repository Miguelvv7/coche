import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[80vh] flex-col justify-center pb-24 pt-32">
      <p className="eyebrow">Error 404</p>
      <h1 className="display mt-4 text-[clamp(2.2rem,6vw,3.6rem)]">
        Esta página no existe.
      </h1>
      <p className="mt-6 max-w-md text-metal">
        Puede que el vehículo ya no esté publicado o que el enlace no sea
        correcto.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/vehiculos">Ver vehículos</ButtonLink>
        <ButtonLink href="/" variant="ghost">
          Inicio
        </ButtonLink>
      </div>
    </div>
  );
}
