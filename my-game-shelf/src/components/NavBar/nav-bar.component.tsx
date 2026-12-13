import type GameInfo from "../../models/GameInfo";
import { TEXT } from "../../i18n";
import type { Language } from "../../i18n";

import "./nav-bar.component.css";

interface NavBarProps {
  game: GameInfo | null;
  loading: boolean;
  onOpen: (uid: string) => void;
  language: Language;
}

// barra superior: nombre de la app y el juego marcado como "playing" en la planilla
const NavBar = ({ game, loading, onOpen, language }: NavBarProps) => {
  const t = TEXT[language];
  return (
    <header className="nav-bar">
      <span className="nav-bar-brand">Shelfie</span>
      <div className="nav-bar-status" aria-live="polite">
        {game ? (
          <button
            type="button"
            className="nav-bar-playing"
            onClick={() => onOpen(game.uid)}
          >
            <span className="nav-bar-dot" aria-hidden="true" />
            <span className="nav-bar-playing-label">{t.currentlyPlaying}</span>
            <span className="nav-bar-playing-title">{game.title}</span>
          </button>
        ) : !loading ? (
          <span className="nav-bar-rest">
            <span className="nav-bar-dot nav-bar-dot--rest" aria-hidden="true" />
            <span className="nav-bar-playing-label">
              {t.onBreak}
            </span>
          </span>
        ) : null}
      </div>
    </header>
  );
};

export default NavBar;
