import { NextResponse, type NextRequest } from "next/server";
import { abrirSesion } from "@/sesion/sesion";
import { direccionDeVuelta, sitio } from "@/sesion/sitio";
import { verificarEntrada } from "@/steam/entrada";

/** Termina la entrada: si Steam confirma quién es el jugador, abre su sesión. */
export async function GET(peticion: NextRequest) {
  const parametros = peticion.nextUrl.searchParams;
  const estado = peticion.cookies.get("entrada")?.value;
  const ir = (destino: string) => {
    const respuesta = NextResponse.redirect(new URL(destino, sitio()));
    respuesta.cookies.delete({ name: "entrada", path: "/entrar" });
    return respuesta;
  };

  if (parametros.get("openid.mode") === "cancel") return ir("/");
  // Sin esto, alguien podría hacerte abrir sesión con su cuenta mediante un enlace.
  if (!estado || parametros.get("estado") !== estado) return ir("/?entrada=rechazada");

  let steamId: string | null;
  try {
    steamId = await verificarEntrada(parametros, direccionDeVuelta(estado));
  } catch (error) {
    console.error("No se pudo comprobar la entrada con Steam:", error);
    return ir("/?entrada=sin-respuesta");
  }
  if (!steamId) return ir("/?entrada=rechazada");

  await abrirSesion(steamId);
  return ir("/biblioteca");
}
