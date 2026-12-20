"use client";

import { useActionState, useId, useRef } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { Boton } from "@/componentes/Boton/Boton";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { Icono } from "@/componentes/Icono/Icono";
import { useIdioma, useTextos } from "@/idiomas/contexto";
import { ruta } from "@/idiomas/idiomas";
import { borrarDatos } from "./acciones";
import estilos from "./BorrarDatos.module.css";

/** Botón y confirmación. Si sale bien, la acción lleva a la bienvenida; si no, la ventana dice qué pasó. */
export function BorrarDatos() {
  const idioma = useIdioma();
  const { borrar: t, privacidad } = useTextos();
  const [fallo, borrar, borrando] = useActionState(borrarDatos.bind(null, idioma), null);
  const ventana = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <div className={estilos.zona}>
      <Boton variante="texto" onClick={() => ventana.current?.showModal()}>{t.boton}</Boton>
      <EnlaceBoton href={ruta("privacidad", idioma)} variante="texto">{privacidad.titulo}</EnlaceBoton>
      <dialog ref={ventana} className={estilos.ventana} aria-labelledby={`${id}-titulo`} aria-describedby={`${id}-texto`}>
        <h2 id={`${id}-titulo`} className={estilos.titulo}>{t.pregunta}</h2>
        <p id={`${id}-texto`} className={estilos.texto}>{t.explicacion}</p>
        {fallo && <Aviso tipo="bloquea">{fallo}</Aviso>}
        <form action={borrar} className={estilos.acciones}>
          <Boton variante="borde" onClick={() => ventana.current?.close()}>{t.cancelar}</Boton>
          <Boton type="submit" variante="borrado" trabajando={borrando}>
            {borrando ? t.borrando : <><Icono nombre="borrar" />{t.boton}</>}
          </Boton>
        </form>
      </dialog>
    </div>
  );
}
