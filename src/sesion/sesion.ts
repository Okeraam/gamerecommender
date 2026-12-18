import "server-only";
import { sealData, unsealData } from "iron-session";
import { io } from "next/cache";
import { cookies } from "next/headers";

const COOKIE = "sesion";
const DURACION = 30 * 24 * 60 * 60;

function clave(): string {
  const valor = process.env.SESION_CLAVE ?? "";
  if (valor.length < 32) throw new Error("SESION_CLAVE debe tener al menos 32 caracteres. Mira .env.example");
  return valor;
}

/** Recuerda al jugador durante 30 días en una cookie cifrada. */
export async function abrirSesion(steamId: string): Promise<void> {
  const contenido = await sealData({ steamId }, { password: clave(), ttl: DURACION });
  (await cookies()).set(COOKIE, contenido, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION,
  });
}

/** SteamID de quien tiene la sesión abierta, o `null`. */
export async function leerSesion(): Promise<string | null> {
  const contenido = (await cookies()).get(COOKIE)?.value;
  if (!contenido) return null;
  // Descifrar consulta la hora para ver si caducó, y Next.js no admite eso al preparar la página por adelantado.
  await io();
  const { steamId } = await unsealData<{ steamId?: string }>(contenido, { password: clave(), ttl: DURACION });
  return steamId ?? null;
}

export async function cerrarSesion(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
