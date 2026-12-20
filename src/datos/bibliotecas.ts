import "server-only";
import type { Juego } from "@/steam/biblioteca";
import { consultar } from "./base";

const DEL_JUGADOR = "(jugador, plataforma) in (select jugador, plataforma from cuentas where plataforma = 'steam' and identificador = $1)";

export type Copia =
  | { estado: "guardada"; juegos: Juego[]; leida: number; caducada: boolean }
  | { estado: "ninguna" }
  | { estado: "sin-respuesta" };

export async function leerCopia(steamId: string): Promise<Copia> {
  try {
    const [fila] = await consultar<{ juegos: Juego[]; leida: Date; caducada: boolean }>(
      `select juegos, leida, caducada from bibliotecas where ${DEL_JUGADOR}`,
      [steamId],
    );
    return fila ? { estado: "guardada", juegos: fila.juegos, leida: fila.leida.getTime(), caducada: fila.caducada } : { estado: "ninguna" };
  } catch (error) {
    console.error("No se pudo leer la copia de la Biblioteca:", error);
    return { estado: "sin-respuesta" };
  }
}

/** Guarda la copia. Si el jugador ya borró sus datos, no guarda nada. */
export const guardarCopia = (steamId: string, juegos: Juego[], leida: number) =>
  cambiar(
    `insert into bibliotecas (jugador, plataforma, juegos, leida)
     select jugador, plataforma, $2::text::jsonb, $3::text::timestamptz from cuentas where plataforma = 'steam' and identificador = $1
     on conflict (jugador, plataforma) do update set juegos = excluded.juegos, leida = excluded.leida, caducada = false`,
    [steamId, JSON.stringify(juegos), new Date(leida).toISOString()],
  );

/** La próxima vez se leerá de Steam. Se conserva por si Steam falla. */
export const caducarCopia = (steamId: string) => cambiar(`update bibliotecas set caducada = true where ${DEL_JUGADOR}`, [steamId]);

export const borrarCopia = (steamId: string) => cambiar(`delete from bibliotecas where ${DEL_JUGADOR}`, [steamId]);

/** Devuelve si se pudo. */
async function cambiar(texto: string, valores: string[]): Promise<boolean> {
  try {
    await consultar(texto, valores);
    return true;
  } catch (error) {
    console.error("No se pudo cambiar la copia de la Biblioteca:", error);
    return false;
  }
}
