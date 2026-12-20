import type { Idioma } from "@/idiomas/idiomas";
import { textosDe } from "@/idiomas/textos";
import type { Fallo } from "./recomendar";

const UNA_HORA = 3_600_000;

/** Cuánto falta para las 00:00 UTC, cuando vuelven las Consultas. */
export function textoDeEspera(ahora: number, idioma: Idioma): string {
  const t = textosDe(idioma).consultas;
  const horas = Math.floor((new Date(ahora).setUTCHours(24, 0, 0, 0) - ahora) / UNA_HORA);
  return horas < 1 ? t.enMenosDeUnaHora : t.enHoras(horas);
}

/** Texto bajo el campo de Ajuste. `quedan` es `null` si la base de datos no responde. */
export function textoDeAyuda(quedan: number | null, idioma: Idioma, ahora = Date.now()): string {
  const t = textosDe(idioma).consultas;
  if (quedan === 0) return t.limite(textoDeEspera(ahora, idioma));
  return quedan === null ? "" : t.quedan(quedan);
}

/** Qué pasó y cómo seguir. */
export function textoDeFallo(fallo: Fallo, idioma: Idioma, ahora: number): string {
  const t = textosDe(idioma).consultas;
  switch (fallo) {
    case "pocos-gustos": return t.pocosGustos;
    case "ajuste-sin-sentido": return t.ajusteSinSentido;
    case "limite": return textoDeAyuda(0, idioma, ahora);
    case "agotada": return t.agotada(textoDeEspera(ahora, idioma));
    case "sin-candidatos": return t.sinCandidatos;
    case "sin-respuesta": return t.sinRespuesta;
  }
}
