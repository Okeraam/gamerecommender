"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Boton } from "@/componentes/Boton/Boton";

/** Envía el formulario que lo contiene y avisa mientras trabaja. */
export function BotonDeAccion({ children, trabajando }: { children: ReactNode; trabajando: string }) {
  const { pending } = useFormStatus();
  return <Boton type="submit" variante="texto" trabajando={pending}>{pending ? trabajando : children}</Boton>;
}
