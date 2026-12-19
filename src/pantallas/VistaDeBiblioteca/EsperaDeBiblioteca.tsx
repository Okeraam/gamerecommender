import { Marco } from "@/pantallas/Marco/Marco";
import estilos from "./VistaDeBiblioteca.module.css";

/** Mientras se lee la Biblioteca: el mismo sitio, con los huecos de las portadas. */
export function EsperaDeBiblioteca() {
  return (
    <Marco>
      <div className={estilos.cabecera}>
        <div>
          <h1 className={estilos.titulo}>Biblioteca</h1>
          <div className={estilos.detalle}><p role="status">Leyendo tu biblioteca en Steam…</p></div>
        </div>
      </div>
      <div className={estilos.cuadricula} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <div key={i} className={estilos.hueco} />)}
      </div>
    </Marco>
  );
}
