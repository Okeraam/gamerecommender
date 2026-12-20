import { IDIOMAS, type Idioma } from "@/idiomas/idiomas";
import { datosDeJuego } from "@/recomendador/presentar";
import type { Juego } from "@/steam/biblioteca";
import { estadoDeJuego } from "./estado";
import { IMAGENES, paginaEnSteam, portadaHabitual, type Imagen } from "./imagenes";
import type { Grupo, Grupos, Recomendacion } from "./recomendacion";

// Biblioteca y recomendaciones de la Demo. Los juegos son reales; las horas y los motivos son inventados.
// Los precios, de México y de Estados Unidos, y las reseñas son los de Steam en diciembre de 2026.

const HORAS: [id: number, nombre: string, horas: number][] = [
  [413150, "Stardew Valley", 214], [1145360, "Hades", 168], [105600, "Terraria", 131], [1245620, "Elden Ring", 118],
  [427520, "Factorio", 96], [620, "Portal 2", 62], [292030, "The Witcher 3: Wild Hunt", 57], [588650, "Dead Cells", 41],
  [268910, "Cuphead", 33], [391540, "Undertale", 24], [646570, "Slay the Spire", 19], [1426210, "It Takes Two", 14],
  [400, "Portal", 9], [257850, "Hyper Light Drifter", 5], [489830, "Skyrim Special Edition", 1.8], [1091500, "Cyberpunk 2077", 1.5],
  [322330, "Don't Starve Together", 1.2], [1057090, "Ori and the Will of the Wisps", 0.9], [367520, "Hollow Knight", 0.7], [814380, "Sekiro: Shadows Die Twice", 0.4],
  [230410, "Warframe", 0.3], [753640, "Outer Wilds", 0], [632470, "Disco Elysium", 0], [264710, "Subnautica", 0],
  [504230, "Celeste", 0], [261570, "Ori and the Blind Forest", 0], [1174180, "Red Dead Redemption 2", 0], [220, "Half-Life 2", 0],
  [870780, "Control Ultimate Edition", 0], [250760, "Shovel Knight", 0], [582010, "Monster Hunter: World", 0], [774361, "Blasphemous", 0],
  [1794680, "Vampire Survivors", 0], [1868140, "Dave the Diver", 0], [1817070, "Marvel's Spider-Man Remastered", 0], [548430, "Deep Rock Galactic", 0],
];

export const BIBLIOTECA_DE_EJEMPLO: Juego[] = HORAS.map(([id, nombre, horas]) => ({
  id, nombre, minutos: Math.round(horas * 60), enlace: paginaEnSteam(id), imagen: portadaHabitual(id),
}));

/** `carpeta` es la parte de la dirección que Steam cambia al renovar la imagen. No todos los juegos la tienen. */
function fondo(id: number, { carpeta = "", grande = true } = {}): Imagen {
  const base = `${IMAGENES}steam/apps/${id}/${carpeta && `${carpeta}/`}`;
  return { normal: `${base}library_hero.jpg`, ...(grande && { grande: `${base}library_hero_2x.jpg` }) };
}

type DeEjemplo = { id: number; nombre: string; fondo: Imagen; motivo: Record<Idioma, string>; precio?: Record<Idioma, string>; nota: number; avisos?: number[] };
const PARA_ADULTOS = [5];

const ELEGIDAS: Record<Grupo, DeEjemplo[]> = {
  tienes: [
    { id: 753640, nombre: "Outer Wilds", fondo: fondo(753640), nota: 9, motivo: {
      es: "Pasaste 62 horas con los acertijos de Portal 2. Aquí el acertijo es un sistema solar entero, y lo único que avanza es lo que vas descubriendo.",
      en: "You spent 62 hours on Portal 2’s puzzles. Here the puzzle is an entire solar system, and the only thing that moves forward is what you find out." } },
    { id: 367520, nombre: "Hollow Knight", fondo: fondo(367520, { carpeta: "0daf3933d392d7bb7c5a890917e20c917fcc458e" }), nota: 9, motivo: {
      es: "Los jefes de Hades y Cuphead no te asustaron. Este tiene combates igual de exigentes y un mapa enorme que se abre poco a poco.",
      en: "The bosses in Hades and Cuphead didn’t scare you off. This one has fights just as demanding and a huge map that opens up little by little." } },
    { id: 264710, nombre: "Subnautica", fondo: fondo(264710), nota: 9, motivo: {
      es: "En Terraria disfrutaste explorar, reunir recursos y construir. Esto es lo mismo bajo el mar, con bastante más tensión.",
      en: "You enjoyed exploring, gathering and building in Terraria. This is the same thing under the sea, with a lot more tension." } },
    { id: 504230, nombre: "Celeste", fondo: fondo(504230, { grande: false }), nota: 9, motivo: {
      es: "Cuphead te enseñó a fallar y volver a intentarlo. Celeste pide esa misma paciencia, con niveles mucho más breves.",
      en: "Cuphead taught you to fail and try again. Celeste asks for that same patience, with much shorter levels." } },
    { id: 632470, nombre: "Disco Elysium", fondo: fondo(632470, { carpeta: "9f2529fe9210b7f676bc78b323ef05a48e8eda61" }), nota: 8, avisos: PARA_ADULTOS, motivo: {
      es: "Te quedaste 57 horas en The Witcher 3 por sus historias. Aquí no hay combate: todo se resuelve hablando y decidiendo.",
      en: "You stayed in The Witcher 3 for 57 hours because of its stories. There’s no combat here: everything is settled by talking and making choices." } },
  ],
  descubrir: [
    { id: 553420, nombre: "Tunic", fondo: fondo(553420, { grande: false }), nota: 8, precio: { es: "Mex$ 167.49", en: "$14.99" }, motivo: {
      es: "Combina la exploración de Hyper Light Drifter con secretos que se descifran página a página en su propio manual.",
      en: "It pairs the exploration of Hyper Light Drifter with secrets you decipher page by page in the game’s own manual." } },
    { id: 2379780, nombre: "Balatro", fondo: fondo(2379780), nota: 9, precio: { es: "Mex$ 143.19", en: "$11.99" }, motivo: {
      es: "Si Slay the Spire te atrapó 19 horas, aquí armas barajas imposibles con manos de póquer y reglas que vas rompiendo.",
      en: "If Slay the Spire hooked you for 19 hours, here you build impossible decks out of poker hands and rules you get to break." } },
    { id: 972660, nombre: "Spiritfarer", fondo: fondo(972660, { carpeta: "0a02163910003520ba1960251b954878fcc0c5c6" }), nota: 8, precio: { es: "Mex$ 37.99", en: "$2.99" }, avisos: PARA_ADULTOS, motivo: {
      es: "Cuidar, construir y conversar, como en Stardew Valley, pero con una historia sobre aprender a despedirse.",
      en: "Caring, building and talking, like in Stardew Valley, but with a story about learning to say goodbye." } },
    { id: 1092790, nombre: "Inscryption", fondo: fondo(1092790, { grande: false }), nota: 9, precio: { es: "Mex$ 72.50", en: "$4.99" }, motivo: {
      es: "Empieza como un juego de cartas parecido a Slay the Spire y después deja de serlo. Mejor no saber más.",
      en: "It starts out as a card game a bit like Slay the Spire, and then it stops being one. Better not to know more." } },
    { id: 1332010, nombre: "Stray", fondo: fondo(1332010, { carpeta: "7ae44e45f5a81726a84c71a69cf8ab0fc5102c84" }), nota: 9, precio: { es: "Mex$ 172.00", en: "$14.99" }, motivo: {
      es: "Una aventura tranquila de explorar y resolver, para descansar entre partidas de Elden Ring. Además, eres un gato.",
      en: "A calm adventure of exploring and solving, to unwind between Elden Ring sessions. Also, you’re a cat." } },
  ],
};

const minutos = new Map(BIBLIOTECA_DE_EJEMPLO.map((juego) => [juego.id, juego.minutos]));

function enIdioma(lista: DeEjemplo[], idioma: Idioma): Recomendacion[] {
  return lista.map(({ id, nombre, fondo, motivo, precio, nota, avisos = [] }) => {
    const jugado = minutos.get(id);
    const datos = datosDeJuego({ estado: jugado === undefined ? undefined : estadoDeJuego(jugado), precio: precio?.[idioma], nota, avisos }, idioma);
    return { id, nombre, fondo, motivo: motivo[idioma], datos, enlace: paginaEnSteam(id), imagen: portadaHabitual(id) };
  });
}

export const RECOMENDACIONES_DE_EJEMPLO = Object.fromEntries(
  IDIOMAS.map((idioma) => [idioma, { tienes: enIdioma(ELEGIDAS.tienes, idioma), descubrir: enIdioma(ELEGIDAS.descubrir, idioma) }]),
) as Record<Idioma, Grupos>;
