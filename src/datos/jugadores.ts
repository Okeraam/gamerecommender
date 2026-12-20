import "server-only";
import { consultar } from "./base";

const ENTRAR = `
  with cuenta as (
    select jugador from cuentas where plataforma = 'steam' and identificador = $1
  ), conocido as (
    update jugadores set ultima_entrada = now() where id in (select jugador from cuenta) returning id
  ), nuevo as (
    insert into jugadores (ultima_entrada) select now() where not exists (select from cuenta) returning id
  ), su_cuenta as (
    insert into cuentas (plataforma, identificador, jugador) select 'steam', $1, id from nuevo
  )
  select id from conocido union all select id from nuevo`;

const repetida = (error: unknown) => (error as { code?: string }).code === "23505";

/** Anota la entrada y devuelve el identificador del jugador, o `null` si la base de datos no responde. */
export async function registrarEntrada(steamId: string): Promise<string | null> {
  try {
    const entrar = () => consultar<{ id: string }>(ENTRAR, [steamId]);
    // Si entra por primera vez en dos pestañas a la vez, una se adelanta: la otra ya lo encuentra.
    const [{ id }] = await entrar().catch((error) => { if (repetida(error)) return entrar(); throw error; });
    await borrarAusentes();
    return id;
  } catch (error) {
    console.error("No se pudo anotar la entrada del jugador:", error);
    return null;
  }
}

/** Borra los datos de quien lleva 12 meses sin entrar. Devuelve si se pudo. */
export async function borrarAusentes(): Promise<boolean> {
  try {
    await consultar("delete from jugadores where ultima_entrada < now() - interval '12 months'");
    return true;
  } catch (error) {
    console.error("No se pudieron borrar los datos de jugadores ausentes:", error);
    return false;
  }
}

/** Si el jugador sigue existiendo. Deja de existir al borrar sus datos, aunque vuelva a entrar con la misma cuenta. */
export async function sigueRegistrado(steamId: string, jugador: string | null): Promise<"si" | "no" | "sin-respuesta"> {
  try {
    const filas = await consultar(
      "select 1 from cuentas where plataforma = 'steam' and identificador = $1 and jugador = $2::uuid",
      [steamId, jugador],
    );
    return filas.length > 0 ? "si" : "no";
  } catch (error) {
    console.error("No se pudo comprobar la sesión en la base de datos:", error);
    return "sin-respuesta";
  }
}

/** Borra al jugador y todo lo suyo. Devuelve si se pudo. */
export async function borrarJugador(steamId: string): Promise<boolean> {
  try {
    await consultar("delete from jugadores where id in (select jugador from cuentas where plataforma = 'steam' and identificador = $1)", [steamId]);
    return true;
  } catch (error) {
    console.error("No se pudieron borrar los datos del jugador:", error);
    return false;
  }
}
