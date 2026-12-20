import type { NextConfig } from "next";
import { COOKIE_DE_IDIOMA, PREFIERE_INGLES, RUTAS } from "./src/idiomas/idiomas";

const rutas = Object.values(RUTAS);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // AGENTS.md ya dice, en español, dónde está la documentación de esta versión.
  // El bloque que `next dev` añade al final se queda: activa los avisos de seguridad.
  agentRules: false,

  /** Las páginas viven en `app/[idioma]`. El español se ve sin prefijo y el inglés, bajo `/en` y con sus propios nombres. */
  async rewrites() {
    return {
      beforeFiles: rutas.filter(({ es }) => es !== "/").map(({ es, en }) => ({ source: en, destination: `/en${es}` })),
      afterFiles: [
        { source: "/", destination: "/es" },
        { source: "/:resto((?!en(?:/|$)|es(?:/|$)).+)", destination: "/es/:resto" },
      ],
      fallback: [],
    };
  },

  async redirects() {
    return [
      // Cada página tiene una sola dirección en cada idioma.
      { source: "/es", destination: "/", permanent: false },
      { source: "/es/:resto+", destination: "/:resto+", permanent: false },
      ...rutas.filter(({ es }) => es !== "/").map(({ es, en }) => ({ source: `/en${es}`, destination: en, permanent: false })),
      // Manda lo que la persona eligió. Si no ha elegido, el idioma de su navegador.
      ...rutas.flatMap(({ es, en }) => [
        { source: es, destination: en, permanent: false, has: [{ type: "cookie" as const, key: COOKIE_DE_IDIOMA, value: "en" }] },
        {
          source: es,
          destination: en,
          permanent: false,
          has: [{ type: "header" as const, key: "accept-language", value: PREFIERE_INGLES }],
          missing: [{ type: "cookie" as const, key: COOKIE_DE_IDIOMA }],
        },
      ]),
    ];
  },
};

export default nextConfig;
