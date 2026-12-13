import type GameInfo from "../models/GameInfo";

export interface GenreCount {
  name: string;
  count: number;
}

export interface CollectionStats {
  total: number;
  finished: number;
  unfinished: number;
  genres: GenreCount[];
}

/** resumen de la colección: terminados y generos (un juego cuenta en todos sus generos) */
export function computeStats(games: GameInfo[]): CollectionStats {
  const counts = new Map<string, number>();
  let finished = 0;

  for (const game of games) {
    if (game.finished) {
      finished++;
    }
    for (const genre of game.genres) {
      counts.set(genre, (counts.get(genre) ?? 0) + 1);
    }
  }

  const genres = [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return {
    total: games.length,
    finished,
    unfinished: games.length - finished,
    genres
  };
}