import type { ComponentProps } from "react";
import estilos from "./Pestana.module.css";

type Props = Omit<ComponentProps<"button">, "className" | "style" | "type" | "children" | "aria-pressed"> & {
  nombre: string;
  elegida: boolean;
};

export function Pestana({ nombre, elegida, ...resto }: Props) {
  return (
    <button {...resto} type="button" className={estilos.pestana} aria-pressed={elegida} data-texto={nombre}>
      {nombre}
    </button>
  );
}
