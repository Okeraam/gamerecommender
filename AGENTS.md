# Guía para agentes

Índice del proyecto: qué es, dónde está cada cosa y qué reglas seguir. Los detalles viven en los documentos enlazados; aquí solo se resumen.

## El proyecto

Game Recommender es una página donde una persona entra con Steam, ve su biblioteca y, si quiere, una IA le recomienda qué jugar: juegos que ya tiene y casi no ha tocado, y otros que no tiene.

**Estado:** funcionan la entrada con Steam, la lectura de la **Biblioteca** y las pantallas: bienvenida (`/`), **Demo** (`/ejemplo`), **Biblioteca** (`/biblioteca`) y `/privacidad`. Con sesión se piden **Recomendaciones** a la IA, se guardan las últimas y se pueden **Descartar** juegos. Está en español y en inglés (`/en`). Está publicada en https://gamerecommender-one.vercel.app, y cada cambio en `main` se publica solo.

## Dónde está cada cosa

| Ruta | Contenido |
|---|---|
| [README.md](README.md) | Presentación para quien visita el repositorio |
| [GLOSSARY.md](GLOSSARY.md) | Significado de cada término y palabras que se evitan |
| [docs/producto.md](docs/producto.md) | Qué hace la página, qué queda fuera, situaciones especiales y decisiones |
| [docs/arquitectura.md](docs/arquitectura.md) | Piezas, pasos de una consulta, modelo de datos, riesgos y obligaciones con Steam |
| [docs/guia-de-estilos.md](docs/guia-de-estilos.md) | Color, letra, espacio, movimiento, componentes y pantallas |
| [docs/adr/](docs/adr/) | Decisiones importantes y sus motivos, numeradas |
| [src/app/](src/app/) | Páginas, en `[idioma]/`; rutas de entrada (`entrar/`), la limpieza diaria (`tareas/diaria`), `valores.css` con los valores de diseño y `global.css` |
| [src/idiomas/](src/idiomas/) | Todos los textos de la página, en `es.ts` y `en.ts`; las direcciones de cada idioma, en `idiomas.ts`, y cómo leerlos: `servidor.ts` y `contexto.tsx` |
| [src/componentes/](src/componentes/) | Componentes atómicos, uno por carpeta, con su estilo y sus pruebas |
| [src/pantallas/](src/pantallas/) | Partes grandes que comparten las páginas: `Marco` (menú y contenido), `Muro` (portadas en movimiento de la bienvenida), `VistaDeBiblioteca` y `Recomendaciones` |
| [src/juegos/](src/juegos/) | Reglas sobre los juegos: estado, búsqueda, textos, direcciones de imágenes y los datos de la **Demo** en `ejemplo.ts` |
| [src/steam/](src/steam/) | Todo lo que habla con Steam: `entrada.ts`, `biblioteca.ts`, `copia.ts`, que decide cuándo volver a leerla, y `catalogo.ts`, con etiquetas, fichas y búsquedas. Las peticiones pasan por `api.ts` |
| [src/recomendador/](src/recomendador/) | Una **Consulta** de principio a fin en `recomendar.ts`. `candidatos.ts` calcula **Gustos** y **Candidatos**, `ia.ts` pregunta y valida, `cloudflare.ts` es lo único que conoce al proveedor y `presentar.ts` prepara lo que se ve |
| [src/datos/](src/datos/) | Lo único que habla con la base de datos: `base.ts` (conexión), `jugadores.ts`, `bibliotecas.ts`, `consultas.ts` y `uso.ts` (límites de la IA) |
| [base-de-datos/](base-de-datos/) | Cambios de tablas en SQL, numerados. Los aplica `scripts/tablas.mjs` |
| [src/sesion/](src/sesion/) | Cookie de sesión y dirección pública de la página |
| [.env.example](.env.example) | Claves y configuración que necesita el servidor |
| [vercel.json](vercel.json) | Región y hora de la tarea diaria en Vercel |
| [prototipo/](prototipo/) | Muestra visual sin conexión, en HTML, CSS y JavaScript |
| `notas/` | Investigación y pendientes del dueño. Está fuera de Git, así que puede no existir |

## Qué leer según la tarea

| Si vas a... | Lee primero |
|---|---|
| Crear o cambiar un componente | Guía de estilos, "Código" aquí abajo y la página `/componentes` |
| Usar Next.js | La guía de esta versión en `node_modules/next/dist/docs/`: cambia respecto a versiones anteriores |
| Crear o cambiar una pantalla | "Pantallas" en la guía de estilos y "Situaciones especiales" en producto |
| Trabajar con Steam | Arquitectura, [ADR 0001](docs/adr/0001-solo-steam-en-la-primera-version.md) y [ADR 0002](docs/adr/0002-entrar-con-steam.md) |
| Trabajar con las recomendaciones o la IA | Arquitectura, [ADR 0003](docs/adr/0003-la-pagina-busca-candidatos-y-la-ia-elige.md) y [ADR 0005](docs/adr/0005-cloudflare-workers-ai-para-la-muestra.md) |
| Guardar datos | "Modelo de datos" en arquitectura y "Protección de menores" en producto |
| Escribir textos de la página | Glosario, con sus nombres en inglés, "Reglas comunes" en la guía de estilos e "Idiomas" en arquitectura |

## Tecnología decidida

- Next.js con TypeScript, en Vercel.
- Postgres en Supabase, solo desde el servidor.
- Gemma 4 26B en Cloudflare Workers AI, plan gratuito, para las recomendaciones.
- Datos, portadas y precios de Steam.

## Reglas que no se rompen

1. **Claves:** las API keys viven solo en el servidor. Nunca van al navegador ni a Git.
2. **Recomendaciones:** la IA solo elige entre los candidatos que reúne la página. Todo juego que no esté en esa lista se descarta.
3. **Privacidad:** la IA nunca recibe el nombre ni el SteamID del jugador.
4. **Límites:** 5 consultas al día por jugador y, entre todos, la parte gratuita diaria de Cloudflare. Se apartan antes de llamar a la IA.
5. **Menores:** no se recomiendan juegos con contenido sexual explícito y siempre se avisa de que responde una IA.
6. **Steam:** el botón para entrar es el oficial, sin modificar, y la página no aparenta relación con Valve.

## Diseño en breve

- Fondo negro puro e interfaz en blanco y grises. El color es de los juegos; el rojo es solo para errores y borrado.
- Letra DM Sans, esquinas de 6 px y espacios de la escala definida en la guía.
- Las portadas van de gris a color según lo jugado, siempre con las horas debajo.
- La biblioteca es una cuadrícula larga. Solo las recomendaciones usan carrusel, y nunca avanza solo.
- El texto sobre imágenes lleva un velo negro del 66 % como mínimo.
- Todo se puede usar con teclado y respeta la opción de reducir movimiento.

## Código

| Orden | Para qué |
|---|---|
| `npm run dev` | Abrir la página en `http://localhost:3000`. Los componentes están en `/componentes` |
| `npm test` | Pruebas |
| `npm run lint` | Revisión de código |
| `npm run tipos` | Revisión de tipos |
| `npm run build` | Compilar como en producción |
| `npm run tablas` | Aplicar en la base de datos de `.env.local` los cambios de tablas que falten |

Hace falta Node.js 24.15 o posterior y un archivo `.env.local`, copiado de `.env.example`. Sin `STEAM_API_KEY` se puede entrar, pero no ver la **Biblioteca**.

| Componente | Nota |
|---|---|
| `Boton`, `EnlaceBoton` | `Boton` hace algo en la página; `EnlaceBoton` lleva a otro sitio. Comparten las variantes `principal`, `borde`, `borrado` y `texto` |
| `BotonIcono` | Exige un `nombre` para lectores de pantalla |
| `BotonSteam` | Imagen oficial de `public/`, sin procesar |
| `Campo` | Campo de Ajuste. El botón va en `accion` y el error ocupa el lugar de la ayuda |
| `Buscador`, `Filtro`, `Pestana` | Solo muestran lo que reciben; quien los usa guarda lo elegido |
| `PortadaDeBiblioteca`, `PortadaDeCarrusel` | Las dos usan `Portada`, que decide el color y qué hacer si la imagen falla |
| `CambioDeIdioma` | Lleva a la misma página en el otro idioma y recuerda la elección |
| `Logo` | El dibujo del icono de la página. Si cambia, cambia también `icon.svg` |
| `Datos`, `Aviso`, `Cuenta`, `Icono` | Los iconos salen de Lucide; para añadir uno, edita la lista de `Icono` |

- Nombres en español, sin acentos ni eñes en archivos y código.
- Ningún texto va escrito en un componente: se añade a `es.ts` y a `en.ts`. Se lee con `leerTextos()` en el servidor y `useTextos()` en el navegador. Los enlaces internos salen de `ruta()`. Las acciones reciben el idioma como dato y lo comprueban con `comoIdioma`. La excepción es `/componentes`, que es interna y solo está en español.
- Una página nueva se añade a `RUTAS`, en `idiomas.ts`. De ahí salen sus direcciones.
- Los estilos son CSS Modules y toman sus valores de `valores.css`. No se escriben colores ni medidas sueltas si ya hay un valor.
- Los componentes no aceptan `className` ni `style`: el espacio alrededor lo pone quien los coloca.
- El efecto del cursor va dentro de `@media (hover: hover)`, para que no se quede pegado en celular. Lo que se mueve, dentro de `prefers-reduced-motion: no-preference`.
- Un componente nuevo se añade también a `/componentes`.
- Lo que solo debe existir en el servidor empieza con `import "server-only"`, y sus pruebas, con `// @vitest-environment node`.
- `Recomendaciones` no sabe de dónde salen los juegos: recibe los grupos y avisa de lo que se pide. La **Demo** le da datos fijos y **Biblioteca**, los de la IA.
- La cuadrícula oculta los juegos que no coinciden en vez de quitarlos, y no dibuja los que están fuera de la vista. Si la cambias, compruébala con más de mil juegos.
- Si cambia qué datos se guardan o quién los recibe, actualiza `/privacidad`, en sus dos idiomas, y su fecha en el mismo cambio.
- Lo que responde la IA nunca se usa sin pasar por `validar`. Lo que el **Ajuste** pide evitar se quita antes de preguntarle, porque a veces lo elige igual.
- Toda llamada a la IA va entre `apartarConsulta` y `anotarGasto`. Si la **Consulta** falla, se devuelve.
- Para probar contra una base local hace falta un Postgres completo: PGlite mezcla las lecturas simultáneas. En las pruebas, que van de una en una, sí vale.
- Antes de leer la hora o un valor al azar en un componente de servidor, llama a `await io()`.
- Un archivo de `base-de-datos/` ya aplicado no se edita: se añade otro con el siguiente número. Toda tabla nueva lleva RLS activada y sin políticas.
- La página debe funcionar si la base de datos no responde. Las funciones de `src/datos/` no lanzan: devuelven que no se pudo.
- `leerSesion` comprueba que el **Jugador** siga existiendo. No leas la cookie por otro camino.
- Las funciones que leen Steam devuelven lo que pasó (`lista`, `vacia`, `privada`, `sin-respuesta`). Solo lanzan un error si el fallo es nuestro, como una clave que no vale.

## Prototipo

Se abre con doble clic en `prototipo/index.html`. No tiene dependencias ni compilación. Es la referencia visual de las pantallas, no código para reutilizar. Para los componentes manda `src/componentes/`.

| Archivo | Contenido |
|---|---|
| `index.html` | Las tres pantallas: bienvenida, ejemplo y con sesión |
| `componentes.html` | Todos los componentes con sus estados |
| `estilos.css` | Valores de diseño, al inicio, y estilos de los componentes |
| `componentes.css` | Solo ordena la página de componentes |
| `prototipo.js` | Datos de ejemplo, filtros, carrusel, espera y cambio de pantalla |
| `img/` | Portadas, fondos ligeros (`*-fondo.webp`) y fondos nítidos (`fondos/*.avif`) |

El enlace decide qué se ve, lo que ayuda a revisar o capturar una pantalla:

| Parámetro | Valores |
|---|---|
| `pantalla` | `bienvenida`, `ejemplo`, `sesion` |
| `grupo` | `tienes`, `descubrir` |
| `juego` | De `1` a `5` |
| `fondo` | `portada`, para un juego sin imagen panorámica |

Ejemplo: `index.html#pantalla=sesion&grupo=descubrir&juego=3`

Las horas, los motivos y las recomendaciones son inventados.

## Cómo trabajar aquí

- Escribe en español los documentos y los mensajes de commit. La página va en español y en inglés.
- Usa los términos del glosario y evita los que aparecen como `_Avoid_`.
- Si una decisión cambia, actualiza su documento en el mismo cambio.
- Crea un ADR solo si la decisión es difícil de revertir, sorprende sin contexto y descarta alternativas reales. Usa el siguiente número.
- Pregunta al dueño antes de cambiar algo que ya figure como decidido.
- Si mueves o añades archivos, actualiza este índice y mantenlo por debajo de 200 líneas.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
