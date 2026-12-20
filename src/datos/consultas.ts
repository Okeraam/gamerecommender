import "server-only";
import type { GruposGuardados } from "@/recomendador/presentar";
import { consultar } from "./base";

const SE_GUARDAN = 10;
const JUGADOR = "(select jugador from cuentas where plataforma = 'steam' and identificador = $1)";

export type Consulta = { fecha: number; recomendaciones: GruposGuardados };

/** Las últimas Consultas, de la más reciente a la más antigua, y los juegos Descartados. `null` si la base de datos no responde. */
export async function leerHistorial(steamId: string): Promise<{ consultas: Consulta[]; descartados: Set<number> } | null> {
  try {
    const [consultas, descartados] = await Promise.all([
      consultar<{ fecha: Date; recomendaciones: GruposGuardados }>(
        `select fecha, recomendaciones from consultas where jugador = ${JUGADOR} order by fecha desc limit ${SE_GUARDAN}`,
        [steamId],
      ),
      consultar<{ juego: string | number }>(`select juego from descartados where plataforma = 'steam' and jugador = ${JUGADOR}`, [steamId]),
    ]);
    return {
      consultas: consultas.map(({ fecha, recomendaciones }) => ({ fecha: fecha.getTime(), recomendaciones })),
      // Postgres da los bigint como texto.
      descartados: new Set(descartados.map(({ juego }) => Number(juego))),
    };
  } catch (error) {
    console.error("No se pudieron leer las Consultas del jugador:", error);
    return null;
  }
}

/** Guarda la Consulta y borra las que pasen de 10. Si el jugador ya borró sus datos, no guarda nada. */
export async function guardarConsulta(steamId: string, ajuste: string, recomendaciones: GruposGuardados): Promise<void> {
  try {
    // El borrado no ve todavía la fila nueva: por eso conserva una menos.
    await consultar(
      `with sobran as (
         delete from consultas where id in (select id from consultas where jugador = ${JUGADOR} order by fecha desc offset ${SE_GUARDAN - 1})
       )
       insert into consultas (jugador, ajuste, recomendaciones)
       select jugador, $2::text, $3::text::jsonb from cuentas where plataforma = 'steam' and identificador = $1`,
      [steamId, ajuste, JSON.stringify(recomendaciones)],
    );
  } catch (error) {
    console.error("No se pudo guardar la Consulta:", error);
  }
}

/** Devuelve si se pudo. */
export async function guardarDescartado(steamId: string, juego: number): Promise<boolean> {
  try {
    await consultar(
      `insert into descartados (jugador, plataforma, juego)
       select jugador, plataforma, $2::text::bigint from cuentas where plataforma = 'steam' and identificador = $1
       on conflict do nothing`,
      [steamId, String(juego)],
    );
    return true;
  } catch (error) {
    console.error("No se pudo guardar el juego Descartado:", error);
    return false;
  }
}
