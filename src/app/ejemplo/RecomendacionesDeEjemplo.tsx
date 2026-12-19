"use client";

import { BIBLIOTECA_DE_EJEMPLO, RECOMENDACIONES_DE_EJEMPLO } from "@/juegos/ejemplo";
import { Recomendaciones } from "@/pantallas/Recomendaciones/Recomendaciones";

const elegidas = new Set(RECOMENDACIONES_DE_EJEMPLO.tienes.map((juego) => juego.id));
const enEspera = BIBLIOTECA_DE_EJEMPLO.filter((juego) => !elegidas.has(juego.id)).slice(0, 16);

/** Siempre responde lo mismo: está preparado de antemano y no llama a la IA. */
export function RecomendacionesDeEjemplo() {
  return (
    <Recomendaciones
      iniciales={RECOMENDACIONES_DE_EJEMPLO}
      ayuda="Este ejemplo ya está preparado: no usa la IA ni gasta consultas."
      pedir={async () => RECOMENDACIONES_DE_EJEMPLO}
      enEspera={enEspera}
    />
  );
}
