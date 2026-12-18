import type { ComponentProps } from "react";
import { Icono } from "@/componentes/Icono/Icono";
import estilos from "./Buscador.module.css";

type Props = Omit<ComponentProps<"input">, "className" | "style" | "type" | "placeholder"> & {
  /** Es a la vez el texto de ejemplo y el nombre para lectores de pantalla. */
  nombre: string;
};

export function Buscador({ nombre, ...resto }: Props) {
  return (
    <search>
      <label className={estilos.buscador}>
        <Icono nombre="buscar" />
        <span className="oculto">{nombre}</span>
        <input
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          {...resto}
          type="search"
          placeholder={nombre}
          className={estilos.entrada}
        />
      </label>
    </search>
  );
}
