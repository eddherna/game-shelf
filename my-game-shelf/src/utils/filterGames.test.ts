import { describe, expect, it } from 'vitest';
import { createGameInfo } from '../models/GameInfo';
import { filterGames } from './index';

const games = [
    createGameInfo('0-1', 1, 'Hades', '', 'switch', ['Action', 'Roguelike'], true, '', '', '2020-09-17', false, false, false),
    createGameInfo('1-2', 2, 'Terraria', '', 'switch', ['Action', 'Survival'], false, '', '', '2011-05-01', true, false, false),
    createGameInfo('2-3', 3, 'Civilization VI', '', 'switch2', ['Turn-Based', 'Strategy'], false, '', '', '2016-10-21', false, true, false)
];

const titles = (list: ReturnType<typeof filterGames>) => list.map((game) => game.title);

describe('filterGames', () => {
    it('devuelve todo cuando la consulta esta vacia', () => {
        expect(titles(filterGames(games, ''))).toEqual(['Hades', 'Terraria', 'Civilization VI']);
    });

    it('filtra por substring del titulo', () => {
        expect(titles(filterGames(games, 'terr'))).toEqual(['Terraria']);
    });

    it('ignora mayusculas y espacios sobrantes en la busqueda', () => {
        expect(titles(filterGames(games, '  HAD '))).toEqual(['Hades']);
    });

    it('filtra por generos con @genre:', () => {
        expect(titles(filterGames(games, '@genre:Action'))).toEqual(['Hades', 'Terraria']);
        expect(titles(filterGames(games, '@genre:action'))).toEqual(['Hades', 'Terraria']);
    });

    it('@genre: sin genero no filtra nada', () => {
        expect(titles(filterGames(games, '@genre:'))).toEqual(['Hades', 'Terraria', 'Civilization VI']);
    });

    it('exige todos los generos de la consulta (AND)', () => {
        expect(titles(filterGames(games, '@genre:Action && @genre:Roguelike'))).toEqual(['Hades']);
    });

    it('combina texto y generos con &&', () => {
        expect(titles(filterGames(games, 'terr && @genre:Action'))).toEqual(['Terraria']);
        expect(titles(filterGames(games, '@genre:Action && had'))).toEqual(['Hades']);
    });

    it('el texto libre busca en el titulo, no en los generos', () => {
        expect(filterGames(games, 'roguelike')).toEqual([]);
    });

    it('filtra por plataforma con @platform: (valor crudo o nombre visible)', () => {
        expect(titles(filterGames(games, '@platform:switch'))).toEqual(['Hades', 'Terraria']);
        expect(titles(filterGames(games, '@platform:switch2'))).toEqual(['Civilization VI']);
        expect(titles(filterGames(games, '@platform:Nintendo Switch 2'))).toEqual(['Civilization VI']);
    });

    it('filtra por año o mes con @release:', () => {
        expect(titles(filterGames(games, '@release:2020'))).toEqual(['Hades']);
        expect(titles(filterGames(games, '@release:2011-05'))).toEqual(['Terraria']);
    });

    it('filtra por los flags con @finished:, @metallic: y @collector:', () => {
        expect(titles(filterGames(games, '@finished:true'))).toEqual(['Hades']);
        expect(titles(filterGames(games, '@finished:false'))).toEqual(['Terraria', 'Civilization VI']);
        expect(titles(filterGames(games, '@metallic:true'))).toEqual(['Terraria']);
        expect(titles(filterGames(games, '@collector:true'))).toEqual(['Civilization VI']);
    });

    it('combina filtros de campos distintos con &&', () => {
        expect(titles(filterGames(games, '@platform:switch && @finished:true'))).toEqual(['Hades']);
        expect(titles(filterGames(games, '@metallic:true && @release:2011'))).toEqual(['Terraria']);
    });

    it('devuelve lista vacia cuando nada coincide', () => {
        expect(filterGames(games, 'zelda')).toEqual([]);
        expect(filterGames(games, '@genre:Action && @genre:Strategy')).toEqual([]);
        expect(filterGames(games, '@platform:switch2 && @finished:true')).toEqual([]);
    });
});