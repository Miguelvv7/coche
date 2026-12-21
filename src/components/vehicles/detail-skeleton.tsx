/** Mientras llega la ficha: mismos huecos que la página real, para que nada salte. */
export function DetailSkeleton() {
  return (
    <div
      className="container-x min-h-[200svh] pt-16 sm:pt-28 lg:pt-36"
      aria-busy="true"
      aria-label="Cargando"
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="-mx-4 aspect-square animate-pulse bg-graphite sm:mx-0 sm:aspect-[4/3] sm:rounded-xl lg:col-span-7" />
        <div className="space-y-4 lg:col-span-5">
          <div className="h-16 w-4/5 animate-pulse rounded-lg bg-graphite" />
          <div className="h-5 w-3/5 animate-pulse rounded bg-graphite" />
          <div className="h-10 w-2/5 animate-pulse rounded-lg bg-graphite" />
        </div>
      </div>
    </div>
  );
}
