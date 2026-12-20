import type { Fallo } from "./recomendar";

const UNA_HORA = 3_600_000;

/** Cuánto falta para las 00:00 UTC, cuando vuelven las Consultas. */
export function textoDeEspera(ahora: number): string {
  const horas = Math.floor((new Date(ahora).setUTCHours(24, 0, 0, 0) - ahora) / UNA_HORA);
  if (horas < 1) return "en menos de una hora";
  return horas === 1 ? "en 1 hora" : `en unas ${horas} horas`;
}

/** Texto bajo el campo de Ajuste. `quedan` es `null` si la base de datos no responde. */
export function textoDeAyuda(quedan: number | null, ahora = Date.now()): string {
  if (quedan === 0) return `Ya usaste tus consultas de hoy. Podrás pedir más ${textoDeEspera(ahora)}.`;
  if (quedan === null) return "";
  return quedan === 1 ? "Te queda 1 consulta hoy." : `Te quedan ${quedan} consultas hoy.`;
}

/** Qué pasó y cómo seguir. */
export function textoDeFallo(fallo: Fallo, ahora: number): string {
  switch (fallo) {
    case "pocos-gustos": return "Todavía has jugado muy poco para conocer tus gustos. Escribe qué te apetece y vuelve a pedir.";
    case "ajuste-sin-sentido": return "No entendí qué te gustaría jugar. Prueba con un género o un juego parecido; no gastaste una consulta.";
    case "limite": return textoDeAyuda(0, ahora);
    case "agotada": return `Se acabaron las consultas gratis de hoy para todos. Vuelven ${textoDeEspera(ahora)}.`;
    case "sin-candidatos": return "No encontré juegos que encajen. Escríbelo de otra forma; no gastaste una consulta.";
    case "sin-respuesta": return "No se pudieron preparar tus recomendaciones. Inténtalo en un momento; no gastaste una consulta.";
  }
}
