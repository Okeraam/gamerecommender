import "server-only";
import { createHmac } from "node:crypto";
import { consultar } from "./base";

export const CONSULTAS_AL_DIA = 5;
/** Las Consultas que fallan no gastan el límite diario. Este otro tope evita repetirlas sin fin. */
const INTENTOS_AL_DIA = 15;
/** Cloudflare regala 10,000 al día a toda la cuenta. Se deja un margen. */
const NEURONAS_AL_DIA = 9_500;

// Cloudflare empieza el día a las 00:00 UTC, y los límites con él.
const HOY = "(now() at time zone 'utc')::date";
const BORRAR_ANTERIOR = `delete from uso_de_ia where dia < ${HOY}`;

export type Apartada = { estado: "apartada"; dia: string; quien: string; reserva: number; quedan: number };

/** Código del jugador que no deja ver su SteamID. */
function codigo(steamId: string): string {
  return createHmac("sha256", process.env.SESION_CLAVE ?? "").update(`uso-de-ia:${steamId}`).digest("base64url");
}

/** Consultas que le quedan hoy, o `null` si la base de datos no responde. */
export async function consultasQueQuedan(steamId: string): Promise<number | null> {
  try {
    const [fila] = await consultar<{ consultas: number; intentos: number }>(
      `select consultas, intentos from uso_de_ia where dia = ${HOY} and quien = $1`,
      [codigo(steamId)],
    );
    if (!fila) return CONSULTAS_AL_DIA;
    return Math.max(0, Math.min(CONSULTAS_AL_DIA - fila.consultas, INTENTOS_AL_DIA - fila.intentos));
  } catch (error) {
    console.error("No se pudo leer el uso de la IA:", error);
    return null;
  }
}

/** Borra el uso de días anteriores. Devuelve si se pudo. */
export async function borrarUsoAnterior(): Promise<boolean> {
  try {
    await consultar(BORRAR_ANTERIOR);
    return true;
  } catch (error) {
    console.error("No se pudo borrar el uso de días anteriores:", error);
    return false;
  }
}

/** Aparta una Consulta y su gasto antes de llamar a la IA, para que dos a la vez no rebasen los límites. */
export async function apartarConsulta(steamId: string, reserva: number): Promise<Apartada | { estado: "limite" | "agotada" | "sin-respuesta" }> {
  const quien = codigo(steamId);
  try {
    await consultar(BORRAR_ANTERIOR);
    const [persona] = await consultar<{ dia: string; consultas: number; intentos: number }>(
      `insert into uso_de_ia as u (dia, quien, consultas, intentos) values (${HOY}, $1, 1, 1)
       on conflict (dia, quien) do update set consultas = u.consultas + 1, intentos = u.intentos + 1
       where u.consultas < ${CONSULTAS_AL_DIA} and u.intentos < ${INTENTOS_AL_DIA}
       returning dia::text, consultas, intentos`,
      [quien],
    );
    if (!persona) return { estado: "limite" };
    const quedan = Math.min(CONSULTAS_AL_DIA - persona.consultas, INTENTOS_AL_DIA - persona.intentos);
    const apartada: Apartada = { estado: "apartada", dia: persona.dia, quien, reserva, quedan };
    const total = await consultar(
      `insert into uso_de_ia as u (dia, quien, neuronas) values ($1::text::date, 'total', $2::text::int)
       on conflict (dia, quien) do update set neuronas = u.neuronas + excluded.neuronas
       where u.neuronas + excluded.neuronas <= ${NEURONAS_AL_DIA}
       returning 1`,
      [persona.dia, String(reserva)],
    );
    if (total.length > 0) return apartada;
    await devolverConsulta(apartada);
    return { estado: "agotada" };
  } catch (error) {
    console.error("No se pudo apartar la Consulta:", error);
    return { estado: "sin-respuesta" };
  }
}

/** La Consulta falló: no cuenta para el límite diario. El intento sí queda anotado. */
export function devolverConsulta({ dia, quien }: Apartada): Promise<void> {
  return cambiar("update uso_de_ia set consultas = greatest(0, consultas - 1) where dia = $1::text::date and quien = $2", [dia, quien]);
}

/** Cambia lo apartado por lo que se gastó de verdad. */
export function anotarGasto({ dia, reserva }: Apartada, gasto: number): Promise<void> {
  return cambiar(
    "update uso_de_ia set neuronas = greatest(0, neuronas + $2::text::int) where dia = $1::text::date and quien = 'total'",
    [dia, String(Math.ceil(gasto) - reserva)],
  );
}

/** Cloudflare dice que hoy no queda nada, aunque nuestra cuenta diga otra cosa. */
export function marcarAgotada({ dia }: Apartada): Promise<void> {
  return cambiar(`update uso_de_ia set neuronas = ${NEURONAS_AL_DIA} where dia = $1::text::date and quien = 'total'`, [dia]);
}

async function cambiar(texto: string, valores: string[]): Promise<void> {
  try {
    await consultar(texto, valores);
  } catch (error) {
    console.error("No se pudo anotar el uso de la IA:", error);
  }
}
