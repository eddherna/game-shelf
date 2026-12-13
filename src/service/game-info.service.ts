import { parse } from 'csv-parse/browser/esm';
import { createGameInfo } from '../models/GameInfo';
import type GameInfo from '../models/GameInfo';
import type Shelf from '../models/Shelf';

// el CSV es una fuente externa: una columna puede venir vacía o no existir
type CsvRow = Record<string, string | undefined>;

// las URLs viven en el .env (VITE_CSV_URL, VITE_COVERS_CDN)
export const coverUrl = (id: string | undefined): string => {
    const trimmed = id?.trim() ?? '';
    const base = import.meta.env.VITE_COVERS_CDN as string | undefined;
    return /^\d+$/.test(trimmed) && base ? `${base}/${trimmed}.webp` : '';
};

async function getAll(signal?: AbortSignal): Promise<Shelf> {
    const csvUrl = import.meta.env.VITE_CSV_URL as string | undefined;
    if (!csvUrl) {
        throw new Error('Falta VITE_CSV_URL: configurá la URL del CSV en el .env');
    }

    const response = await fetch(csvUrl, { signal });
    if (!response.ok) {
        throw new Error(`No se pudo descargar el CSV (HTTP ${response.status})`);
    }
    const text = await response.text();

    const records = await new Promise<CsvRow[]>((resolve, reject) => {
        parse<CsvRow>(text, { columns: true, skip_empty_lines: true, trim: true }, (err, rows) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(rows);
        });
    });

    const genres = new Set<string>();
    const gamesInfo = records.map((row, index) => {
        const gameGenres = row.genres
            ? row.genres.split(',').map((genre) => genre.trim()).filter(Boolean)
            : [];

        gameGenres.forEach((genre) => genres.add(genre));

        const image = coverUrl(row.id);

        return createGameInfo(
            `${index}-${row.id ?? ''}`,
            Number(row.id),
            row.title ?? '',
            image,
            row.platform ?? '',
            gameGenres,
            row.finished?.toUpperCase() === 'TRUE',
            row.description_es ?? '',
            row.description_en ?? '',
            row.release_date ?? '',
            row.metallic?.toUpperCase() === 'TRUE',
            row.collector?.toUpperCase() === 'TRUE',
            row.playing?.toUpperCase() === 'TRUE'
        );
    });

    gamesInfo.sort((a, b) => a.title.localeCompare(b.title));
    return { gamesInfo, genres };
}

// v2: el CSV cambió (description_es/description_en/release_date), la copia vieja no sirve
const CACHE_KEY = 'game-shelf:games:v2';

// el CSV de Google redirige a una URL con timestamp: el navegador nunca lo cachea.
// lo guardamos nosotros para pintar la repisa al instante y refrescar en segundo plano.
function readCache(): Shelf | null {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) {
            return null;
        }
        const gamesInfo = JSON.parse(raw) as GameInfo[];
        if (!Array.isArray(gamesInfo) || gamesInfo.length === 0) {
            return null;
        }
        const genres = new Set<string>();
        gamesInfo.forEach((game) => game.genres.forEach((genre) => genres.add(genre)));
        return { gamesInfo, genres };
    } catch {
        return null;
    }
}

function writeCache(shelf: Shelf): void {
    try {
        // la copia v1 (con la columna "description") ya no sirve: ocupa espacio al pedo
        localStorage.removeItem('game-shelf:games');
        localStorage.setItem(CACHE_KEY, JSON.stringify(shelf.gamesInfo));
    } catch {
        // sin espacio en localStorage la app sigue funcionando, solo se pierde la copia local
    }
}

const gameInfoService = { getAll, readCache, writeCache };
export default gameInfoService;

