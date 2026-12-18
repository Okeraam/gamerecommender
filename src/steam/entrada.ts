import "server-only";

const STEAM = "https://steamcommunity.com/openid/login";
const ESPACIO = "http://specs.openid.net/auth/2.0";
const ELEGIR_CUENTA = "http://specs.openid.net/auth/2.0/identifier_select";
const CUENTA = /^https?:\/\/steamcommunity\.com\/openid\/id\/(7656119\d{10})$/;
const FIRMADOS = ["op_endpoint", "claimed_id", "identity", "return_to", "response_nonce", "assoc_handle"];

/** Página de Steam donde el jugador entra. Al terminar, Steam lo devuelve a `vuelta`. */
export function direccionDeEntrada(vuelta: URL): URL {
  const direccion = new URL(STEAM);
  direccion.search = new URLSearchParams({
    "openid.ns": ESPACIO,
    "openid.mode": "checkid_setup",
    "openid.return_to": vuelta.href,
    "openid.realm": vuelta.origin,
    "openid.identity": ELEGIR_CUENTA,
    "openid.claimed_id": ELEGIR_CUENTA,
  }).toString();
  return direccion;
}

/**
 * Devuelve el SteamID si la respuesta es auténtica, o `null` si no lo es.
 * La respuesta llega por el navegador, así que cualquiera puede inventarla: solo vale si Steam la confirma.
 * Lanza un error si Steam no responde.
 */
export async function verificarEntrada(parametros: URLSearchParams, vuelta: URL): Promise<string | null> {
  const datos = new URLSearchParams();
  for (const [nombre, valor] of parametros) {
    if (!nombre.startsWith("openid.")) continue;
    if (datos.has(nombre)) return null;
    datos.set(nombre, valor);
  }

  const cuenta = datos.get("openid.claimed_id") ?? "";
  const steamId = CUENTA.exec(cuenta)?.[1];
  const firmados = datos.get("openid.signed")?.split(",") ?? [];
  const esperada =
    datos.get("openid.ns") === ESPACIO &&
    datos.get("openid.mode") === "id_res" &&
    datos.get("openid.op_endpoint") === STEAM &&
    datos.get("openid.return_to") === vuelta.href &&
    datos.get("openid.identity") === cuenta &&
    FIRMADOS.every((campo) => firmados.includes(campo));
  if (!steamId || !esperada) return null;

  datos.set("openid.mode", "check_authentication");
  const respuesta = await fetch(STEAM, {
    method: "POST",
    body: datos,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!respuesta.ok) throw new Error(`Steam respondió ${respuesta.status} al comprobar la entrada`);
  const lineas = (await respuesta.text()).split(/\r?\n/);
  return lineas.includes("is_valid:true") ? steamId : null;
}
