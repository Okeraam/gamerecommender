import type { Juego } from "@/steam/biblioteca";
import { IMAGENES, paginaEnSteam, portadaHabitual, type Imagen } from "./imagenes";
import type { Grupos, Recomendacion } from "./recomendacion";

// Biblioteca y recomendaciones de la Demo. Los juegos son reales; las horas y los motivos son inventados.
// Los precios y las reseñas son los de Steam en diciembre de 2026.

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

const recomendar = (id: number, nombre: string, imagenDeFondo: Imagen, motivo: string, datos: string[]): Recomendacion => ({
  id, nombre, motivo, datos, fondo: imagenDeFondo, enlace: paginaEnSteam(id), imagen: portadaHabitual(id),
});

export const RECOMENDACIONES_DE_EJEMPLO: Grupos = {
  tienes: [
    recomendar(753640, "Outer Wilds", fondo(753640), "Pasaste 62 horas con los acertijos de Portal 2. Aquí el acertijo es un sistema solar entero, y lo único que avanza es lo que vas descubriendo.", ["Sin jugar", "Reseñas extremadamente positivas"]),
    recomendar(367520, "Hollow Knight", fondo(367520, { carpeta: "0daf3933d392d7bb7c5a890917e20c917fcc458e" }), "Los jefes de Hades y Cuphead no te asustaron. Este tiene combates igual de exigentes y un mapa enorme que se abre poco a poco.", ["Apenas probado", "Reseñas extremadamente positivas"]),
    recomendar(264710, "Subnautica", fondo(264710), "En Terraria disfrutaste explorar, reunir recursos y construir. Esto es lo mismo bajo el mar, con bastante más tensión.", ["Sin jugar", "Reseñas extremadamente positivas"]),
    recomendar(504230, "Celeste", fondo(504230, { grande: false }), "Cuphead te enseñó a fallar y volver a intentarlo. Celeste pide esa misma paciencia, con niveles mucho más breves.", ["Sin jugar", "Reseñas extremadamente positivas"]),
    recomendar(632470, "Disco Elysium", fondo(632470, { carpeta: "9f2529fe9210b7f676bc78b323ef05a48e8eda61" }), "Te quedaste 57 horas en The Witcher 3 por sus historias. Aquí no hay combate: todo se resuelve hablando y decidiendo.", ["Sin jugar", "Reseñas muy positivas", "Aviso de Steam: contenido para adultos"]),
  ],
  descubrir: [
    recomendar(553420, "Tunic", fondo(553420, { grande: false }), "Combina la exploración de Hyper Light Drifter con secretos que se descifran página a página en su propio manual.", ["Mex$ 167.49", "Reseñas muy positivas"]),
    recomendar(2379780, "Balatro", fondo(2379780), "Si Slay the Spire te atrapó 19 horas, aquí armas barajas imposibles con manos de póquer y reglas que vas rompiendo.", ["Mex$ 143.19", "Reseñas extremadamente positivas"]),
    recomendar(972660, "Spiritfarer", fondo(972660, { carpeta: "0a02163910003520ba1960251b954878fcc0c5c6" }), "Cuidar, construir y conversar, como en Stardew Valley, pero con una historia sobre aprender a despedirse.", ["Mex$ 37.99", "Reseñas muy positivas", "Aviso de Steam: contenido para adultos"]),
    recomendar(1092790, "Inscryption", fondo(1092790, { grande: false }), "Empieza como un juego de cartas parecido a Slay the Spire y después deja de serlo. Mejor no saber más.", ["Mex$ 72.50", "Reseñas extremadamente positivas"]),
    recomendar(1332010, "Stray", fondo(1332010, { carpeta: "7ae44e45f5a81726a84c71a69cf8ab0fc5102c84" }), "Una aventura tranquila de explorar y resolver, para descansar entre partidas de Elden Ring. Además, eres un gato.", ["Mex$ 172.00", "Reseñas extremadamente positivas"]),
  ],
};
