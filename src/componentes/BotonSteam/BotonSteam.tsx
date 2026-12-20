"use client";

import Image from "next/image";
import { useIdioma, useTextos } from "@/idiomas/contexto";
import estilos from "./BotonSteam.module.css";

/** Botón oficial para entrar. Al volver de Steam, la página sigue en el mismo idioma. */
export function BotonSteam() {
  const idioma = useIdioma();
  const t = useTextos();
  return (
    // Un enlace normal: con el de Next.js, la página podría pedir la entrada por adelantado.
    <a href={idioma === "es" ? "/entrar" : `/entrar?idioma=${idioma}`} className={estilos.enlace}>
      <Image
        src="/steam-entrar.png"
        alt={t.entrarConSteam}
        width={180}
        height={35}
        className={estilos.imagen}
        loading="eager"
        unoptimized
      />
    </a>
  );
}
