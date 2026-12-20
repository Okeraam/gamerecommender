// Aplica, en orden, los archivos de base-de-datos/ que falten. Cada uno entra completo o no entra.
// Uso: npm run tablas
import { readdirSync, readFileSync } from "node:fs";
import postgres from "postgres";

const direccion = process.env.DATABASE_URL;
if (!direccion) throw new Error("Falta DATABASE_URL en .env.local");
const carpeta = new URL("../base-de-datos/", import.meta.url);
const local = ["localhost", "127.0.0.1"].includes(new URL(direccion).hostname);
const sql = postgres(direccion, { prepare: false, max: 1, connect_timeout: 10, ssl: local ? false : "require", onnotice: () => {} });

try {
  await sql.begin(async (tx) => {
    // Si dos personas lo ejecutan a la vez, la segunda espera a la primera.
    await tx`select pg_advisory_xact_lock(7203)`;
    await tx`create table if not exists cambios_de_tablas (archivo text primary key, aplicado timestamptz not null default now())`;
    await tx`alter table cambios_de_tablas enable row level security`;
    const hechos = new Set((await tx`select archivo from cambios_de_tablas`).map((fila) => fila.archivo));
    const faltan = readdirSync(carpeta).filter((archivo) => archivo.endsWith(".sql") && !hechos.has(archivo)).sort();
    for (const archivo of faltan) {
      await tx.unsafe(readFileSync(new URL(archivo, carpeta), "utf8"));
      await tx`insert into cambios_de_tablas (archivo) values (${archivo})`;
      console.log("Aplicado:", archivo);
    }
    if (!faltan.length) console.log("Las tablas ya están al día.");
  });
} finally {
  await sql.end();
}
