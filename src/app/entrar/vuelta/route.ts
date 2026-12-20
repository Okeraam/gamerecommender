import { NextResponse, type NextRequest } from "next/server";
import { comoIdioma, ruta } from "@/idiomas/idiomas";
import { abrirSesion } from "@/sesion/sesion";
import { direccionDeVuelta, sitio } from "@/sesion/sitio";
import { verificarEntrada } from "@/steam/entrada";

/** Termina la entrada: si Steam confirma quién es el jugador, abre su sesión. */
export async function GET(peticion: NextRequest) {
  const parametros = peticion.nextUrl.searchParams;
  const idioma = comoIdioma(parametros.get("idioma"));
  const estado = peticion.cookies.get("entrada")?.value;
  const ir = (destino: string) => {
    const respuesta = NextResponse.redirect(new URL(destino, sitio()));
    respuesta.cookies.delete({ name: "entrada", path: "/entrar" });
    return respuesta;
  };

  if (parametros.get("openid.mode") === "cancel") return ir(ruta("inicio", idioma));
  // Sin esto, alguien podría hacerte abrir sesión con su cuenta mediante un enlace.
  if (!estado || parametros.get("estado") !== estado) return ir(`${ruta("inicio", idioma)}?entrada=rechazada`);

  let steamId: string | null;
  try {
    steamId = await verificarEntrada(parametros, direccionDeVuelta(estado, idioma));
  } catch (error) {
    console.error("No se pudo comprobar la entrada con Steam:", error);
    return ir(`${ruta("inicio", idioma)}?entrada=sin-respuesta`);
  }
  if (!steamId) return ir(`${ruta("inicio", idioma)}?entrada=rechazada`);

  await abrirSesion(steamId);
  return ir(ruta("biblioteca", idioma));
}
