import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // AGENTS.md ya dice, en español, dónde está la documentación de esta versión.
  // El bloque que `next dev` añade al final se queda: activa los avisos de seguridad.
  agentRules: false,
  // Provisional: mientras no existan las pantallas, el inicio lleva a los componentes.
  redirects: () => [{ source: "/", destination: "/componentes", permanent: false }],
};

export default nextConfig;
