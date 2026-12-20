import type { Idioma } from "@/idiomas/idiomas";
import type { Imagen } from "./imagenes";

export type Recomendacion = {
  id: number;
  nombre: string;
  motivo: string;
  /** Idioma del Motivo, solo si se pidió en uno distinto del de la página. */
  idioma?: Idioma;
  /** Precio, reseñas o avisos de contenido. */
  datos: string[];
  enlace: string;
  imagen: Imagen;
  /** Imagen panorámica. Si falta, el fondo es la portada desenfocada. */
  fondo?: Imagen;
};

export type Grupo = "tienes" | "descubrir";
export type Grupos = Record<Grupo, Recomendacion[]>;

/** Lo que pasó al pedir. `ayuda` reemplaza al texto bajo el campo y `agotado` indica que hoy no puede pedir más. */
export type Respuesta = { ayuda?: string; agotado?: boolean } & ({ estado: "lista"; grupos: Grupos } | { estado: "fallo"; mensaje: string });
