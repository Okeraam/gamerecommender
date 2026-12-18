import "server-only";

export type Juego = {
  id: number;
  nombre: string;
  minutos: number;
  enlace: string;
  imagen: { normal: string; grande?: string };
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

const API = "https://api.steampowered.com";
const IMAGENES = "https://shared.akamai.steamstatic.com/store_item_assets/";
/** Steam rechaza la petición si se piden 400 de golpe. */
const FICHAS_POR_PETICION = 200;
const PETICIONES_A_LA_VEZ = 5;
/** Tipos de la tienda que sí son juegos: juego, demo, mod y beta. Fuera quedan programas, bandas sonoras, vídeos y DLC. */
const JUEGOS = new Set([0, 1, 2, 12]);

class ClaveInvalida extends Error {}

async function pedir<T>(ruta: string, parametros: Record<string, string>, conClave: boolean): Promise<T> {
  const url = new URL(ruta, API);
  url.search = new URLSearchParams(parametros).toString();
  const cabeceras = new Headers();
  if (conClave) {
    const clave = process.env.STEAM_API_KEY?.trim();
    if (!clave) throw new ClaveInvalida("Falta STEAM_API_KEY en .env.local");
    cabeceras.set("x-webapi-key", clave);
  }
  const respuesta = await fetch(url, { headers: cabeceras, cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (conClave && (respuesta.status === 401 || respuesta.status === 403)) {
    throw new ClaveInvalida(`Steam rechazó STEAM_API_KEY (${respuesta.status})`);
  }
  if (!respuesta.ok) throw new Error(`Steam respondió ${respuesta.status} en ${url.pathname}`);
  return ((await respuesta.json()) as { response: T }).response;
}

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

async function pedirFichas(ids: number[]): Promise<Ficha[]> {
  const pedido = {
    ids: ids.map((appid) => ({ appid })),
    context: { language: "spanish", country_code: "MX" },
    data_request: { include_assets: true },
  };
  const { store_items } = await pedir<{ store_items?: Ficha[] }>(
    "/IStoreBrowseService/GetItems/v1/",
    { input_json: JSON.stringify(pedido) },
    false,
  );
  return store_items ?? [];
}

/** Fichas por juego, y si se consiguieron todas. Un lote que falla no estropea los demás. */
async function reunirFichas(ids: number[]) {
  const lotes: number[][] = [];
  for (let i = 0; i < ids.length; i += FICHAS_POR_PETICION) lotes.push(ids.slice(i, i + FICHAS_POR_PETICION));

  const fichas = new Map<number, Ficha>();
  let completa = true;
  for (let i = 0; i < lotes.length; i += PETICIONES_A_LA_VEZ) {
    const grupo = await Promise.allSettled(lotes.slice(i, i + PETICIONES_A_LA_VEZ).map(pedirFichas));
    for (const resultado of grupo) {
      if (resultado.status === "fulfilled") {
        for (const ficha of resultado.value) fichas.set(ficha.id, ficha);
      } else {
        completa = false;
        console.error("Steam no dio algunas fichas de juegos:", resultado.reason);
      }
    }
  }
  return { fichas, completa };
}

function portada(id: number, ficha?: Ficha): Juego["imagen"] {
  const { asset_url_format: formato, library_capsule: normal, library_capsule_2x: grande } = ficha?.assets ?? {};
  if (!formato || !normal) {
    const carpeta = `${IMAGENES}steam/apps/${id}`;
    return { normal: `${carpeta}/library_600x900.jpg`, grande: `${carpeta}/library_600x900_2x.jpg` };
  }
  const direccion = (archivo: string) => IMAGENES + formato.replace("${FILENAME}", archivo);
  return { normal: direccion(normal), ...(grande && { grande: direccion(grande) }) };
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

  const { fichas, completa } = await reunirFichas(juegos.map((juego) => juego.appid));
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
        enlace: `https://store.steampowered.com/app/${appid}`,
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
