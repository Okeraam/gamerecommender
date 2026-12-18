import type { ComponentProps } from "react";
import { Icono, type NombreDeIcono } from "@/componentes/Icono/Icono";
import estilos from "./BotonIcono.module.css";

type Props = Omit<ComponentProps<"button">, "className" | "style" | "children" | "aria-label"> & {
  icono: NombreDeIcono;
  /** Lo que hace el botón, para lectores de pantalla. */
  nombre: string;
};

export function BotonIcono({ icono, nombre, type = "button", ...resto }: Props) {
  return (
    <button {...resto} type={type} className={estilos.boton} aria-label={nombre}>
      <Icono nombre={icono} />
    </button>
  );
}
