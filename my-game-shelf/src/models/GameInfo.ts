export default interface GameInfo {
  uid: string;
  id: number;
  title: string;
  image: string;
  platform: string;
  genres: string[];
  finished: boolean;
  descriptionEs: string;
  descriptionEn: string;
  releaseDate: string;
  metallic: boolean;
  collector: boolean;
  playing: boolean;
}

export function createGameInfo(
  uid: string,
  id: number,
  title: string,
  image: string,
  platform: string,
  genres: string[],
  finished: boolean,
  descriptionEs = '',
  descriptionEn = '',
  releaseDate = '',
  metallic = false,
  collector = false,
  playing = false
): GameInfo {
  return {
    uid,
    id,
    title,
    image,
    platform,
    genres,
    finished,
    descriptionEs,
    descriptionEn,
    releaseDate,
    metallic,
    collector,
    playing
  };
}