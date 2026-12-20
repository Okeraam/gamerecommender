import "server-only";
import type { Idioma } from "@/idiomas/idiomas";
import { portadaHabitual, type Imagen } from "@/juegos/imagenes";
import { CONTEXTO, direccionDeImagen, pedir, pedirFichas } from "./api";

/** Lo que hace falta saber de un juego para recomendarlo. */
export type Ficha = {
  id: number;
  nombre: string;
  /** De la más a la menos votada. */
  etiquetas: number[];
  descripcion: string;
  /** `nota` va de 1, lo peor, a 9. */
  resenas?: { texto: string; nota: number; positivas: number; total: number };
  precio?: string;
  gratis: boolean;
  /** Avisos de contenido, con los números de Steam. */
  avisos: number[];
  imagen: Imagen;
  fondo?: Imagen;
};

type FichaDeSteam = {
  id: number;
  success?: number;
  type?: number;
  name?: string;
  is_free?: boolean;
  is_coming_soon?: boolean;
  content_descriptorids?: number[];
  tags?: { tagid: number }[];
  basic_info?: { short_description?: string };
  reviews?: { summary_filtered?: { review_count?: number; percent_positive?: number; review_score?: number; review_score_label?: string } };
  best_purchase_option?: { formatted_final_price?: string };
  assets?: { asset_url_format?: string; library_capsule?: string; library_capsule_2x?: string; library_hero?: string; library_hero_2x?: string };
};

const DATOS = {
  include_tag_count: 20, include_reviews: true, include_basic_info: true, include_release: true, include_all_purchase_options: true, include_assets: true,
};
const POR_BUSQUEDA = 60;

/** Avisos de Steam: 3 es contenido sexual solo para adultos y 4, desnudez o contenido sexual frecuentes. */
const AVISOS_EXPLICITOS = new Set([3, 4]);
const HENTAI = 9130;
/** Desnudos, Hentai, Contenido sexual y Sexual Themes: no se ofrecen para buscar. */
const ETIQUETAS_SEXUALES = new Set([6650, HENTAI, 12095, 40500]);

/** Deja fuera lo que no se puede recomendar: lo que no es un juego, lo que no ha salido y el contenido sexual explícito. */
function convertir(ficha: FichaDeSteam): Ficha | null {
  const etiquetas = (ficha.tags ?? []).map(({ tagid }) => tagid);
  const avisos = ficha.content_descriptorids ?? [];
  if (ficha.success !== 1 || ficha.type !== 0 || ficha.is_coming_soon || !ficha.name || etiquetas.length === 0) return null;
  if (etiquetas.includes(HENTAI) || avisos.some((aviso) => AVISOS_EXPLICITOS.has(aviso))) return null;
  const { asset_url_format: formato, ...archivos } = ficha.assets ?? {};
  const imagen = (normal?: string, grande?: string): Imagen | undefined =>
    formato && normal ? { normal: direccionDeImagen(formato, normal), ...(grande && { grande: direccionDeImagen(formato, grande) }) } : undefined;
  const { review_count: total = 0, percent_positive: positivas = 0, review_score: nota = 0, review_score_label: texto } = ficha.reviews?.summary_filtered ?? {};
  return {
    id: ficha.id,
    nombre: ficha.name,
    etiquetas,
    descripcion: ficha.basic_info?.short_description ?? "",
    resenas: texto && total > 0 ? { texto, nota, positivas, total } : undefined,
    precio: ficha.best_purchase_option?.formatted_final_price,
    gratis: ficha.is_free === true,
    avisos,
    imagen: imagen(archivos.library_capsule, archivos.library_capsule_2x) ?? portadaHabitual(ficha.id),
    fondo: imagen(archivos.library_hero, archivos.library_hero_2x),
  };
}

/** Nombre de cada etiqueta de Steam, salvo las sexuales. Lanza si Steam no responde. */
export async function leerEtiquetas(idioma: Idioma): Promise<Map<number, string>> {
  const { tags = [] } = await pedir<{ tags?: { tagid: number; name: string }[] }>("/IStoreService/GetTagList/v1/", { language: CONTEXTO[idioma].language }, false);
  if (tags.length === 0) throw new Error("Steam no dio ninguna etiqueta");
  return new Map(tags.filter(({ tagid }) => !ETIQUETAS_SEXUALES.has(tagid)).map(({ tagid, name }) => [tagid, name]));
}

/** Fichas de los juegos que se pueden recomendar, o usar para conocer los Gustos. */
export async function leerFichas(ids: number[], idioma: Idioma): Promise<Map<number, Ficha>> {
  const { fichas } = await pedirFichas<FichaDeSteam>(ids, DATOS, idioma);
  return new Map([...fichas.values()].map(convertir).filter((ficha) => ficha !== null).map((ficha) => [ficha.id, ficha]));
}

/** Juegos del Catálogo que tienen todas esas etiquetas. Lanza si Steam no responde. */
export async function buscarPorEtiquetas(etiquetas: number[], idioma: Idioma): Promise<Ficha[]> {
  const pedido = {
    query: {
      start: 0,
      count: POR_BUSQUEDA,
      sort: 10,
      filters: { released_only: true, type_filters: { include_games: true }, tagids_must_match: etiquetas.map((id) => ({ tagids: [String(id)] })) },
    },
    context: CONTEXTO[idioma],
    data_request: DATOS,
  };
  const { store_items = [] } = await pedir<{ store_items?: FichaDeSteam[] }>("/IStoreQueryService/Query/v1/", { input_json: JSON.stringify(pedido) }, false);
  return store_items.map(convertir).filter((ficha) => ficha !== null);
}
