// src/App.tsx
import React, {useEffect, useMemo, useState} from "react";
import "./App.css";
import ShelfComponent from "./components/Shelf/shelf.component";
import GameDetails from "./components/GameDetails/game-details.component";
import NavBar from "./components/NavBar/nav-bar.component";
import Stats from "./components/Stats/stats.component";
import gameInfoService from "./service/game-info.service";
import {SearchInputComponent} from "./molecules/SearchInput/search-input.component.tsx";
import {filterGames} from "./utils";
import {TEXT, readLanguage, saveLanguage} from "./i18n";
import type {Language} from "./i18n";


import type Shelf from "./models/Shelf.ts";

const App: React.FC = () => {
    const [openGame, setOpenGame] = useState<string | null>(null);
    // la copia local del CSV pinta la repisa al instante; el fetch refresca en segundo plano
    const [cached] = useState(() => gameInfoService.readCache());
    const [shelf, setShelf] = useState<Shelf>(cached ?? {gamesInfo: [], genres: new Set<string>()});
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(cached ? 'ready' : 'loading');
    const [attempt, setAttempt] = useState(0);
    const [query, setQuery] = useState("");
    // panel de estadísticas de la colección
    const [showStats, setShowStats] = useState(false);
    // idioma de la app (textos y descripciones)
    const [language, setLanguage] = useState<Language>(readLanguage);
    const t = TEXT[language];

    const changeLanguage = (next: Language) => {
        setLanguage(next);
        saveLanguage(next);
    };

    // el idioma del documento va con el de la app (lectores de pantalla y buscadores)
    useEffect(() => {
        document.documentElement.lang = language;
        document
            .querySelector('meta[name="description"]')
            ?.setAttribute("content", t.metaDescription);
    }, [language, t]);

    const visibleGames = useMemo(
        () => filterGames(shelf.gamesInfo, query),
        [shelf.gamesInfo, query]
    );

    // años de lanzamiento presentes en la planilla (sugerencias de @release:)
    const releaseYears = useMemo(
        () => [...new Set(shelf.gamesInfo.map((game) => game.releaseDate.slice(0, 4)).filter(Boolean))].sort(),
        [shelf.gamesInfo]
    );

    // ficha del juego abierto
    const openGameInfo = useMemo(
        () => shelf.gamesInfo.find((game) => game.uid === openGame) ?? null,
        [shelf.gamesInfo, openGame]
    );

    // juego marcado como "playing" en la planilla
    const currentlyPlaying = useMemo(
        () => shelf.gamesInfo.find((game) => game.playing) ?? null,
        [shelf.gamesInfo]
    );

    useEffect(() => {
        const controller = new AbortController();
        // sin timeout una petición colgada deja la pantalla en «Cargando juegos…» para siempre
        const timeout = window.setTimeout(() => controller.abort(), 15_000);
        let active = true;
        gameInfoService.getAll(controller.signal)
            .then((data) => {
                if (!active) return;
                gameInfoService.writeCache(data);
                setShelf(data);
                setStatus('ready');
            })
            .catch(() => {
                // con la copia local ya hay repisa en pantalla: el fallo no tiene que verse
                if (active && !gameInfoService.readCache()) setStatus('error');
            });

        return () => {
            active = false;
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [attempt]);


    return (
        <div className="app">
            <NavBar
                game={currentlyPlaying}
                loading={status === 'loading'}
                onOpen={setOpenGame}
                language={language}
                statsOpen={showStats}
                onToggleStats={() => setShowStats((open) => !open)}
            />

            <div className="filters">
                <SearchInputComponent
                    value={query}
                    genres={shelf.genres}
                    years={releaseYears}
                    onChange={setQuery}
                    language={language}
                ></SearchInputComponent>

                <div className="languageSwitch" role="group" aria-label={t.languageLabel}>
                    <button
                        type="button"
                        className={language === "es" ? "is-active" : ""}
                        aria-pressed={language === "es"}
                        onClick={() => changeLanguage("es")}
                    >
                        ES
                    </button>
                    <button
                        type="button"
                        className={language === "en" ? "is-active" : ""}
                        aria-pressed={language === "en"}
                        onClick={() => changeLanguage("en")}
                    >
                        EN
                    </button>
                </div>
            </div>

            {status === 'loading' ? (
                <p className="app-message" role="status" aria-busy="true">{t.loading}</p>
            ) : status === 'error' ? (
                <p className="app-message" role="alert">
                    {t.loadError}{" "}
                    <button
                        type="button"
                        onClick={() => {
                            setStatus('loading');
                            setAttempt((n) => n + 1);
                        }}
                    >{t.retry}</button>
                </p>
            ) : visibleGames.length === 0 ? (
                <p className="app-message" role="status">{t.noResults}</p>
            ) : (
                <ShelfComponent
                    games={visibleGames}
                    openGame={openGame}
                    onSetOpenGame={setOpenGame}
                />
            )}

            {openGameInfo && <GameDetails game={openGameInfo} language={language} />}
            {showStats && (
                <Stats
                    games={shelf.gamesInfo}
                    language={language}
                    onClose={() => setShowStats(false)}
                />
            )}
        </div>
    );
};

export default App;