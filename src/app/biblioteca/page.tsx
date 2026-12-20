import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonIcono } from "@/componentes/BotonIcono/BotonIcono";
import { Cuenta } from "@/componentes/Cuenta/Cuenta";
import { leerHistorial } from "@/datos/consultas";
import { consultasQueQuedan } from "@/datos/uso";
import { textoDeLectura } from "@/juegos/textos";
import { Marco } from "@/pantallas/Marco/Marco";
import { EsperaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/EsperaDeBiblioteca";
import { Recomendaciones } from "@/pantallas/Recomendaciones/Recomendaciones";
import { VistaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/VistaDeBiblioteca";
import { textoDeAyuda } from "@/recomendador/mensajes";
import { presentar } from "@/recomendador/presentar";
import { leerSesion } from "@/sesion/sesion";
import { bibliotecaGuardada, nombreGuardado } from "@/steam/copia";
import { actualizarBiblioteca, descartarJuego, pedirRecomendaciones, salir } from "./acciones";
import { BorrarDatos } from "./BorrarDatos";
import { BotonDeAccion } from "./BotonDeAccion";
import estilos from "./biblioteca.module.css";

export const metadata: Metadata = { title: "Biblioteca", robots: { index: false } };

/** Una Consulta puede tardar casi un minuto. Vale también para las acciones de esta página. */
export const maxDuration = 60;

export default function PaginaDeBiblioteca() {
  return <Suspense fallback={<EsperaDeBiblioteca />}><BibliotecaDelJugador /></Suspense>;
}

async function BibliotecaDelJugador() {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  const [nombre, biblioteca, historial, quedan] = await Promise.all([
    nombreGuardado(steamId), bibliotecaGuardada(steamId), leerHistorial(steamId), consultasQueQuedan(steamId),
  ]);
  const pie = <PieDeSesion nombre={nombre ?? "Tu cuenta de Steam"} />;

  switch (biblioteca.estado) {
    case "lista": {
      const ultima = historial?.consultas[0];
      return (
        <VistaDeBiblioteca
          juegos={biblioteca.juegos}
          pie={pie}
          detalle={<><p>{textoDeLectura(biblioteca.leida)}</p><Releer>Actualizar</Releer></>}
          aviso={biblioteca.antigua ? (
            <Aviso tipo="informa">Steam no responde. Esta es la última copia de tu biblioteca.</Aviso>
          ) : !biblioteca.completa && (
            <Aviso tipo="informa">Steam no dio todos los datos. Puede faltar alguna portada o aparecer algo que no es un juego.</Aviso>
          )}
          final={<BorrarDatos />}
        >
          <h1 className="oculto">Tus juegos y recomendaciones</h1>
          <Recomendaciones
            iniciales={historial && ultima && presentar(ultima.recomendaciones, { juegos: biblioteca.juegos, descartados: historial.descartados, fecha: ultima.fecha })}
            ayuda={textoDeAyuda(quedan)}
            agotado={quedan === 0}
            pedir={pedirRecomendaciones}
            descartar={descartarJuego}
            enEspera={biblioteca.juegos.slice(0, 16).map(({ id, nombre, imagen }) => ({ id, nombre, imagen }))}
          />
        </VistaDeBiblioteca>
      );
    }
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
