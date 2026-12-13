import { useLayoutEffect, useRef } from "react";
import type GameInfo from "../../models/GameInfo";
import { computeStats } from "../../utils/stats";
import { TEXT } from "../../i18n";
import type { Language } from "../../i18n";

import "./stats.component.css";

interface StatsProps {
  games: GameInfo[];
  language: Language;
  onClose: () => void;
}

// panel de estadísticas de la colección: terminados y generos
const Stats = ({ games, language, onClose }: StatsProps) => {
  const t = TEXT[language];
  const stats = computeStats(games);
  const maxGenre = stats.genres[0]?.count ?? 0;
  const panelRef = useRef<HTMLElement>(null);
  const percent = (count: number) =>
    stats.total ? (count / stats.total) * 100 : 0;

  // el panel se abre debajo de los filtros: si los tapara no se podría cambiar el idioma
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) {
      return;
    }

    const place = () => {
      const filters = document.querySelector<HTMLElement>(".filters");
      const top = (filters?.getBoundingClientRect().bottom ?? 0) + 8;
      panel.style.top = `${top}px`;
      panel.style.maxHeight = `${window.innerHeight - top - 8}px`;
    };

    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  return (
    <aside className="stats" ref={panelRef} aria-label={t.stats}>
      <div className="stats-head">
        <h2 className="stats-title">{t.stats}</h2>
        <button
          type="button"
          className="stats-close"
          onClick={onClose}
          aria-label={t.statsClose}
        >
          ✕
        </button>
      </div>

      <section className="stats-block">
        <h3 className="stats-block-title">{t.statsProgress}</h3>
        <div
          className="stats-bar"
          role="img"
          aria-label={`${t.statsFinished}: ${stats.finished} · ${t.notFinished}: ${stats.unfinished}`}
        >
          <span className="stats-bar-done" style={{ width: `${percent(stats.finished)}%` }} />
          <span className="stats-bar-pending" style={{ width: `${percent(stats.unfinished)}%` }} />
        </div>
        <ul className="stats-legend">
          <li>
            <span className="stats-dot stats-dot--done" aria-hidden="true" />
            {t.statsFinished} <b>{stats.finished}</b>
          </li>
          <li>
            <span className="stats-dot stats-dot--pending" aria-hidden="true" />
            {t.notFinished} <b>{stats.unfinished}</b>
          </li>
          <li className="stats-total">
            {t.statsTotal} <b>{stats.total}</b>
          </li>
        </ul>
      </section>

      <section className="stats-block stats-block--genres">
        <h3 className="stats-block-title">{t.statsByGenre}</h3>
        <p className="stats-note">{t.statsGenreNote}</p>
        <ul className="stats-genres">
          {stats.genres.map((genre) => (
            <li key={genre.name} className="stats-genre">
              <span className="stats-genre-name">{genre.name}</span>
              <span className="stats-genre-bar" aria-hidden="true">
                <span style={{ width: `${maxGenre ? (genre.count / maxGenre) * 100 : 0}%` }} />
              </span>
              <span className="stats-genre-count">{genre.count}</span>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};

export default Stats;