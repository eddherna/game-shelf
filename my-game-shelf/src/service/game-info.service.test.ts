import { afterEach, describe, expect, it, vi } from 'vitest';
import { coverUrl } from './game-info.service';

const CDN = 'https://cdn.test/shelfie/1.0.0';

afterEach(() => {
    vi.unstubAllEnvs();
});

describe('coverUrl', () => {
    it('arma la url del CDN con el id del juego', () => {
        vi.stubEnv('VITE_COVERS_CDN', CDN);
        expect(coverUrl('42')).toBe(`${CDN}/42.webp`);
    });

    it('devuelve vacio si el id no es numerico', () => {
        vi.stubEnv('VITE_COVERS_CDN', CDN);
        expect(coverUrl('abc')).toBe('');
        expect(coverUrl('')).toBe('');
        expect(coverUrl(undefined)).toBe('');
    });

    it('devuelve vacio si no hay CDN configurado', () => {
        vi.stubEnv('VITE_COVERS_CDN', '');
        expect(coverUrl('42')).toBe('');
    });
});
