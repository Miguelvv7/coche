import type { Metadata } from "next";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { HomeCatalog } from "@/components/home/home-catalog";
import { About, ALaCarta, FinalCta, Visit } from "@/components/home/sections";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <HomeCatalog />
      <ALaCarta />
      <About />
      <Visit />
      <Faq />
      <FinalCta />
    </>
  );
}
