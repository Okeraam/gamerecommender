import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { Cuenta } from "@/componentes/Cuenta/Cuenta";
import { PortadaDeBiblioteca } from "@/componentes/Portada/PortadaDeBiblioteca";
import { leerSesion } from "@/sesion/sesion";
import { bibliotecaGuardada, nombreGuardado } from "@/steam/copia";
import { actualizarBiblioteca, salir } from "./acciones";
import { BotonDeAccion } from "./BotonDeAccion";
import estilos from "./biblioteca.module.css";
import { textoDeLectura, textoDeTotal } from "./textos";

export const metadata: Metadata = { title: "Biblioteca", robots: { index: false } };

/** Provisional: comprueba la conexión con Steam. La pantalla con menú, filtros y recomendaciones viene después. */
export default function PaginaDeBiblioteca() {
  return (
    <main className={estilos.pagina}>
      <Suspense fallback={<p role="status">Leyendo tu biblioteca en Steam…</p>}>
        <BibliotecaDelJugador />
      </Suspense>
    </main>
  );
}

async function BibliotecaDelJugador() {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  const [nombre, biblioteca] = await Promise.all([nombreGuardado(steamId), bibliotecaGuardada(steamId)]);

  return (
    <>
      <header className={estilos.cabecera}>
        <Cuenta nombre={nombre ?? "Tu cuenta de Steam"} />
        <form action={salir} className={estilos.accion}><BotonDeAccion trabajando="Saliendo">Salir</BotonDeAccion></form>
      </header>
      <div className={estilos.titulo}>
        <h1>Biblioteca</h1>
        {biblioteca.estado === "lista" && (
          <>
            <p>{textoDeTotal(biblioteca.juegos.length)}</p>
            <p>{textoDeLectura(biblioteca.leida)}</p>
            <div className={estilos.accion}><Releer>Actualizar</Releer></div>
          </>
        )}
      </div>
      <Contenido biblioteca={biblioteca} />
    </>
  );
}

function Contenido({ biblioteca }: { biblioteca: Awaited<ReturnType<typeof bibliotecaGuardada>> }) {
  switch (biblioteca.estado) {
    case "privada":
      return (
        <div className={estilos.aviso}>
          <Aviso tipo="bloquea" accion={<Releer>Reintentar</Releer>}>
            Steam no deja ver tus juegos. En la privacidad de tu perfil, pon en público tu perfil y los detalles de los juegos, y vuelve a intentarlo.
          </Aviso>
          <EnlaceBoton href="https://steamcommunity.com/my/edit/settings" variante="borde" nuevaPestana>Abrir mi privacidad en Steam</EnlaceBoton>
        </div>
      );
    case "vacia":
      return <div className={estilos.aviso}><Aviso tipo="informa" accion={<Releer>Reintentar</Releer>}>Tu cuenta de Steam todavía no tiene juegos.</Aviso></div>;
    case "sin-respuesta":
      return <div className={estilos.aviso}><Aviso tipo="bloquea" accion={<Releer>Reintentar</Releer>}>Steam no responde. Espera un momento y vuelve a intentarlo.</Aviso></div>;
    case "lista":
      return (
        <>
          {!biblioteca.completa && (
            <div className={estilos.aviso}>
              <Aviso tipo="informa">Steam no dio todos los datos. Puede faltar alguna portada o aparecer algo que no es un juego.</Aviso>
            </div>
          )}
          <ul className={estilos.cuadricula}>
            {biblioteca.juegos.map(({ id, ...juego }, i) => (
              <li key={id}><PortadaDeBiblioteca {...juego} inmediata={i < 6} /></li>
            ))}
          </ul>
        </>
      );
  }
}

function Releer({ children }: { children: string }) {
  return <form action={actualizarBiblioteca}><BotonDeAccion trabajando="Leyendo">{children}</BotonDeAccion></form>;
}
