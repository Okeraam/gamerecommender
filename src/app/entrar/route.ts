import { NextResponse, type NextRequest } from "next/server";
import { comoIdioma } from "@/idiomas/idiomas";
import { direccionDeVuelta } from "@/sesion/sitio";
import { direccionDeEntrada } from "@/steam/entrada";

/** Empieza la entrada: guarda un código en el navegador y manda al jugador a Steam. */
export async function GET(peticion: NextRequest) {
  const idioma = comoIdioma(peticion.nextUrl.searchParams.get("idioma"));
  const estado = crypto.randomUUID();
  const respuesta = NextResponse.redirect(direccionDeEntrada(direccionDeVuelta(estado, idioma)));
  respuesta.cookies.set("entrada", estado, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/entrar",
    maxAge: 600,
  });
  return respuesta;
}
