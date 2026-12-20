import { en } from "./en";
import { es } from "./es";
import type { Idioma } from "./idiomas";

const TEXTOS = { es, en };

export const textosDe = (idioma: Idioma) => TEXTOS[idioma];
