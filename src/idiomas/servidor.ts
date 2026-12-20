import "server-only";
import type { Metadata } from "next";
import { idioma } from "next/root-params";
import { comoIdioma, IDIOMAS, ruta, type Idioma, type Pagina } from "./idiomas";
import { textosDe } from "./textos";

/** Idioma de la página que se está preparando. No vale en acciones ni en rutas: allí llega como dato. */
export const leerIdioma = async (): Promise<Idioma> => comoIdioma(await idioma());

/** Título y descripción de una página pública, y dónde está en cada idioma, para los buscadores. */
export async function metadatosDe(pagina: Pagina, texto: { titulo?: string; descripcion: string }): Promise<Metadata> {
  return {
    // Sin título propio, vale el de la plantilla.
    ...(texto.titulo && { title: texto.titulo }),
    description: texto.descripcion,
    alternates: {
      canonical: ruta(pagina, await leerIdioma()),
      languages: Object.fromEntries(IDIOMAS.map((cual) => [cual, ruta(pagina, cual)])),
    },
  };
}

export const leerTextos = async () => textosDe(await leerIdioma());
