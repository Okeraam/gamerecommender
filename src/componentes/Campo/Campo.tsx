import { useId, type ComponentProps, type ReactNode } from "react";
import { Icono } from "@/componentes/Icono/Icono";
import estilos from "./Campo.module.css";

type Props = Omit<ComponentProps<"input">, "className" | "style" | "id" | "type" | "aria-invalid" | "aria-describedby"> & {
  /** Siempre a la vista, encima del campo. */
  nombre: string;
  ayuda: string;
  /** Qué pasó y cómo seguir. Ocupa el lugar de la ayuda. */
  error?: string;
  /** Botón que acompaña al campo en la misma fila. */
  accion?: ReactNode;
};

/** Campo de texto de una línea, como el de Ajuste. */
export function Campo({ nombre, ayuda, error, accion, ...resto }: Props) {
  const id = useId();
  return (
    <div className={estilos.campo}>
      <label className={estilos.nombre} htmlFor={id}>{nombre}</label>
      <div className={estilos.fila}>
        <input
          autoComplete="off"
          {...resto}
          id={id}
          type="text"
          className={estilos.entrada}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-ayuda`}
        />
        {accion}
      </div>
      <p className={estilos.ayuda} id={`${id}-ayuda`} aria-live="polite">
        {error ? <><Icono nombre="error" />{error}</> : ayuda}
      </p>
    </div>
  );
}
