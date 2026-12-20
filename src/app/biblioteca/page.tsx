import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonIcono } from "@/componentes/BotonIcono/BotonIcono";
import { Cuenta } from "@/componentes/Cuenta/Cuenta";
import { textoDeLectura } from "@/juegos/textos";
import { Marco } from "@/pantallas/Marco/Marco";
import { EsperaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/EsperaDeBiblioteca";
import { VistaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/VistaDeBiblioteca";
import { leerSesion } from "@/sesion/sesion";
import { bibliotecaGuardada, nombreGuardado } from "@/steam/copia";
import { actualizarBiblioteca, salir } from "./acciones";
import { BorrarDatos } from "./BorrarDatos";
import { BotonDeAccion } from "./BotonDeAccion";
import estilos from "./biblioteca.module.css";

export const metadata: Metadata = { title: "Biblioteca", robots: { index: false } };

/** Las recomendaciones irán encima de la Biblioteca cuando exista la IA. Hasta entonces, aquí no se ofrecen. */
export default function PaginaDeBiblioteca() {
  return <Suspense fallback={<EsperaDeBiblioteca />}><BibliotecaDelJugador /></Suspense>;
}

async function BibliotecaDelJugador() {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  const [nombre, biblioteca] = await Promise.all([nombreGuardado(steamId), bibliotecaGuardada(steamId)]);
  const pie = <PieDeSesion nombre={nombre ?? "Tu cuenta de Steam"} />;

  switch (biblioteca.estado) {
    case "lista":
      return (
        <VistaDeBiblioteca
          titulo="h1"
          juegos={biblioteca.juegos}
          pie={pie}
          detalle={<><p>{textoDeLectura(biblioteca.leida)}</p><Releer>Actualizar</Releer></>}
          aviso={biblioteca.antigua ? (
            <Aviso tipo="informa">Steam no responde. Esta es la última copia de tu biblioteca.</Aviso>
          ) : !biblioteca.completa && (
            <Aviso tipo="informa">Steam no dio todos los datos. Puede faltar alguna portada o aparecer algo que no es un juego.</Aviso>
          )}
          final={<BorrarDatos />}
        />
      );
    case "privada":
      return (
        <SinJuegos pie={pie} extra={<EnlaceBoton href="https://steamcommunity.com/my/edit/settings" variante="borde" nuevaPestana>Abrir mi privacidad en Steam</EnlaceBoton>}>
          <Aviso tipo="bloquea" accion={<Releer>Reintentar</Releer>}>
            Steam no deja ver tus juegos. En la privacidad de tu perfil, pon en público tu perfil y los detalles de los juegos, y vuelve a intentarlo.
          </Aviso>
        </SinJuegos>
      );
    case "vacia":
      return (
        <SinJuegos pie={pie} extra={<EnlaceBoton href="/ejemplo" variante="borde">Ver un ejemplo</EnlaceBoton>}>
          <Aviso tipo="informa" accion={<Releer>Reintentar</Releer>}>
            Tu cuenta de Steam todavía no tiene juegos. Mientras tanto, puedes ver la página con una biblioteca de ejemplo.
          </Aviso>
        </SinJuegos>
      );
    case "sin-respuesta":
      return (
        <SinJuegos pie={pie}>
          <Aviso tipo="bloquea" accion={<Releer>Reintentar</Releer>}>Steam no responde. Espera un momento y vuelve a intentarlo.</Aviso>
        </SinJuegos>
      );
  }
}

function PieDeSesion({ nombre }: { nombre: string }) {
  return (
    <div className={estilos.sesion}>
      <div className={estilos.conNombre}><Cuenta nombre={nombre} /></div>
      <div className={estilos.conInicial}><Cuenta nombre={nombre} soloInicial /></div>
      <form action={salir}><BotonIcono type="submit" icono="salir" nombre="Salir" /></form>
    </div>
  );
}

function SinJuegos({ pie, extra, children }: { pie: ReactNode; extra?: ReactNode; children: ReactNode }) {
  return (
    <Marco pie={pie}>
      <h1 className={estilos.titulo}>Biblioteca</h1>
      <div className={estilos.aviso}>{children}{extra}</div>
      <BorrarDatos />
    </Marco>
  );
}

function Releer({ children }: { children: string }) {
  return <form action={actualizarBiblioteca}><BotonDeAccion trabajando="Leyendo">{children}</BotonDeAccion></form>;
}
