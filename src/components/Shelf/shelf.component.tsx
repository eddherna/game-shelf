import { useCallback, useEffect, useRef } from "react";
import type { Dispatch, MouseEvent, PointerEvent, SetStateAction } from "react";
import GameComponent, { ROTATE_MS, SPACE_MS } from "../Game/game.component";

import "./shelf.component.css";
import type GameInfo from "../../models/GameInfo";

interface ShelfProps {
  games: GameInfo[];
  openGame: string | null;
  onSetOpenGame: Dispatch<SetStateAction<string | null>>;
}

// cerrar = giro de vuelta + cierre del hueco; el siguiente juego espera a que termine
const CLOSE_MS = ROTATE_MS + SPACE_MS;

const ShelfComponent = ({ games, openGame, onSetOpenGame }: ShelfProps) => {
  const closeUntil = useRef(0);
  const openTimer = useRef<number | null>(null);
  // ref para que handleToggle no cambie de identidad y no re-renderice las 413 cajas
  const openGameRef = useRef(openGame);
  // el scroll horizontal con el mouse no es nativo: hay que arrastrar la repisa
  const dragRef = useRef<{ x: number; scroll: number } | null>(null);
  const draggedRef = useRef(false);

  useEffect(() => {
    openGameRef.current = openGame;
  }, [openGame]);

  useEffect(
    () => () => {
      if (openTimer.current !== null) {
        window.clearTimeout(openTimer.current);
      }
    },
    [],
  );

  const handleToggle = useCallback(
    (uid: string) => {
      if (openTimer.current !== null) {
        window.clearTimeout(openTimer.current);
        openTimer.current = null;
      }

      const now = performance.now();
      const current = openGameRef.current;
      if (current !== null) {
        onSetOpenGame(null);
        closeUntil.current = now + CLOSE_MS;
        if (current === uid) {
          return;
        }
      }

      const wait = closeUntil.current - now;
      if (wait <= 0) {
        onSetOpenGame(uid);
        return;
      }

      openTimer.current = window.setTimeout(() => {
        openTimer.current = null;
        onSetOpenGame(uid);
      }, wait);
    },
    [onSetOpenGame],
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      return; // el touch ya scrollea solo
    }
    dragRef.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft };
    draggedRef.current = false;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    const dx = event.clientX - drag.x;
    if (!draggedRef.current) {
      if (Math.abs(dx) < 4) {
        return;
      }
      draggedRef.current = true;
      // capturar recién cuando arranca el arrastre: si se captura en el pointerdown
      // el click se retargetea y la caja nunca abre
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.currentTarget.scrollLeft = drag.scroll - dx;
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  // arrastrar la repisa no debe abrir una caja al soltar
  const handleClickCapture = (event: MouseEvent) => {
    if (!draggedRef.current) {
      return;
    }
    draggedRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div
      className="shelf-scroll"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClickCapture={handleClickCapture}
    >
      <div className="shelf">
        {games.map((game) => (
          <GameComponent
            key={game.uid}
            uid={game.uid}
            title={game.title}
            image={game.image}
            platform={game.platform}
            isOpen={openGame === game.uid}
            onToggle={handleToggle}
          />
        ))}
      </div>
    </div>
  );
};

export default ShelfComponent;
