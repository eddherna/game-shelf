import { describe, expect, it } from 'vitest';
import { createGameInfo } from '../models/GameInfo';
import { computeStats } from './stats';

const games = [
    createGameInfo('0-1', 1, 'Hades', '', 'switch', ['Action', 'Roguelike'], true),
    createGameInfo('1-2', 2, 'Terraria', '', 'switch', ['Action', 'Survival'], false),
    createGameInfo('2-3', 3, 'Civilization VI', '', 'switch2', ['Strategy'], false)
];

describe('computeStats', () => {
    it('cuenta los juegos terminados y sin terminar', () => {
        const stats = computeStats(games);
        expect(stats.total).toBe(3);
        expect(stats.finished).toBe(1);
        expect(stats.unfinished).toBe(2);
    });

    it('cuenta cada juego en todos sus generos', () => {
        expect(computeStats(games).genres).toEqual([
            { name: 'Action', count: 2 },
            { name: 'Roguelike', count: 1 },
            { name: 'Strategy', count: 1 },
            { name: 'Survival', count: 1 }
        ]);
    });

    it('ordena los generos por cantidad y, empatados, por nombre', () => {
        const stats = computeStats([
            ...games,
            createGameInfo('3-4', 4, 'Zelda', '', 'switch', ['Adventure', 'Action'], true)
        ]);
        expect(stats.genres[0]).toEqual({ name: 'Action', count: 3 });
        expect(stats.finished).toBe(2);
    });

    it('devuelve ceroes cuando no hay juegos', () => {
        expect(computeStats([])).toEqual({ total: 0, finished: 0, unfinished: 0, genres: [] });
    });
});