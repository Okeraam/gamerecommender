import "server-only";
import { sealData, unsealData } from "iron-session";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { registrarEntrada, sigueRegistrado } from "@/datos/jugadores";

const COOKIE = "sesion";
const DURACION = 30 * 24 * 60 * 60;

function clave(): string {
  const valor = process.env.SESION_CLAVE ?? "";
  if (valor.length < 32) throw new Error("SESION_CLAVE debe tener al menos 32 caracteres. Mira .env.example");
  return valor;
}

/** Recuerda al jugador durante 30 días en una cookie cifrada. */
export async function abrirSesion(steamId: string): Promise<void> {
  const jugador = await registrarEntrada(steamId);
  const contenido = await sealData({ steamId, jugador }, { password: clave(), ttl: DURACION });
  (await cookies()).set(COOKIE, contenido, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION,
  });
}

/**
 * SteamID de quien tiene la sesión abierta, o `null`.
 * Si el jugador borró sus datos, sus sesiones ya no valen. Si la base de datos no responde, basta con la cookie.
 */
export async function leerSesion(): Promise<string | null> {
  const contenido = (await cookies()).get(COOKIE)?.value;
  if (!contenido) return null;
  // Descifrar consulta la hora para ver si caducó, y Next.js no admite eso al preparar la página por adelantado.
  await io();
  const { steamId, jugador } = await unsealData<{ steamId?: string; jugador?: string | null }>(contenido, { password: clave(), ttl: DURACION });
  if (!steamId) return null;
  return (await sigueRegistrado(steamId, jugador ?? null)) === "no" ? null : steamId;
}

export async function cerrarSesion(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
