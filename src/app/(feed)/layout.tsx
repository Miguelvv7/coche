import { Suspense } from "react";
import { TabBar } from "@/components/layout/tab-bar";
import { CompareTray } from "@/components/vehicles/compare-tray";

/** Pantalla completa, sin cabecera ni pie: solo la barra inferior. */
export default function FeedLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="flex-1">{children}</main>
      <Suspense>
        <TabBar />
        <CompareTray />
      </Suspense>
    </>
  );
}
