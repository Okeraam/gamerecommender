import { connection, NextResponse } from "next/server";
import { direccionDeVuelta } from "@/sesion/sitio";
import { direccionDeEntrada } from "@/steam/entrada";

/** Empieza la entrada: guarda un código en el navegador y manda al jugador a Steam. */
export async function GET() {
  await connection();
  const estado = crypto.randomUUID();
  const respuesta = NextResponse.redirect(direccionDeEntrada(direccionDeVuelta(estado)));
  respuesta.cookies.set("entrada", estado, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/entrar",
    maxAge: 600,
  });
  return respuesta;
}
