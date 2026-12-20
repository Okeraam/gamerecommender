"use client";

import { useTextos } from "@/idiomas/contexto";
import { Marco } from "@/pantallas/Marco/Marco";
import estilos from "./VistaDeBiblioteca.module.css";

/** Mientras se lee la Biblioteca: el mismo sitio, con los huecos de las portadas. */
export function EsperaDeBiblioteca() {
  const t = useTextos().biblioteca;
  return (
    <Marco pagina="biblioteca" filtros={<div className={estilos.filtros} aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <div key={i} className={estilos.filtroHueco} />)}</div>}>
      <div className={estilos.cabecera}>
        <div>
          <h1 className={estilos.titulo}>{t.titulo}</h1>
          <div className={estilos.detalle}><p role="status">{t.leyendo}</p></div>
        </div>
      </div>
      <div className={estilos.cuadricula} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <div key={i} className={estilos.hueco} />)}
      </div>
    </Marco>
  );
}
