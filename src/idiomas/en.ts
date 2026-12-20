import type { es } from "./es";
import { REGION } from "./idiomas";

const formato = new Intl.NumberFormat(REGION.en);
const numero = (n: number) => formato.format(n);

/** Los mismos textos que `es.ts`, en inglés. */
export const en: typeof es = {
  numero,
  descripcion: "Sign in with Steam, see your library and let an AI suggest what to play.",
  enOtraPestana: "(opens in a new tab)",
  entrarConSteam: "Sign in through Steam. This site is not associated with Valve Corp.",

  inicio: {
    titular: "Your next game may already be yours",
    explicacion: "Sign in with Steam, see your whole library and let an AI suggest what to play, from the games you own and the ones you don’t.",
    verEjemplo: "See an example",
    verBiblioteca: "See my library",
    legal: "Personal project, not affiliated with Valve or Steam.",
    queDatosGuarda: "What data it stores",
    detenerPortadas: "Stop the covers",
    moverPortadas: "Move the covers",
    rechazada: "Steam didn’t confirm your sign-in. Try again.",
    sinRespuesta: "Steam isn’t responding. Wait a moment and try again.",
    datosBorrados: "Your data was deleted and you’re signed out.",
  },

  noExiste: {
    titulo: "Page not found",
    encabezado: "This page doesn’t exist",
    explicacion: "The link may be incomplete, or the page may have moved.",
    volver: "Go to the home page",
  },

  ejemplo: {
    titulo: "Example",
    descripcion: "See what a Steam library looks like with recommendations, without signing in.",
    encabezado: "Game Recommender example",
    aviso: "This library is an example.",
    ayuda: "This is just an example.",
  },

  privacidad: {
    titulo: "Privacy",
    descripcion: "What data Game Recommender stores, where, for how long and how to delete it.",
  },

  estados: { "sin-jugar": "Unplayed", "apenas-probado": "Barely played", jugado: "Played" },

  juego: {
    gratis: "Free",
    resenas: ["Overwhelmingly negative", "Very negative", "Negative", "Mostly negative", "Mixed", "Mostly positive", "Positive", "Very positive", "Overwhelmingly positive"]
      .map((resenas) => `${resenas} reviews`),
    avisoDeSteam: (contenido) => `Steam warning: ${contenido.join(" and ")}`,
    violencia: "frequent violence",
    desnudez: "some nudity or sexual content",
    paraAdultos: "mature content",
  },

  biblioteca: {
    titulo: "Library",
    encabezado: "Your games and recommendations",
    leyendo: "Reading your library from Steam…",
    filtrar: "Filter the library",
    todos: "All",
    buscar: "Search your library",
    nadaCoincide: "No games match. Try another name or change the filter.",
    abreSteam: "(opens Steam in a new tab)",
    total: (n) => (n === 1 ? "1 game" : `${numero(n)} games`),
    haceMenosDeUnaHora: "Updated less than an hour ago",
    haceHoras: (n) => `Updated ${n} ${n === 1 ? "hour" : "hours"} ago`,
    haceDias: (n) => `Updated ${numero(n)} days ago`,
    actualizar: "Refresh",
    reintentar: "Try again",
    releyendo: "Reading",
    cuentaSinNombre: "Your Steam account",
    salir: "Sign out",
    copiaAntigua: "Steam isn’t responding. This is the last copy of your library.",
    incompleta: "Steam didn’t send all the data. Some covers may be missing, or something that isn’t a game may show up.",
    privada: "Steam won’t show your games. In your profile’s privacy settings, make your profile and game details public, then try again.",
    abrirPrivacidad: "Open my Steam privacy settings",
    vacia: "Your Steam account doesn’t have any games yet. In the meantime, you can try the page with an example library.",
    sinRespuesta: "Steam isn’t responding. Wait a moment and try again.",
    falloNuestro: "The page couldn’t connect to Steam. The problem is on our side, not with your account.",
  },

  borrar: {
    boton: "Delete my data",
    pregunta: "Delete your data?",
    explicacion: "This deletes everything this page stores about you and signs you out on all your devices. It can’t be undone. The only thing kept, until the next day, is how many requests you made today, without storing who you are. Your Steam account and your games don’t change.",
    cancelar: "Cancel",
    borrando: "Deleting",
    fallo: "Your data couldn’t be deleted. It’s still stored. Try again in a few minutes.",
  },

  recomendaciones: {
    titulo: "Recommendations",
    carrusel: "carousel",
    tipo: "Type of recommendation",
    tienes: "Already yours",
    descubrir: "To discover",
    formulario: "Ask for recommendations",
    pregunta: "What would you like to play?",
    sugerencia: "Something short for today",
    pedir: "Recommend",
    buscando: "Searching",
    anunciaBusqueda: "Looking for recommendations",
    esperaTitulo: "Finding your next game",
    espera: "An AI is going through what you’ve played, what’s waiting in your library and the Steam store.",
    abrirEnSteam: "Open in Steam",
    noMeInteresa: "Not interested",
    nadaTitulo: "Nothing left here",
    nada: "Check the other section or ask for new recommendations.",
    anterior: "Previous game",
    siguiente: "Next game",
    posicion: (nombre, posicion, total) => `${nombre}, ${posicion} of ${total}`,
    quitado: (nombre, quedan) => `${nombre} removed. ${quedan} left`,
    listo: (total) => `Done: ${total} ${total === 1 ? "recommendation" : "recommendations"}`,
    sinGuardar: (nombre) => `We couldn’t save that you’re not interested in ${nombre}. It may show up again.`,
    sinConexion: "No response. Check your connection and try again.",
  },

  consultas: {
    quedan: (n) => `You have ${n} ${n === 1 ? "request" : "requests"} left today.`,
    enMenosDeUnaHora: "in less than an hour",
    enHoras: (n) => (n === 1 ? "in 1 hour" : `in about ${n} hours`),
    limite: (cuando) => `You’ve used today’s requests. You can ask again ${cuando}.`,
    agotada: (cuando) => `Today’s free requests have run out for everyone. They’ll be back ${cuando}.`,
    pocosGustos: "You haven’t played enough yet for us to know your taste. Write what you feel like playing and ask again.",
    ajusteSinSentido: "We couldn’t tell what you’d like to play. Try a genre or a similar game; this didn’t use up a request.",
    sinCandidatos: "We couldn’t find games that fit. Try wording it differently; this didn’t use up a request.",
    sinRespuesta: "Your recommendations couldn’t be prepared. Try again in a moment; this didn’t use up a request.",
    sinBiblioteca: "Your library can’t be read right now. Reload the page to see what’s going on.",
  },
};
