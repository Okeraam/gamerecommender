import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { ProveedorDeIdioma } from "@/idiomas/contexto";
import { IDIOMAS, REGION } from "@/idiomas/idiomas";
import { leerIdioma, leerTextos } from "@/idiomas/servidor";
import "../valores.css";
import "../global.css";

const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--dm-sans" });

export const generateStaticParams = () => IDIOMAS.map((idioma) => ({ idioma }));

export async function generateMetadata(): Promise<Metadata> {
  const { descripcion } = await leerTextos();
  return {
    metadataBase: process.env.SITIO_URL ? new URL(process.env.SITIO_URL) : undefined,
    title: { default: "Game Recommender", template: "%s | Game Recommender" },
    description: descripcion,
  };
}

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#000000" };

export default async function Plantilla({ children }: LayoutProps<"/[idioma]">) {
  const idioma = await leerIdioma();
  return (
    <html lang={REGION[idioma]} className={dmSans.variable}>
      <body><ProveedorDeIdioma idioma={idioma}>{children}</ProveedorDeIdioma></body>
    </html>
  );
}
