import type { Metadata } from "next";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { About, ALaCarta, Visit } from "@/components/home/sections";
import { Budget, Showcase, Tools } from "@/components/home/showcase";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Showcase />
      <Budget />
      <Tools />
      <ALaCarta />
      <About />
      <Visit />
      <Faq />
    </>
  );
}
