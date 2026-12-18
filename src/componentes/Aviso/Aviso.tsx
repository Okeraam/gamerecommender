import type { ReactNode } from "react";
import { Icono } from "@/componentes/Icono/Icono";
import estilos from "./Aviso.module.css";

type Props = {
  /** "bloquea" es para lo que impide seguir, como un perfil privado. */
  tipo: "informa" | "bloquea";
  children: ReactNode;
  /** Botón de texto con lo que se puede hacer. */
  accion?: ReactNode;
};

export function Aviso({ tipo, children, accion }: Props) {
  const bloquea = tipo === "bloquea";
  return (
    <div className={bloquea ? `${estilos.aviso} ${estilos.bloquea}` : estilos.aviso} role={bloquea ? "alert" : "status"}>
      <div className={estilos.mensaje}>
        <Icono nombre={bloquea ? "error" : "informar"} />
        <p>{children}</p>
      </div>
      {accion}
    </div>
  );
}
