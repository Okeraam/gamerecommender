"use client";

import { useIdioma, useTextos } from "@/idiomas/contexto";
import { BIBLIOTECA_DE_EJEMPLO, RECOMENDACIONES_DE_EJEMPLO } from "@/juegos/ejemplo";
import { Recomendaciones } from "@/pantallas/Recomendaciones/Recomendaciones";

const elegidas = new Set(RECOMENDACIONES_DE_EJEMPLO.es.tienes.map((juego) => juego.id));
const enEspera = BIBLIOTECA_DE_EJEMPLO.filter((juego) => !elegidas.has(juego.id)).slice(0, 16);

/** Siempre responde lo mismo: está preparado de antemano y no llama a la IA. */
export function RecomendacionesDeEjemplo() {
  const grupos = RECOMENDACIONES_DE_EJEMPLO[useIdioma()];
  const { ayuda } = useTextos().ejemplo;
  return <Recomendaciones iniciales={grupos} ayuda={ayuda} pedir={async () => ({ estado: "lista", grupos })} enEspera={enEspera} />;
}
