// Idiomas de la página y sus direcciones. También lo lee next.config.ts, así que aquí no se importa nada.

export const IDIOMAS = ["es", "en"] as const;
export type Idioma = (typeof IDIOMAS)[number];

/** Para escribir números y para decirle al navegador qué idioma es. */
export const REGION: Record<Idioma, string> = { es: "es-MX", en: "en-US" };

/** Guarda el idioma que la persona eligió a mano. */
export const COOKIE_DE_IDIOMA = "idioma";

/** El español va sin prefijo. */
export const RUTAS = {
  inicio: { es: "/", en: "/en" },
  ejemplo: { es: "/ejemplo", en: "/en/example" },
  biblioteca: { es: "/biblioteca", en: "/en/library" },
  privacidad: { es: "/privacidad", en: "/en/privacy" },
} satisfies Record<string, Record<Idioma, string>>;
export type Pagina = keyof typeof RUTAS;

export const ruta = (pagina: Pagina, idioma: Idioma): string => RUTAS[pagina][idioma];
export const otroIdioma = (idioma: Idioma): Idioma => (idioma === "es" ? "en" : "es");

/** Lo que llega del navegador no es de fiar: si no se reconoce, español. */
export const comoIdioma = (valor: unknown): Idioma => (valor === "en" ? "en" : "es");

/**
 * Reconoce la cabecera Accept-Language de quien prefiere el inglés. Los navegadores la ordenan por preferencia:
 * basta con que el español no aparezca antes que el inglés. Quien no usa ninguno de los dos ve la página en inglés.
 */
export const PREFIERE_INGLES = String.raw`(?!\*)(?!(?:(?!\ben\b).)*\bes\b).+`;
