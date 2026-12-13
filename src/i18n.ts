export type Language = "es" | "en";

const LANGUAGE_KEY = "game-shelf:language";

/** idioma de la app: el que eligió el usuario o, si no, el del navegador */
export function readLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === "es" || saved === "en") {
      return saved;
    }
  } catch {
    // sin localStorage (modo privado) se usa el idioma del navegador
  }
  return navigator.language.toLowerCase().startsWith("en") ? "en" : "es";
}

export function saveLanguage(language: Language): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // sin localStorage el idioma solo dura esta sesión
  }
}

/** todos los textos de la app, en los dos idiomas */
export const TEXT = {
  es: {
    loading: "Cargando juegos…",
    loadError: "No se pudieron cargar los juegos.",
    retry: "Reintentar",
    noResults: "Ningún juego coincide con el filtro.",
    currentlyPlaying: "Actualmente jugando:",
    onBreak: "Actualmente me tomo un descanso",
    noDescription: "Sin descripción",
    release: "Lanzamiento:",
    finished: "Terminado",
    notFinished: "Sin terminar",
    metallic: "Metálico",
    collector: "De colección",
    searchLabel:
      "Buscar por título o por filtro (@genre:, @platform:, @release:, @finished:, @metallic:, @collector:)",
    searchPlaceholder: "Busca algo (@genre:, @platform:…)",
    genreListLabel: "Géneros disponibles",
    languageLabel: "Idioma de la app",
    stats: "Estadísticas",
    statsClose: "Cerrar estadísticas",
    statsProgress: "Terminados vs sin terminar",
    statsFinished: "Terminados",
    statsTotal: "Total",
    statsByGenre: "Por género",
    statsGenreNote: "Un juego puede estar en varios géneros",
    metaDescription: "Repisa de mi colección personal de juegos.",
  },
  en: {
    loading: "Loading games…",
    loadError: "The games could not be loaded.",
    retry: "Retry",
    noResults: "No game matches the filter.",
    currentlyPlaying: "Currently playing:",
    onBreak: "Taking a break right now",
    noDescription: "No description",
    release: "Release:",
    finished: "Finished",
    notFinished: "Unfinished",
    metallic: "Metallic",
    collector: "Collector's edition",
    searchLabel:
      "Search by title or by filter (@genre:, @platform:, @release:, @finished:, @metallic:, @collector:)",
    searchPlaceholder: "Search something (@genre:, @platform:…)",
    genreListLabel: "Available genres",
    languageLabel: "App language",
    stats: "Stats",
    statsClose: "Close stats",
    statsProgress: "Finished vs unfinished",
    statsFinished: "Finished",
    statsTotal: "Total",
    statsByGenre: "By genre",
    statsGenreNote: "A game can belong to several genres",
    metaDescription: "A shelf with my personal game collection.",
  },
};