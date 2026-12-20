"use client";

import { Icono } from "@/componentes/Icono/Icono";
import { COOKIE_DE_IDIOMA, otroIdioma, REGION, ruta, type Idioma, type Pagina } from "@/idiomas/idiomas";
import { useIdioma } from "@/idiomas/contexto";
import estilos from "./CambioDeIdioma.module.css";

const NOMBRES: Record<Idioma, string> = { es: "Español", en: "English" };
const UN_ANO = 365 * 24 * 60 * 60;

/** Lleva a la misma página en el otro idioma y recuerda la elección. Su nombre va en el idioma al que lleva. */
export function CambioDeIdioma({ pagina }: { pagina: Pagina }) {
  const otro = otroIdioma(useIdioma());
  return (
    // Un enlace normal: carga la página entera, para que cambie también el idioma del documento.
    <a
      href={ruta(pagina, otro)}
      hrefLang={otro}
      lang={REGION[otro]}
      className={estilos.enlace}
      onClick={() => { document.cookie = `${COOKIE_DE_IDIOMA}=${otro}; path=/; max-age=${UN_ANO}; samesite=lax`; }}
    >
      <Icono nombre="idioma" />{NOMBRES[otro]}
    </a>
  );
}
