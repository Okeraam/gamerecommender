import { REGION } from "./idiomas";

const formato = new Intl.NumberFormat(REGION.es);
const numero = (n: number) => formato.format(n);

/** Todos los textos de la página en español, menos la política de privacidad. `en.ts` tiene que tener los mismos. */
export const es = {
  numero,
  descripcion: "Entra con Steam, mira tu biblioteca y deja que una IA te sugiera qué jugar.",
  enOtraPestana: "(en otra pestaña)",
  entrarConSteam: "Entrar con Steam. Este sitio no está asociado con Valve Corp.",

  inicio: {
    titular: "Tu próximo juego quizá ya es tuyo",
    explicacion: "Entra con Steam, mira toda tu biblioteca y deja que una IA te sugiera qué jugar, de lo que ya tienes y de lo que te falta.",
    verEjemplo: "Ver un ejemplo",
    verBiblioteca: "Ver mi biblioteca",
    legal: "Proyecto personal, sin relación con Valve ni con Steam.",
    queDatosGuarda: "Qué datos guarda",
    detenerPortadas: "Detener las portadas",
    moverPortadas: "Mover las portadas",
    rechazada: "Steam no confirmó la entrada. Vuelve a intentarlo.",
    sinRespuesta: "Steam no responde. Espera un momento y vuelve a intentarlo.",
    datosBorrados: "Tus datos se borraron y tu sesión está cerrada.",
  },

  noExiste: {
    titulo: "Página no encontrada",
    encabezado: "Esta página no existe",
    explicacion: "Puede que el enlace esté incompleto o que la página haya cambiado de sitio.",
    volver: "Ir al inicio",
  },

  ejemplo: {
    titulo: "Ejemplo",
    descripcion: "Así se ve una biblioteca de Steam con recomendaciones, sin necesidad de entrar.",
    encabezado: "Ejemplo de Game Recommender",
    aviso: "Esta biblioteca es un ejemplo.",
    ayuda: "Es un ejemplo de prueba.",
  },

  privacidad: {
    titulo: "Privacidad",
    descripcion: "Qué datos guarda Game Recommender, dónde, durante cuánto tiempo y cómo borrarlos.",
  },

  estados: { "sin-jugar": "Sin jugar", "apenas-probado": "Apenas probado", jugado: "Jugado" },

  juego: {
    gratis: "Gratis",
    /** Según la nota de Steam, del 1 al 9. */
    resenas: ["extremadamente negativas", "muy negativas", "negativas", "mayormente negativas", "variadas", "mayormente positivas", "positivas", "muy positivas", "extremadamente positivas"]
      .map((resenas) => `Reseñas ${resenas}`),
    avisoDeSteam: (contenido: string[]) => `Aviso de Steam: ${contenido.join(" y ")}`,
    violencia: "violencia frecuente",
    desnudez: "algo de desnudez o contenido sexual",
    paraAdultos: "contenido para adultos",
  },

  biblioteca: {
    titulo: "Biblioteca",
    encabezado: "Tus juegos y recomendaciones",
    leyendo: "Leyendo tu biblioteca en Steam…",
    filtrar: "Filtrar la biblioteca",
    todos: "Todos",
    buscar: "Buscar en tu biblioteca",
    nadaCoincide: "Ningún juego coincide. Prueba con otro nombre o cambia el filtro.",
    abreSteam: "(abre Steam en otra pestaña)",
    total: (n: number) => (n === 1 ? "1 juego" : `${numero(n)} juegos`),
    haceMenosDeUnaHora: "Actualizada hace menos de una hora",
    haceHoras: (n: number) => `Actualizada hace ${n} ${n === 1 ? "hora" : "horas"}`,
    haceDias: (n: number) => `Actualizada hace ${numero(n)} días`,
    actualizar: "Actualizar",
    reintentar: "Reintentar",
    releyendo: "Leyendo",
    cuentaSinNombre: "Tu cuenta de Steam",
    salir: "Salir",
    copiaAntigua: "Steam no responde. Esta es la última copia de tu biblioteca.",
    incompleta: "Steam no dio todos los datos. Puede faltar alguna portada o aparecer algo que no es un juego.",
    privada: "Steam no deja ver tus juegos. En la privacidad de tu perfil, pon en público tu perfil y los detalles de los juegos, y vuelve a intentarlo.",
    abrirPrivacidad: "Abrir mi privacidad en Steam",
    vacia: "Tu cuenta de Steam todavía no tiene juegos. Mientras tanto, puedes ver la página con una biblioteca de ejemplo.",
    sinRespuesta: "Steam no responde. Espera un momento y vuelve a intentarlo.",
    falloNuestro: "La página no pudo conectarse con Steam por un problema suyo, no de tu cuenta.",
  },

  borrar: {
    boton: "Borrar mis datos",
    pregunta: "¿Borrar tus datos?",
    explicacion: "Se borra todo lo que esta página guarda de ti y se cierra tu sesión en todos tus dispositivos. No se puede deshacer. Solo se conserva, hasta el día siguiente, cuántas consultas hiciste hoy, sin guardar quién eres. Tu cuenta de Steam y tus juegos no cambian.",
    cancelar: "Cancelar",
    borrando: "Borrando",
    fallo: "No se pudieron borrar tus datos. Siguen guardados. Vuelve a intentarlo en unos minutos.",
  },

  recomendaciones: {
    titulo: "Recomendaciones",
    carrusel: "carrusel",
    tipo: "Tipo de recomendación",
    tienes: "Ya lo tienes",
    descubrir: "Por descubrir",
    formulario: "Pedir recomendaciones",
    pregunta: "¿Qué te gustaría jugar?",
    sugerencia: "Algo corto para hoy",
    pedir: "Recomendar",
    buscando: "Buscando",
    anunciaBusqueda: "Buscando recomendaciones",
    esperaTitulo: "Buscando tu próximo juego",
    espera: "Una IA revisa lo que ya jugaste, lo que tienes pendiente y la tienda de Steam.",
    abrirEnSteam: "Abrir en Steam",
    noMeInteresa: "No me interesa",
    nadaTitulo: "Aquí ya no queda nada",
    nada: "Mira la otra sección o pide nuevas recomendaciones.",
    anterior: "Juego anterior",
    siguiente: "Juego siguiente",
    posicion: (nombre: string, posicion: number, total: number) => `${nombre}, ${posicion} de ${total}`,
    quitado: (nombre: string, quedan: number) => `Quitaste ${nombre}. Quedan ${quedan}`,
    listo: (total: number) => `Listo: ${total} ${total === 1 ? "recomendación" : "recomendaciones"}`,
    sinGuardar: (nombre: string) => `No se pudo guardar que ${nombre} no te interesa. Puede volver a aparecer.`,
    sinConexion: "No hubo respuesta. Revisa tu conexión y vuelve a intentarlo.",
  },

  consultas: {
    quedan: (n: number) => (n === 1 ? "Te queda 1 consulta hoy." : `Te quedan ${n} consultas hoy.`),
    enMenosDeUnaHora: "en menos de una hora",
    enHoras: (n: number) => (n === 1 ? "en 1 hora" : `en unas ${n} horas`),
    limite: (cuando: string) => `Ya usaste tus consultas de hoy. Podrás pedir más ${cuando}.`,
    agotada: (cuando: string) => `Se acabaron las consultas gratis de hoy para todos. Vuelven ${cuando}.`,
    pocosGustos: "Todavía has jugado muy poco para conocer tus gustos. Escribe qué te apetece y vuelve a pedir.",
    ajusteSinSentido: "No entendí qué te gustaría jugar. Prueba con un género o un juego parecido; no gastaste una consulta.",
    sinCandidatos: "No encontré juegos que encajen. Escríbelo de otra forma; no gastaste una consulta.",
    sinRespuesta: "No se pudieron preparar tus recomendaciones. Inténtalo en un momento; no gastaste una consulta.",
    sinBiblioteca: "Ahora no se puede leer tu biblioteca. Recarga la página para ver qué pasa.",
  },
};
