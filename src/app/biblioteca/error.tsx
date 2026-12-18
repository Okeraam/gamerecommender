"use client";

import { Aviso } from "@/componentes/Aviso/Aviso";
import { Boton } from "@/componentes/Boton/Boton";
import estilos from "./biblioteca.module.css";

/** Fallo nuestro, como una clave de Steam que falta o no vale. El detalle queda en el registro del servidor. */
export default function ErrorDeBiblioteca({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className={estilos.pagina}>
      <div className={estilos.aviso}>
        <Aviso tipo="bloquea" accion={<Boton variante="texto" onClick={retry}>Reintentar</Boton>}>
          La página no pudo conectarse con Steam por un problema suyo, no de tu cuenta.
        </Aviso>
      </div>
    </main>
  );
}
