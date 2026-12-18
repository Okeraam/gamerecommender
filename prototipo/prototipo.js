"use strict";
// Prototipo sin conexión: los juegos son reales, pero las horas, los motivos y las recomendaciones son inventados.
const juegos = [
  [413150, "Stardew Valley", 214], [1145360, "Hades", 168], [105600, "Terraria", 131], [1245620, "Elden Ring", 118],
  [427520, "Factorio", 96], [620, "Portal 2", 62], [292030, "The Witcher 3: Wild Hunt", 57], [588650, "Dead Cells", 41],
  [268910, "Cuphead", 33], [391540, "Undertale", 24], [646570, "Slay the Spire", 19], [1426210, "It Takes Two", 14],
  [400, "Portal", 9], [257850, "Hyper Light Drifter", 5], [489830, "Skyrim Special Edition", 1.8], [1091500, "Cyberpunk 2077", 1.5],
  [322330, "Don't Starve Together", 1.2], [1057090, "Ori and the Will of the Wisps", .9], [367520, "Hollow Knight", .7], [814380, "Sekiro: Shadows Die Twice", .4],
  [230410, "Warframe", .3], [753640, "Outer Wilds", 0], [632470, "Disco Elysium", 0], [264710, "Subnautica", 0],
  [504230, "Celeste", 0], [261570, "Ori and the Blind Forest", 0], [1174180, "Red Dead Redemption 2", 0], [220, "Half-Life 2", 0],
  [870780, "Control Ultimate Edition", 0], [250760, "Shovel Knight", 0], [582010, "Monster Hunter: World", 0], [774361, "Blasphemous", 0],
  [1794680, "Vampire Survivors", 0], [1868140, "Dave the Diver", 0], [1817070, "Marvel's Spider-Man Remastered", 0], [548430, "Deep Rock Galactic", 0],
].map(([id, nombre, horas]) => ({ id, nombre, horas, estado: horas === 0 ? "sin" : horas < 2 ? "apenas" : "jugado" }));

const recomendaciones = {
  tienes: [
    [753640, "Outer Wilds", "Pasaste 62 horas con los acertijos de Portal 2. Aquí el acertijo es un sistema solar entero, y lo único que avanza es lo que vas descubriendo.", ["Sin jugar", "Reseñas extremadamente positivas"]],
    [367520, "Hollow Knight", "Los jefes de Hades y Cuphead no te asustaron. Este tiene combates igual de exigentes y un mapa enorme que se abre poco a poco.", ["Apenas probado", "Reseñas extremadamente positivas"]],
    [264710, "Subnautica", "En Terraria disfrutaste explorar, reunir recursos y construir. Esto es lo mismo bajo el mar, con bastante más tensión.", ["Sin jugar", "Reseñas extremadamente positivas"]],
    [504230, "Celeste", "Cuphead te enseñó a fallar y volver a intentarlo. Celeste pide esa misma paciencia, con niveles mucho más breves.", ["Sin jugar", "Reseñas extremadamente positivas"]],
    [632470, "Disco Elysium", "Te quedaste 57 horas en The Witcher 3 por sus historias. Aquí no hay combate: todo se resuelve hablando y decidiendo.", ["Sin jugar", "Reseñas muy positivas", "Aviso de Steam: contenido para adultos"]],
  ],
  descubrir: [
    [553420, "Tunic", "Combina la exploración de Hyper Light Drifter con secretos que se descifran página a página en su propio manual.", ["Mex$ 167.49", "Reseñas muy positivas"]],
    [2379780, "Balatro", "Si Slay the Spire te atrapó 19 horas, aquí armas barajas imposibles con manos de póquer y reglas que vas rompiendo.", ["Mex$ 143.19", "Reseñas extremadamente positivas"]],
    [972660, "Spiritfarer", "Cuidar, construir y conversar, como en Stardew Valley, pero con una historia sobre aprender a despedirse.", ["Mex$ 37.99", "Reseñas muy positivas", "Aviso de Steam: contenido para adultos"]],
    [1092790, "Inscryption", "Empieza como un juego de cartas parecido a Slay the Spire y después deja de serlo. Mejor no saber más.", ["Mex$ 72.50", "Reseñas extremadamente positivas"]],
    [1332010, "Stray", "Una aventura tranquila de explorar y resolver, para descansar entre partidas de Elden Ring. Además, eres un gato.", ["Mex$ 172.00", "Reseñas extremadamente positivas"]],
  ],
};

const $ = (s) => document.querySelector(s);
const crear = (etiqueta, props = {}, ...hijos) => { const e = Object.assign(document.createElement(etiqueta), props); e.append(...hijos); return e; };
const horasTexto = (h) => h === 0 ? "Sin jugar" : h < 1 ? `${Math.round(h * 60)} min` : `${h.toLocaleString("es-MX")} h`;

// Biblioteca
const filtros = [["todos", "Todos"], ["jugado", "Jugado"], ["apenas", "Apenas probado"], ["sin", "Sin jugar"]];
const viveza = { sin: 0, apenas: .4, jugado: 1 };
let filtro = "todos";
const portada = (id, props = {}) => crear("span", { className: "portada" }, crear("img", { src: `img/${id}.webp`, alt: "", width: 256, height: 384, decoding: "async", ...props }));

for (const [id, nombre] of filtros) {
  const boton = crear("button", { type: "button", className: "filtro" }, nombre, crear("span", { className: "numero", textContent: id === "todos" ? juegos.length : juegos.filter((j) => j.estado === id).length }));
  boton.dataset.filtro = id;
  boton.addEventListener("click", () => { filtro = id; filtrar(); });
  $(".filtros").append(crear("li", {}, boton));
}
const tarjetas = juegos.map((j, i) => {
  const enlace = crear("a", { className: "juego", href: `https://store.steampowered.com/app/${j.id}`, target: "_blank", rel: "noopener" }, portada(j.id, { loading: i < 12 ? "eager" : "lazy" }),
    crear("span", { className: "nombre", textContent: j.nombre }), crear("span", { className: "horas", textContent: horasTexto(j.horas) }), crear("span", { className: "oculto", textContent: "Abre Steam" }));
  enlace.style.setProperty("--viveza", viveza[j.estado]);
  const li = crear("li", {}, enlace);
  $("#cuadricula").append(li);
  return { j, li };
});
function filtrar() {
  const texto = $("#buscar").value.trim().toLowerCase();
  document.querySelectorAll("[data-filtro]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.filtro === filtro));
  let n = 0;
  for (const { j, li } of tarjetas) {
    const ver = (filtro === "todos" || j.estado === filtro) && j.nombre.toLowerCase().includes(texto);
    li.hidden = !ver; if (ver) n++;
  }
  $("#total").textContent = n; $("#vacio").hidden = n > 0;
}
$("#buscar").addEventListener("input", filtrar);

// Pantalla de bienvenida: la propia biblioteca, de color a gris
$("#muro").append(...juegos.map((j) => { const p = portada(j.id, { loading: "lazy" }); p.style.setProperty("--viveza", viveza[j.estado]); return p; }));

// Recomendaciones
let grupo = "tienes", indice = 0, capa = 0, esperando = false;
const capas = document.querySelectorAll(".fondo-capa");
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function pintarTira() {
  document.querySelectorAll("[data-grupo]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.grupo === grupo));
  $("#tira").replaceChildren(...recomendaciones[grupo].map(([id, nombre], i) => {
    const b = crear("button", { type: "button", className: "ficha" }, portada(id));
    b.setAttribute("aria-label", `${nombre}, ${i + 1} de ${recomendaciones[grupo].length}`);
    b.addEventListener("click", () => elegir(i));
    return crear("li", {}, b);
  }));
}
// El texto llega desde el lado hacia el que se avanza
function entrarTexto(lado) {
  if (quieto()) return;
  [...$("#destacado").children].forEach((e, n) => e.animate([{ opacity: 0, translate: `${lado * 20}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 360, delay: n * 45, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }));
}
// Fondo en dos niveles: primero la versión ligera y, en cuanto llega, la nítida
const nitidas = new Map();
function cargarNitida(id) {
  if (!nitidas.has(id)) { const i = new Image(); i.src = `img/fondos/${id}.avif`; nitidas.set(id, i.decode().then(() => true, () => false)); }
  return nitidas.get(id);
}
function ponerFondo(id) {
  capa = 1 - capa;
  if (id) {
    const c = capas[capa], lista = recomendaciones[grupo], siguiente = lista[lista.findIndex((r) => r[0] === id) + 1];
    c.dataset.juego = id;
    c.style.setProperty("--imagen", `url("img/${id}-fondo.webp")`); c.style.setProperty("--imagen-portada", `url("img/${id}.webp")`);
    cargarNitida(id).then((hay) => {
      if (hay && c.dataset.juego === String(id)) c.style.setProperty("--imagen", `url("img/fondos/${id}.avif")`);
      if (siguiente) cargarNitida(siguiente[0]);
    });
  }
  capas.forEach((c, n) => c.classList.toggle("activa", Boolean(id) && n === capa));
}
function elegir(i, { avisar = true, mover = true } = {}) {
  const lista = recomendaciones[grupo], lado = i < indice ? -1 : 1;
  indice = i;
  const [id, nombre, motivo, datos] = lista[i];
  $("#titulo").textContent = nombre; $("#motivo").textContent = motivo;
  $("#datos").replaceChildren(...datos.map((d) => crear("li", { textContent: d })));
  $("#steam").href = `https://store.steampowered.com/app/${id}`;
  ponerFondo(id);
  const botones = [...$("#tira").querySelectorAll("button")];
  botones.forEach((b, n) => n === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  const tira = $("#tira"), li = botones[i].parentElement;
  tira.scrollTo({ left: li.offsetLeft - tira.offsetLeft - 6 });
  const ant = $("#anterior"), sig = $("#siguiente"), foco = document.activeElement;
  ant.disabled = i === 0; sig.disabled = i === lista.length - 1;
  if (foco === ant && ant.disabled) sig.focus();
  if (foco === sig && sig.disabled) ant.focus();
  if (mover) entrarTexto(lado);
  if (avisar) $("#aviso").textContent = `${nombre}, ${i + 1} de ${lista.length}`;
}
$("#anterior").addEventListener("click", () => elegir(indice - 1));
$("#siguiente").addEventListener("click", () => elegir(indice + 1));
$("#descartar").addEventListener("click", () => elegir((indice + 1) % recomendaciones[grupo].length));
document.querySelectorAll("[data-grupo]").forEach((b) => b.addEventListener("click", () => {
  if (esperando) return;
  grupo = b.dataset.grupo; pintarTira(); indice = 0; elegir(0);
}));

// Espera simulada de unos 3 segundos. En la aplicación durará lo que tarde la IA
async function pedir() {
  if (esperando) return;
  esperando = true;
  const zona = $("#recomendaciones"), boton = $("#recomendar"), fila = $("#espera-fila");
  boton.setAttribute("aria-disabled", "true");
  boton.replaceChildren(crear("span", { className: "giro" }), "Buscando");
  $("#aviso").textContent = "Buscando recomendaciones";
  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
  $("#titulo").textContent = "Buscando tu próximo juego";
  $("#motivo").textContent = "Reviso lo que ya jugaste, lo que tienes pendiente y la tienda de Steam.";
  ponerFondo(null); zona.classList.add("esperando");
  const elegidos = recomendaciones[grupo].map((r) => r[0]);
  const paso = juegos.filter((j) => !elegidos.includes(j.id)).slice(0, 16).map((j) => j.id);
  fila.replaceChildren(...[...paso, ...elegidos].map((id) => portada(id)));
  const recorrido = fila.children[paso.length].offsetLeft - fila.children[0].offsetLeft;
  if (quieto()) { fila.style.translate = `${-recorrido}px 0`; await pausa(2600); }
  else {
    await Promise.race([Promise.all([...fila.querySelectorAll("img")].map((i) => i.decode().catch(() => {}))), pausa(800)]); // portadas listas antes de moverlas
    const desfile = fila.animate([{ translate: "0 0" }, { translate: `${-recorrido}px 0` }], { duration: 3200, easing: "cubic-bezier(.3,.45,.15,1)", fill: "forwards" });
    await Promise.race([desfile.finished, pausa(5000)]); // con la pestaña oculta, la animación no avisa de que terminó
  }
  pintarTira(); zona.classList.remove("esperando");
  fila.getAnimations().forEach((a) => a.cancel()); fila.style.translate = ""; fila.replaceChildren();
  $("#tira").offsetWidth; // deja las portadas en su tamaño inicial para que la elegida crezca
  indice = 0; elegir(0, { avisar: false });
  boton.removeAttribute("aria-disabled"); boton.textContent = "Recomendar";
  $("#aviso").textContent = `Listo: ${recomendaciones[grupo].length} recomendaciones`;
  esperando = false;
}
$("#pedir").addEventListener("submit", (e) => { e.preventDefault(); pedir(); });

// Pantallas. Viven en el enlace, así que el botón Atrás funciona y se puede abrir cualquiera directamente:
// #pantalla=ejemplo&grupo=descubrir&juego=3&fondo=portada
const PANTALLAS = ["bienvenida", "ejemplo", "sesion"];
function abrir(inicio) {
  const enlace = new URLSearchParams(location.hash.slice(1)), pantalla = enlace.get("pantalla");
  document.body.dataset.pantalla = PANTALLAS.includes(pantalla) ? pantalla : PANTALLAS[0];
  document.body.dataset.fondo = enlace.get("fondo") === "portada" ? "portada" : "normal"; // portada: juego sin imagen panorámica
  $("#ajuste-ayuda").textContent = document.body.dataset.pantalla === "ejemplo"
    ? "Este ejemplo ya está preparado: no usa la IA ni gasta consultas."
    : "Responde una IA y puede equivocarse. Te quedan 4 consultas hoy.";
  if (inicio || enlace.has("grupo") || enlace.has("juego")) {
    grupo = enlace.get("grupo") === "descubrir" ? "descubrir" : "tienes";
    pintarTira();
    elegir(Math.min(Math.max(Number(enlace.get("juego")) || 1, 1), recomendaciones[grupo].length) - 1, { avisar: false, mover: false });
  }
  if (!inicio) { scrollTo(0, 0); $(document.body.dataset.pantalla === "bienvenida" ? ".bienvenida" : ".contenido").focus({ preventScroll: true }); }
}
addEventListener("hashchange", () => abrir(false));

filtrar();
abrir(true);
