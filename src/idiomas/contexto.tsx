"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Idioma } from "./idiomas";
import { textosDe } from "./textos";

const Contexto = createContext<Idioma>("es");

/** Lo pone la plantilla, para que cualquier componente del navegador sepa en qué idioma está la página. */
export function ProveedorDeIdioma({ idioma, children }: { idioma: Idioma; children: ReactNode }) {
  return <Contexto value={idioma}>{children}</Contexto>;
}

export const useIdioma = () => useContext(Contexto);
export const useTextos = () => textosDe(useIdioma());
