"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Boton } from "@/componentes/Boton/Boton";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonIcono } from "@/componentes/BotonIcono/BotonIcono";
import { Campo } from "@/componentes/Campo/Campo";
import { Datos } from "@/componentes/Datos/Datos";
import { Pestana } from "@/componentes/Pestana/Pestana";
import { PortadaDeCarrusel } from "@/componentes/Portada/PortadaDeCarrusel";
import type { Imagen } from "@/juegos/imagenes";
import type { Grupo, Grupos } from "@/juegos/recomendacion";
import { Desfile } from "./Desfile";
import { Fondo } from "./Fondo";
import estilos from "./Recomendaciones.module.css";

const GRUPOS: [Grupo, string][] = [["tienes", "Ya lo tienes"], ["descubrir", "Por descubrir"]];

type Props = {
  iniciales: Grupos;
  /** Texto bajo el campo de Ajuste: quién responde y cuántas consultas quedan. */
  ayuda: string;
  pedir: (ajuste: string) => Promise<Grupos>;
  /** Portadas de la Biblioteca que pasan mientras se espera. */
  enEspera: { id: number; nombre: string; imagen: Imagen }[];
};

/** Formulario de Ajuste y carrusel con el juego elegido en grande. Nunca avanza solo. */
export function Recomendaciones({ iniciales, ayuda, pedir, enEspera }: Props) {
  const [grupos, setGrupos] = useState(iniciales);
  const [grupo, setGrupo] = useState<Grupo>("tienes");
  const [indice, setIndice] = useState(0);
  const [lado, setLado] = useState<"antes" | "despues">();
  const [espera, setEspera] = useState<"pidiendo" | Grupos>();
  const [aviso, setAviso] = useState("");
  const anterior = useRef<HTMLButtonElement>(null);
  const siguiente = useRef<HTMLButtonElement>(null);
  const sinNada = useRef<HTMLHeadingElement>(null);
  const tira = useRef<HTMLUListElement>(null);

  const lista = grupos[grupo];
  const elegida = lista[indice];

  // Lleva la elegida al principio de la tira, sin mover la página.
  useEffect(() => {
    const portada = tira.current?.children[indice] as HTMLElement | undefined;
    if (tira.current && portada) tira.current.scrollLeft = portada.offsetLeft - tira.current.offsetLeft - 6;
  }, [indice, grupo]);

  function elegir(nuevo: number) {
    if (nuevo === indice) return;
    setLado(nuevo < indice ? "antes" : "despues");
    setIndice(nuevo);
    setAviso(`${lista[nuevo].nombre}, ${nuevo + 1} de ${lista.length}`);
  }

  function avanzar(paso: 1 | -1) {
    const nuevo = indice + paso;
    flushSync(() => elegir(nuevo));
    // En los extremos, la flecha pulsada se desactiva y perdería el foco.
    if (nuevo === 0) siguiente.current?.focus();
    if (nuevo === lista.length - 1) anterior.current?.focus();
  }

  function cambiarGrupo(nuevo: Grupo) {
    if (nuevo === grupo || espera) return;
    setGrupo(nuevo);
    setIndice(0);
    setLado("despues");
    setAviso("");
  }

  function descartar() {
    const quedan = lista.filter((juego) => juego !== elegida);
    flushSync(() => {
      setGrupos({ ...grupos, [grupo]: quedan });
      setIndice(Math.max(0, Math.min(indice, quedan.length - 1)));
      setLado("despues");
      setAviso(`Quitaste ${elegida.nombre}. Quedan ${quedan.length}`);
    });
    if (quedan.length === 0) sinNada.current?.focus();
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (espera) return;
    const ajuste = String(new FormData(evento.currentTarget).get("ajuste") ?? "").trim();
    setEspera("pidiendo");
    setAviso("Buscando recomendaciones");
    setEspera(await pedir(ajuste));
  }

  function mostrar(nuevos: Grupos) {
    const total = nuevos[grupo].length;
    setGrupos(nuevos);
    setIndice(0);
    setLado(undefined);
    setEspera(undefined);
    setAviso(`Listo: ${total} ${total === 1 ? "recomendación" : "recomendaciones"}`);
  }

  return (
    <>
      <Fondo juego={elegida} siguiente={lista[indice + 1]} apagado={Boolean(espera)} />
      <form onSubmit={enviar} aria-label="Pedir recomendaciones">
        <Campo
          nombre="¿Qué te gustaría jugar?"
          name="ajuste"
          placeholder="Algo corto para hoy"
          maxLength={200}
          ayuda={ayuda}
          accion={<Boton type="submit" trabajando={Boolean(espera)}>{espera ? "Buscando" : "Recomendar"}</Boton>}
        />
      </form>

      <section className={estilos.zona} aria-roledescription="carrusel" aria-label="Recomendaciones">
        <div className={estilos.pestanas} role="group" aria-label="Tipo de recomendación">
          {GRUPOS.map(([valor, nombre]) => (
            <Pestana key={valor} nombre={nombre} elegida={grupo === valor} onClick={() => cambiarGrupo(valor)} />
          ))}
        </div>

        <div className={estilos.destacado}>
          {espera ? (
            <>
              <h2 className={estilos.nombre}>Buscando tu próximo juego</h2>
              <p className={estilos.motivo}>Reviso lo que ya jugaste, lo que tienes pendiente y la tienda de Steam.</p>
            </>
          ) : elegida ? (
            <>
              <div key={`${grupo}-${elegida.id}`} className={estilos.texto} data-lado={lado}>
                <h2 className={estilos.nombre}>{elegida.nombre}</h2>
                <p className={estilos.motivo}>{elegida.motivo}</p>
                <div className={estilos.datos}><Datos datos={elegida.datos} /></div>
              </div>
              <div className={estilos.acciones}>
                <EnlaceBoton href={elegida.enlace} nuevaPestana>Abrir en Steam</EnlaceBoton>
                <Boton variante="texto" onClick={descartar}>No me interesa</Boton>
              </div>
            </>
          ) : (
            <>
              <h2 ref={sinNada} tabIndex={-1} className={estilos.nombre}>Aquí ya no queda nada</h2>
              <p className={estilos.motivo}>Mira la otra sección o pide nuevas recomendaciones.</p>
            </>
          )}
        </div>

        <div className={estilos.carrusel}>
          {espera ? (
            espera !== "pidiendo" && <Desfile pasan={enEspera} elegidas={espera[grupo]} alTerminar={() => mostrar(espera)} />
          ) : (
            <>
              <ul ref={tira} className={estilos.tira}>
                {lista.map((juego, i) => (
                  <li key={juego.id}>
                    <PortadaDeCarrusel
                      nombre={juego.nombre}
                      imagen={juego.imagen}
                      posicion={i + 1}
                      total={lista.length}
                      elegida={i === indice}
                      onClick={() => elegir(i)}
                    />
                  </li>
                ))}
              </ul>
              {lista.length > 1 && (
                <div className={estilos.flechas}>
                  <BotonIcono ref={anterior} icono="anterior" nombre="Juego anterior" disabled={indice === 0} onClick={() => avanzar(-1)} />
                  <BotonIcono ref={siguiente} icono="siguiente" nombre="Juego siguiente" disabled={indice === lista.length - 1} onClick={() => avanzar(1)} />
                </div>
              )}
            </>
          )}
        </div>
        <p className="oculto" role="status">{aviso}</p>
      </section>
    </>
  );
}
