import { useLayoutEffect, useRef } from "react";
import type GameInfo from "../../models/GameInfo";
import { PLATFORM_CONFIG } from "../../utils";
import { TEXT } from "../../i18n";
import type { Language } from "../../i18n";

import "./game-details.component.css";

interface GameDetailsProps {
  game: GameInfo;
  language: Language;
}

// ficha del juego seleccionado: descripción y etiquetas
const GameDetails = ({ game, language }: GameDetailsProps) => {
  const panelRef = useRef<HTMLElement>(null);
  const t = TEXT[language];

  // la ficha flota: queda debajo de la repisa si entra en el viewport,
  // si no se superpone a la repisa
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) {
      return;
    }

    const place = () => {
      // alto fraccionario: con offsetHeight (entero) el panel se va 0.2px del piso
      const height = panel.getBoundingClientRect().height;
      const shelf = document.querySelector<HTMLElement>(".shelf-scroll");
      const shelfBottom = shelf?.getBoundingClientRect().bottom ?? 0;
      panel.style.top = `${Math.min(shelfBottom, window.innerHeight - height)}px`;
    };

    place();

    // al cambiar el ancho el alto de la repisa se anima ~600ms: hay que seguirla
    // hasta que se acomode, si no la ficha queda desfasada
    const observer = new ResizeObserver(place);
    observer.observe(panel);
    const shelf = document.querySelector<HTMLElement>(".shelf-scroll");
    if (shelf) {
      observer.observe(shelf);
    }

    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [game]);

  const description = (
    language === "es" ? game.descriptionEs : game.descriptionEn
  ).trim();

  return (
    <aside className="game-details" ref={panelRef} aria-live="polite">
      <div className="game-details-inner">
        <div className="game-details-main">
          <h2 className="game-details-title">{game.title}</h2>
          <p className="game-details-description">
            {description || t.noDescription}
          </p>
          {game.releaseDate && (
            <p className="game-details-release">{t.release} {game.releaseDate}</p>
          )}
          {game.genres.length > 0 && (
            <p className="game-details-genres">{game.genres.join(" · ")}</p>
          )}
        </div>
        <ul className="game-details-tags">
          <li className="game-details-tag">
            {PLATFORM_CONFIG[game.platform]?.displayName ?? game.platform}
          </li>
          <li
            className={`game-details-tag ${
              game.finished ? "game-details-tag--done" : "game-details-tag--pending"
            }`}
          >
            {game.finished ? t.finished : t.notFinished}
          </li>
          {game.metallic && <li className="game-details-tag">{t.metallic}</li>}
          {game.collector && <li className="game-details-tag">{t.collector}</li>}
        </ul>
      </div>
    </aside>
  );
};

export default GameDetails;
