# Game Recommender

Página donde entras con tu cuenta de Steam, ves tu biblioteca y, si quieres, una IA te recomienda qué jugar: juegos que ya tienes y casi no has tocado, o juegos nuevos que encajan con tus gustos.

**Pruébala:** [gamerecommender-one.vercel.app](https://gamerecommender-one.vercel.app). Sin cuenta, puedes ver [el ejemplo](https://gamerecommender-one.vercel.app/ejemplo). También está [en inglés](https://gamerecommender-one.vercel.app/en).

**Estado:** ya se puede entrar con Steam, ver, buscar y filtrar la biblioteca, y pedir recomendaciones a la IA. También hay un ejemplo completo, con recomendaciones ya preparadas, que no pide cuenta.

## Ver el prototipo

1. Descarga o clona el repositorio.
2. Abre `prototipo/index.html` en tu navegador.

No hay que instalar nada. El prototipo no se conecta a Steam ni a ninguna IA: las horas, los motivos y las recomendaciones son de ejemplo. En `prototipo/componentes.html` están las piezas de la interfaz con todos sus estados.

## Abrir la página en tu computadora

Necesitas Node.js 24.15 o posterior y una [API key de Steam](https://steamcommunity.com/dev/apikey).

1. Copia `.env.example` como `.env.local` y rellénalo. El archivo explica cada valor. Sin base de datos o sin Cloudflare se puede ver la biblioteca, pero no pedir recomendaciones.
2. Ejecuta:

   ```
   npm install
   npm run tablas
   npm run dev
   ```

   `npm run tablas` crea las tablas la primera vez. Vuelve a ejecutarlo cuando haya cambios de tablas.

3. Abre `http://localhost:3000` y entra con Steam. Para ver tus juegos, tu perfil y los detalles de los juegos deben ser públicos en Steam.

El ejemplo está en `http://localhost:3000/ejemplo` y los componentes de la interfaz, en `http://localhost:3000/componentes`. Todo está hecho con Next.js, React y TypeScript.

## Documentos

- [Producto](docs/producto.md): qué hace, qué queda fuera y qué decisiones se tomaron.
- [Arquitectura](docs/arquitectura.md): cómo funcionará por dentro, qué datos guarda y qué riesgos tiene.
- [Guía de estilos](docs/guia-de-estilos.md): cómo se ve la página y sus componentes.
- [Glosario](GLOSSARY.md): qué significa cada término del proyecto.
- [Guía para agentes](AGENTS.md): índice del repositorio para asistentes de programación.

### Decisiones

- [0001: Solo Steam en la primera versión](docs/adr/0001-solo-steam-en-la-primera-version.md)
- [0002: Entrar con la cuenta de Steam](docs/adr/0002-entrar-con-steam.md)
- [0003: La página busca los candidatos y la IA elige](docs/adr/0003-la-pagina-busca-candidatos-y-la-ia-elige.md)
- [0004: Claude Haiku 5.5 como IA](docs/adr/0004-claude-haiku-como-ia.md) (reemplazada)
- [0005: Cloudflare Workers AI para la muestra](docs/adr/0005-cloudflare-workers-ai-para-la-muestra.md)

## Avisos

Proyecto personal, sin relación con Valve ni con Steam. Las portadas, los fondos y los nombres de los juegos pertenecen a sus respectivos dueños y se usan solo como muestra.
