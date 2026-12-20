"use client";

import { useActionState, useId, useRef } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { Boton } from "@/componentes/Boton/Boton";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { Icono } from "@/componentes/Icono/Icono";
import { borrarDatos } from "./acciones";
import estilos from "./BorrarDatos.module.css";

/** Botón y confirmación. Si sale bien, la acción lleva a la bienvenida; si no, la ventana dice qué pasó. */
export function BorrarDatos() {
  const [fallo, borrar, borrando] = useActionState(borrarDatos, null);
  const ventana = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <div className={estilos.zona}>
      <Boton variante="texto" onClick={() => ventana.current?.showModal()}>Borrar mis datos</Boton>
      <EnlaceBoton href="/privacidad" variante="texto">Privacidad</EnlaceBoton>
      <dialog ref={ventana} className={estilos.ventana} aria-labelledby={`${id}-titulo`} aria-describedby={`${id}-texto`}>
        <h2 id={`${id}-titulo`} className={estilos.titulo}>¿Borrar tus datos?</h2>
        <p id={`${id}-texto`} className={estilos.texto}>
          Se borra todo lo que esta página guarda de ti y se cierra tu sesión en todos tus dispositivos. No se puede deshacer. Solo se conserva, hasta el día siguiente, cuántas consultas hiciste hoy, sin guardar quién eres. Tu cuenta de Steam y tus juegos no cambian.
        </p>
        {fallo && <Aviso tipo="bloquea">{fallo}</Aviso>}
        <form action={borrar} className={estilos.acciones}>
          <Boton variante="borde" onClick={() => ventana.current?.close()}>Cancelar</Boton>
          <Boton type="submit" variante="borrado" trabajando={borrando}>
            {borrando ? "Borrando" : <><Icono nombre="borrar" />Borrar mis datos</>}
          </Boton>
        </form>
      </dialog>
    </div>
  );
}
