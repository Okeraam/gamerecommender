import type { Imagen } from "./imagenes";

export type Recomendacion = {
  id: number;
  nombre: string;
  motivo: string;
  /** Precio, reseñas o avisos de contenido. */
  datos: string[];
  enlace: string;
  imagen: Imagen;
  /** Imagen panorámica. Si falta, el fondo es la portada desenfocada. */
  fondo?: Imagen;
};

export type Grupo = "tienes" | "descubrir";
export type Grupos = Record<Grupo, Recomendacion[]>;
