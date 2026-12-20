import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonSteam } from "@/componentes/BotonSteam/BotonSteam";
import { Portada } from "@/componentes/Portada/Portada";
import { BIBLIOTECA_DE_EJEMPLO } from "@/juegos/ejemplo";
import { estadoDeJuego } from "@/juegos/estado";
import { leerSesion } from "@/sesion/sesion";
import estilos from "./inicio.module.css";

const FALLOS: Record<string, string> = {
  rechazada: "Steam no confirmó la entrada. Vuelve a intentarlo.",
  "sin-respuesta": "Steam no responde. Espera un momento y vuelve a intentarlo.",
};

export default function Bienvenida({ searchParams }: PageProps<"/">) {
  return (
    <main className={estilos.pagina}>
      {/* Una biblioteca entera, de lo más jugado a lo que espera en gris */}
      <div className={estilos.muro} aria-hidden="true">
        {BIBLIOTECA_DE_EJEMPLO.map(({ id, nombre, minutos, imagen }, i) => (
          <Portada key={id} nombre={nombre} imagen={imagen} estado={estadoDeJuego(minutos)} ancho="(max-width: 860px) 25vw, 11vw" inmediata={i < 8} />
        ))}
      </div>
      <p className={estilos.marca}>Game Recommender</p>
      <div className={estilos.texto}>
        <h1>Tu próximo juego quizá ya es tuyo</h1>
        <p className={estilos.motivo}>
          Entra con Steam, mira toda tu biblioteca y deja que una IA te sugiera qué jugar, de lo que ya tienes y de lo que te falta.
        </p>
        <Suspense fallback={<Acciones><BotonSteam href="/entrar" /></Acciones>}>
          <Entrada searchParams={searchParams} />
        </Suspense>
      </div>
      <p className={estilos.legal}>Proyecto personal, sin relación con Valve ni con Steam. <Link href="/privacidad">Qué datos guarda</Link></p>
    </main>
  );
}

function Acciones({ children }: { children: ReactNode }) {
  return <div className={estilos.acciones}>{children}<EnlaceBoton href="/ejemplo" variante="texto">Ver un ejemplo</EnlaceBoton></div>;
}

async function Entrada({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  if (await leerSesion()) return <Acciones><EnlaceBoton href="/biblioteca">Ver mi biblioteca</EnlaceBoton></Acciones>;
  const { entrada, datos } = await searchParams;
  const fallo = typeof entrada === "string" ? FALLOS[entrada] : undefined;
  return (
    <>
      {fallo && <div className={estilos.aviso}><Aviso tipo="bloquea">{fallo}</Aviso></div>}
      {datos === "borrados" && <div className={estilos.aviso}><Aviso tipo="informa">Tus datos se borraron y tu sesión está cerrada.</Aviso></div>}
      <Acciones><BotonSteam href="/entrar" /></Acciones>
    </>
  );
}
