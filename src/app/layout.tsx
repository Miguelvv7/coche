import type { Metadata, Viewport } from "next";
import { Geist, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { site } from "@/config/site";
import { demoEnabled } from "@/lib/demo/vehicles";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

/** Titulares: condensada, pesada e inclinada, en la línea del logotipo. */
const displayFont = Sofia_Sans_Extra_Condensed({
  variable: "--font-display-face",
  subsets: ["latin"],
  style: "italic",
  weight: "variable",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default:
      "JCL Automoción · Coches de ocasión, seminuevos y Km 0 en Peñaflor (Sevilla)",
    template: "%s · JCL Automoción",
  },
  description: site.description,
  applicationName: site.name,
  // Con el modo demostración activo, nada se indexa.
  ...(demoEnabled() ? { robots: { index: false, follow: false } } : {}),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    images: [
      {
        url: site.logo.src,
        width: site.logo.width,
        height: site.logo.height,
        alt: site.name,
      },
    ],
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/brand/icon-192.png", apple: "/brand/apple-icon.png" },
  appleWebApp: {
    capable: true,
    title: "JCL",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Necesario para que env(safe-area-inset-*) funcione en iPhone (barra inferior y notch)
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      // El preloader añade una clase a <html> antes de hidratar (evita parpadeos)
      suppressHydrationWarning
      className={`${geistSans.variable} ${displayFont.variable} antialiased`}
    >
      <body className="min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
