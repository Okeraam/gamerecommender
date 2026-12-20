import "server-only";
import postgres from "postgres";

const ESPERA = 5_000;
const DESCANSO = 30_000;

let conexion: postgres.Sql | undefined;
let descansaHasta = 0;

function conectar(): postgres.Sql {
  if (conexion) return conexion;
  const direccion = process.env.DATABASE_URL?.trim();
  if (!direccion) throw new Error("Falta DATABASE_URL. Mira .env.example");
  const local = ["localhost", "127.0.0.1"].includes(new URL(direccion).hostname);
  conexion = postgres(direccion, {
    // El transaction pooler de Supabase no admite sentencias preparadas.
    prepare: false,
    max: 3,
    connect_timeout: ESPERA / 1000,
    idle_timeout: 20,
    ssl: local ? false : "require",
  });
  return conexion;
}

/**
 * Ejecuta una consulta. Los valores van siempre aparte, como $1, $2…
 * Lanza si la base de datos no responde. Entonces descansa 30 segundos, para que la página no espere en cada visita.
 */
export async function consultar<T>(texto: string, valores: (string | null)[] = []): Promise<T[]> {
  if (Date.now() < descansaHasta) throw new Error("La base de datos no respondió hace un momento");
  let reloj: ReturnType<typeof setTimeout> | undefined;
  try {
    const tope = new Promise<never>((_, fallar) => {
      reloj = setTimeout(() => fallar(new Error("La base de datos tardó demasiado")), ESPERA);
    });
    return [...(await Promise.race([conectar().unsafe(texto, valores), tope]))] as T[];
  } catch (error) {
    // Un ERROR es de esa consulta; lo demás, como un proyecto en pausa, es de la conexión.
    const deLaConsulta = error instanceof postgres.PostgresError && error.severity === "ERROR";
    if (!deLaConsulta) descansaHasta = Date.now() + DESCANSO;
    throw error;
  } finally {
    clearTimeout(reloj);
  }
}
