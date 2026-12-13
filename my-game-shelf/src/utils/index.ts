import type GameInfo from '../models/GameInfo';
import { PLATFORM_CONFIG, getPlatformColor, isSwitch2 } from './platformUtils';

export { PLATFORM_CONFIG, getPlatformColor, isSwitch2 };

/**
 * campos por los que se puede filtrar y su prefijo en la consulta del buscador.
 * el texto libre (sin prefijo) filtra por título.
 */
export const FILTER_PREFIXES = {
    genre: '@genre:',
    platform: '@platform:',
    release: '@release:',
    finished: '@finished:',
    metallic: '@metallic:',
    collector: '@collector:',
} as const;

export type FilterField = keyof typeof FILTER_PREFIXES;

/** nombres de plataforma que se pueden escribir en @platform: */
export const PLATFORM_VALUES = Object.values(PLATFORM_CONFIG).map((config) => config.displayName);

/** lo que se está escribiendo ahora: el texto después del último && */
export function currentToken(query: string): string {
    const parts = query.split('&&');
    return parts[parts.length - 1];
}

/** el campo del filtro con el que empieza el token, o null si es texto libre */
export function tokenField(token: string): FilterField | null {
    const typed = token.trimStart().toLowerCase();
    const field = (Object.keys(FILTER_PREFIXES) as FilterField[]).find((key) =>
        typed.startsWith(FILTER_PREFIXES[key]),
    );
    return field ?? null;
}

/** valores que casan con lo escrito después del prefijo (sugerencias del desplegable) */
export function suggestionsFor(
    token: string,
    values: Partial<Record<FilterField, string[]>>,
): string[] {
    const field = tokenField(token);
    if (!field) {
        return [];
    }
    const list = values[field] ?? [];
    const typed = token.trimStart().slice(FILTER_PREFIXES[field].length).trim().toLowerCase();
    // el valor ya está completo: no hay nada que sugerir
    if (list.some((value) => value.toLowerCase() === typed)) {
        return [];
    }
    return list.filter((value) => value.toLowerCase().startsWith(typed)).sort();
}

/** ¿el juego cumple el filtro de ese campo con ese valor? */
function matchesField(game: GameInfo, field: FilterField, value: string): boolean {
    switch (field) {
        case 'genre':
            return game.genres.some((genre) => genre.toLowerCase() === value);
        case 'platform':
            return (
                game.platform.toLowerCase() === value ||
                PLATFORM_CONFIG[game.platform]?.displayName.toLowerCase() === value
            );
        case 'release':
            // "@release:2022" o "@release:2022-04"
            return game.releaseDate.startsWith(value);
        case 'finished':
            return game.finished === (value === 'true');
        case 'metallic':
            return game.metallic === (value === 'true');
        case 'collector':
            return game.collector === (value === 'true');
    }
}

/**
 * consulta del buscador: "@genre:Action && terr" filtra por TODOS los generos
 * y por TODOS los textos escritos (AND). Cada filtro necesita su prefijo;
 * el texto libre busca en el título.
 */
export function filterGames(games: GameInfo[], query: string): GameInfo[] {
    const titles: string[] = [];
    const filters: { field: FilterField; value: string }[] = [];

    for (const raw of query.split('&&')) {
        const token = raw.trim();
        if (!token) {
            continue;
        }
        const field = tokenField(token);
        if (field) {
            const value = token.slice(FILTER_PREFIXES[field].length).trim().toLowerCase();
            // "@genre:" solo, sin valor, no filtra nada
            if (value) {
                filters.push({ field, value });
            }
        } else {
            titles.push(token.toLowerCase());
        }
    }

    return games.filter(
        (game) =>
            titles.every((text) => game.title.toLowerCase().includes(text)) &&
            filters.every(({ field, value }) => matchesField(game, field, value)),
    );
}