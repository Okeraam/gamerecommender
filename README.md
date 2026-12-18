# Game Recommender

Página donde entras con tu cuenta de Steam, ves tu biblioteca y, si quieres, una IA te recomienda qué jugar: juegos que ya tienes y casi no has tocado, o juegos nuevos que encajan con tus gustos.

**Estado:** diseño definido, prototipo visual listo y componentes de la interfaz programados. Faltan las pantallas, la conexión con Steam y la IA.

## Ver el prototipo

1. Descarga o clona el repositorio.
2. Abre `prototipo/index.html` en tu navegador.

No hay que instalar nada. El prototipo no se conecta a Steam ni a ninguna IA: las horas, los motivos y las recomendaciones son de ejemplo. En `prototipo/componentes.html` están las piezas de la interfaz con todos sus estados.

## Ver los componentes programados

Necesitas Node.js 24.15 o posterior.

```
npm install
npm run dev
```

Después abre `http://localhost:3000`. Están hechos con Next.js, React y TypeScript.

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
- [0004: Claude Haiku 5.5 como IA](docs/adr/0004-claude-haiku-como-ia.md)

## Avisos

Proyecto personal, sin relación con Valve ni con Steam. Las portadas, los fondos y los nombres de los juegos pertenecen a sus respectivos dueños y se usan solo como muestra.
