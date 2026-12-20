"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { Boton } from "@/componentes/Boton/Boton";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonIcono } from "@/componentes/BotonIcono/BotonIcono";
import { Campo } from "@/componentes/Campo/Campo";
import { Datos } from "@/componentes/Datos/Datos";
import { Pestana } from "@/componentes/Pestana/Pestana";
import { PortadaDeCarrusel } from "@/componentes/Portada/PortadaDeCarrusel";
import { useTextos } from "@/idiomas/contexto";
import type { Imagen } from "@/juegos/imagenes";
import type { Grupo, Grupos, Respuesta } from "@/juegos/recomendacion";
import { Desfile } from "./Desfile";
import { Fondo } from "./Fondo";
import estilos from "./Recomendaciones.module.css";

const GRUPOS: Grupo[] = ["tienes", "descubrir"];

type Lista = Extract<Respuesta, { estado: "lista" }>;

const NADA: Grupos = { tienes: [], descubrir: [] };

/** Si la sección preferida viene vacía, se empieza por la otra. */
function conJuegos(grupos: Grupos, preferido: Grupo): Grupo {
  const otro = preferido === "tienes" ? "descubrir" : "tienes";
  return grupos[preferido].length === 0 && grupos[otro].length > 0 ? otro : preferido;
}

type Props = {
  /** Las de la última vez. Sin ellas, solo se ve el formulario. */
  iniciales?: Grupos | null;
  /** Texto bajo el campo de Ajuste: quién responde y cuántas consultas quedan. */
  ayuda: string;
  /** Hoy ya no puede pedir más. */
  agotado?: boolean;
  pedir: (ajuste: string) => Promise<Respuesta>;
  /** Recuerda que un juego no interesa. Devuelve si se pudo guardar. */
  descartar?: (id: number) => Promise<boolean>;
  /** Portadas de la Biblioteca que pasan mientras se espera. */
  enEspera: { id: number; nombre: string; imagen: Imagen }[];
};

/** Formulario de Ajuste y carrusel con el juego elegido en grande. Nunca avanza solo. */
export function Recomendaciones({ iniciales, ayuda, agotado = false, pedir, descartar, enEspera }: Props) {
  const t = useTextos().recomendaciones;
  const [grupos, setGrupos] = useState(iniciales ?? NADA);
  const [hay, setHay] = useState(Boolean(iniciales));
  const [grupo, setGrupo] = useState<Grupo>(() => conJuegos(iniciales ?? NADA, "tienes"));
  const [uso, setUso] = useState({ ayuda, agotado });
  const [error, setError] = useState<string>();
  const [sinGuardar, setSinGuardar] = useState<string>();
  const [indice, setIndice] = useState(0);
  const [lado, setLado] = useState<"antes" | "despues">();
  const [espera, setEspera] = useState<"pidiendo" | Lista>();
  const [aviso, setAviso] = useState("");
  const anterior = useRef<HTMLButtonElement>(null);
  const siguiente = useRef<HTMLButtonElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const formulario = useRef<HTMLFormElement>(null);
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
    setAviso(t.posicion(lista[nuevo].nombre, nuevo + 1, lista.length));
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

  function quitar() {
    const quedan = lista.filter((juego) => juego !== elegida);
    flushSync(() => {
      setGrupos({ ...grupos, [grupo]: quedan });
      setIndice(Math.max(0, Math.min(indice, quedan.length - 1)));
      setLado("despues");
      setAviso(t.quitado(elegida.nombre, quedan.length));
    });
    if (quedan.length === 0) titulo.current?.focus();
    setSinGuardar(undefined);
    const { id, nombre } = elegida;
    descartar?.(id).catch(() => false).then((guardado) => { if (!guardado) setSinGuardar(nombre); });
  }

  const contar = (respuesta: Respuesta) =>
    setUso((antes) => ({ ayuda: respuesta.ayuda ?? antes.ayuda, agotado: respuesta.agotado ?? antes.agotado }));

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (espera) return;
    const ajuste = String(new FormData(evento.currentTarget).get("ajuste") ?? "").trim();
    setEspera("pidiendo");
    setError(undefined);
    setSinGuardar(undefined);
    setAviso(t.anunciaBusqueda);
    const respuesta = await pedir(ajuste).catch((): Respuesta => ({ estado: "fallo", mensaje: t.sinConexion }));
    if (respuesta.estado === "fallo") {
      setEspera(undefined);
      setError(respuesta.mensaje);
      setAviso("");
      contar(respuesta);
      return;
    }
    setGrupo(conJuegos(respuesta.grupos, grupo));
    setEspera(respuesta);
  }

  function mostrar(respuesta: Lista) {
    const total = respuesta.grupos[grupo].length;
    const teniaElFoco = formulario.current?.contains(document.activeElement);
    flushSync(() => {
      setGrupos(respuesta.grupos);
      setHay(true);
      setIndice(0);
      setLado(undefined);
      setEspera(undefined);
      contar(respuesta);
    });
    // Sin más consultas, el formulario se desactiva y perdería el foco.
    if (respuesta.agotado && teniaElFoco) titulo.current?.focus();
    setAviso(t.listo(total));
  }

  return (
    <>
      <Fondo juego={elegida} siguiente={lista[indice + 1]} apagado={Boolean(espera)} />
      <form ref={formulario} onSubmit={enviar} aria-label={t.formulario}>
        <Campo
          nombre={t.pregunta}
          name="ajuste"
          placeholder={t.sugerencia}
          maxLength={200}
          ayuda={uso.ayuda}
          error={error}
          disabled={uso.agotado && !espera}
          accion={<Boton type="submit" disabled={uso.agotado && !espera} trabajando={Boolean(espera)}>{espera ? t.buscando : t.pedir}</Boton>}
        />
      </form>

      {(hay || espera) && <section className={estilos.zona} aria-roledescription={t.carrusel} aria-label={t.titulo}>
        <div className={estilos.pestanas} role="group" aria-label={t.tipo}>
          {GRUPOS.map((valor) => (
            <Pestana key={valor} nombre={t[valor]} elegida={grupo === valor} onClick={() => cambiarGrupo(valor)} />
          ))}
        </div>

        <div className={estilos.destacado}>
          {espera ? (
            <>
              <h2 className={estilos.nombre}>{t.esperaTitulo}</h2>
              <p className={estilos.motivo}>{t.espera}</p>
            </>
          ) : elegida ? (
            <>
              <div key={`${grupo}-${elegida.id}`} className={estilos.texto} data-lado={lado}>
                <h2 ref={titulo} tabIndex={-1} className={estilos.nombre}>{elegida.nombre}</h2>
                <p className={estilos.motivo} lang={elegida.idioma}>{elegida.motivo}</p>
                <div className={estilos.datos}><Datos datos={elegida.datos} /></div>
              </div>
              <div className={estilos.acciones}>
                <EnlaceBoton href={elegida.enlace} nuevaPestana>{t.abrirEnSteam}</EnlaceBoton>
                <Boton variante="texto" onClick={quitar}>{t.noMeInteresa}</Boton>
              </div>
            </>
          ) : (
            <>
              <h2 ref={titulo} tabIndex={-1} className={estilos.nombre}>{t.nadaTitulo}</h2>
              <p className={estilos.motivo}>{t.nada}</p>
            </>
          )}
        </div>

        <div className={estilos.carrusel}>
          {espera ? (
            <Desfile
              pasan={enEspera}
              elegidas={espera === "pidiendo" ? undefined : espera.grupos[grupo]}
              alTerminar={() => { if (espera !== "pidiendo") mostrar(espera); }}
            />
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
                  <BotonIcono ref={anterior} icono="anterior" nombre={t.anterior} disabled={indice === 0} onClick={() => avanzar(-1)} />
                  <BotonIcono ref={siguiente} icono="siguiente" nombre={t.siguiente} disabled={indice === lista.length - 1} onClick={() => avanzar(1)} />
                </div>
              )}
            </>
          )}
        </div>
        {sinGuardar && (
          <div className={estilos.aviso}>
            <Aviso tipo="informa">{t.sinGuardar(sinGuardar)}</Aviso>
          </div>
        )}
      </section>}
      <p className="oculto" role="status">{aviso}</p>
    </>
  );
}
