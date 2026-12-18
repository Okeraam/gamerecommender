import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // AGENTS.md ya dice, en español, dónde está la documentación de esta versión.
  // El bloque que `next dev` añade al final se queda: activa los avisos de seguridad.
  agentRules: false,
};

export default nextConfig;
