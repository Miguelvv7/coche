import { Footer } from "@/components/layout/footer";
import { Suspense } from "react";
import { Header, HeaderWithPath } from "@/components/layout/header";
import { TabBar } from "@/components/layout/tab-bar";
import { CompareTray } from "@/components/vehicles/compare-tray";
import { Preloader } from "@/components/layout/preloader";
import { JsonLd } from "@/components/ui/json-ld";
import { dealerJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-[200] bg-red px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <Preloader />
      <Suspense fallback={<Header pathname={null} />}>
        <HeaderWithPath />
      </Suspense>
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Footer />
      <Suspense>
        <TabBar />
        <CompareTray />
      </Suspense>
      <JsonLd data={[dealerJsonLd(), websiteJsonLd()]} />
    </>
  );
}
