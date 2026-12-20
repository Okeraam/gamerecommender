import "server-only";
import { paginaEnSteam, portadaHabitual, type Imagen } from "@/juegos/imagenes";
import { ClaveInvalida, direccionDeImagen, pedir, pedirFichas } from "./api";

export type Juego = {
  id: number;
  nombre: string;
  minutos: number;
  enlace: string;
  imagen: Imagen;
};

export type Biblioteca =
  /** `completa` es falso si Steam no dio las fichas: pueden colarse programas y faltar portadas. */
  | { estado: "lista"; juegos: Juego[]; completa: boolean }
  | { estado: "vacia" }
  | { estado: "privada" }
  | { estado: "sin-respuesta" };

type JuegoDeSteam = { appid: number; name?: string; playtime_forever?: number };
type Ficha = {
  id: number;
  success?: number;
  type?: number;
  name?: string;
  assets?: { asset_url_format?: string; library_capsule?: string; library_capsule_2x?: string };
};

/** Tipos de la tienda que sí son juegos: juego, demo, mod y beta. Fuera quedan programas, bandas sonoras, vídeos y DLC. */
const JUEGOS = new Set([0, 1, 2, 12]);

function pedirJuegos(steamId: string) {
  return pedir<{ game_count?: number; games?: JuegoDeSteam[] }>(
    "/IPlayerService/GetOwnedGames/v1/",
    {
      steamid: steamId,
      include_appinfo: "true",
      include_played_free_games: "true",
      // Sin esto, Steam calla algunos juegos que el jugador sí tiene.
      skip_unvetted_apps: "false",
    },
    true,
  );
}

function portada(id: number, ficha?: Ficha): Imagen {
  const { asset_url_format: formato, library_capsule: normal, library_capsule_2x: grande } = ficha?.assets ?? {};
  if (!formato || !normal) return portadaHabitual(id);
  return { normal: direccionDeImagen(formato, normal), ...(grande && { grande: direccionDeImagen(formato, grande) }) };
}

/** Todos los juegos del jugador, del más jugado al menos jugado. Solo lanza si nuestra clave no sirve. */
export async function leerBiblioteca(steamId: string): Promise<Biblioteca> {
  let juegos: JuegoDeSteam[];
  try {
    let respuesta = await pedirJuegos(steamId);
    // Una respuesta vacía significa «privada», pero Steam también la da a veces por error.
    if (respuesta.game_count === undefined) respuesta = await pedirJuegos(steamId);
    if (respuesta.game_count === undefined) return { estado: "privada" };
    juegos = respuesta.games ?? [];
  } catch (error) {
    if (error instanceof ClaveInvalida) throw error;
    console.error("No se pudo leer la Biblioteca:", error);
    return { estado: "sin-respuesta" };
  }

  const { fichas, completa } = await pedirFichas<Ficha>(juegos.map((juego) => juego.appid), { include_assets: true });
  const lista = juegos
    .filter(({ appid }) => {
      const ficha = fichas.get(appid);
      // Los juegos retirados de la tienda no tienen ficha visible, pero el jugador los sigue teniendo.
      return ficha?.success !== 1 || JUEGOS.has(ficha.type ?? 0);
    })
    .map(({ appid, name, playtime_forever }): Juego => {
      const ficha = fichas.get(appid);
      return {
        id: appid,
        nombre: name?.trim() || ficha?.name || `Juego ${appid}`,
        minutos: playtime_forever ?? 0,
        enlace: paginaEnSteam(appid),
        imagen: portada(appid, ficha),
      };
    });
  if (lista.length === 0) return { estado: "vacia" };

  const alfabeto = new Intl.Collator("es");
  lista.sort((a, b) => b.minutos - a.minutos || alfabeto.compare(a.nombre, b.nombre));
  return { estado: "lista", juegos: lista, completa };
}

/** Nombre público del jugador en Steam, o `null` si no se pudo leer. */
export async function leerNombre(steamId: string): Promise<string | null> {
  try {
    const { players } = await pedir<{ players?: { personaname?: string }[] }>(
      "/ISteamUser/GetPlayerSummaries/v2/",
      { steamids: steamId },
      true,
    );
    return players?.[0]?.personaname || null;
  } catch (error) {
    console.error("No se pudo leer el nombre del jugador:", error);
    return null;
  }
}
