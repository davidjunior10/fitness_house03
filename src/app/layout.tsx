import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--archivo", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  title: { default: "Fitness House | Ginásio no Huambo e na Caála", template: "%s | Fitness House" },
  description: "Musculação, aeróbica, funcional, boxe e artes marciais no Huambo e na Caála. Planos a partir de 8.000 Kz por mês.",
  openGraph: { siteName: "Fitness House", locale: "pt_AO", type: "website", images: ["/img/turma-quadro.webp"] },
};
export const viewport: Viewport = { themeColor: "#15171a", width: "device-width", initialScale: 1, viewportFit: "cover" };
export const dynamic = "force-dynamic";
export default function Raiz({ children }: { children: React.ReactNode }) {
  return <html lang="pt-AO" className={archivo.variable}><body><a href="#conteudo" className="btn btn-claro sr-only focus:not-sr-only focus:!fixed focus:!left-3 focus:!top-3 focus:!z-50">Saltar para o conteúdo</a>{children}</body></html>;
}
