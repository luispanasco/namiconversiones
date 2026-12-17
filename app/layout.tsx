import type { Metadata, Viewport } from "next";
import { Montserrat, Saira } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getCategoriesWithFamilies } from "@/lib/data";
import { SITE_URL } from "@/lib/links";

const saira = Saira({ variable: "--font-saira", subsets: ["latin"], weight: ["600", "700"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nami Eléctrico | Estaciones de carga, baterías y kits para vehículos eléctricos",
    template: "%s | Nami Eléctrico",
  },
  description:
    "Estaciones de carga, baterías LiFePO4, motores, controladores, BMS y accesorios para conversión y vehículos eléctricos. Asesoramiento y venta en Nami, Uruguay.",
  openGraph: { siteName: "Nami Eléctrico", locale: "es_UY", type: "website" },
};

export const viewport: Viewport = { themeColor: "#07130f" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategoriesWithFamilies();
  return (
    <html lang="es-UY" className={`${saira.variable} ${montserrat.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
        >
          Saltar al contenido
        </a>
        <Header categories={categories} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer categories={categories} />
      </body>
    </html>
  );
}
