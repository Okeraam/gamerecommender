"use client";

import { Aviso } from "@/componentes/Aviso/Aviso";
import { Boton } from "@/componentes/Boton/Boton";
import { useTextos } from "@/idiomas/contexto";
import { Marco } from "@/pantallas/Marco/Marco";
import estilos from "./biblioteca.module.css";

/** Fallo nuestro, como una clave de Steam que falta o no vale. El detalle queda en el registro del servidor. */
export default function ErrorDeBiblioteca({ retry }: { error: Error; retry: () => void }) {
  const t = useTextos().biblioteca;
  return (
    <Marco pagina="biblioteca">
      <h1 className={estilos.titulo}>{t.titulo}</h1>
      <div className={estilos.aviso}>
        <Aviso tipo="bloquea" accion={<Boton variante="texto" onClick={retry}>{t.reintentar}</Boton>}>
          {t.falloNuestro}
        </Aviso>
      </div>
    </Marco>
  );
}
