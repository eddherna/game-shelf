import { memo, useEffect, useRef, useState } from "react";
import "./game.component.css";
import { getPlatformColor, isSwitch2 } from "../../utils";

interface GameProps {
  uid: string;
  title: string;
  image: string;
  platform: string;
  isOpen: boolean;
  onToggle: (uid: string) => void;
}

// espejean --rotate-speed y --space-speed de game.component.css
export const ROTATE_MS = 50;
export const SPACE_MS = 50;

const GameComponent = memo(
  ({ uid, title, image, platform, isOpen, onToggle }: GameProps) => {
    const [isSpaced, setIsSpaced] = useState(false);
    const [canRotate, setCanRotate] = useState(false);
    const containerElementRef = useRef<HTMLDivElement | null>(null);
    const coverElementRef = useRef<HTMLDivElement | null>(null);
    const normalizedImage = image.trim();
    const [hasCoverImage, setHasCoverImage] = useState(
      normalizedImage.length > 0,
    );

    useEffect(() => {
      setHasCoverImage(normalizedImage.length > 0);
    }, [normalizedImage]);

    useEffect(() => {
      if (!isOpen || !containerElementRef.current) {
        return;
      }

      // el scroll persigue el centro real de la portada mientras gira: es un solo
      // movimiento (el scroll y la apertura a la vez) y no hace falta un segundo
      // centrado al final
      let rafId = 0;
      let stopped = false;
      let speed = 12; // px por frame
      const start = performance.now();
      // escribir scrollLeft cancela el scroll que el usuario está haciendo:
      // en cuanto toca scrollear, el centrado se aparta y se lo dejamanejar
      const yieldToUser = () => {
        stopped = true;
      };
      const userEvents = ["wheel", "touchstart", "pointerdown", "keydown"];
      userEvents.forEach((name) =>
        window.addEventListener(name, yieldToUser, { passive: true }),
      );

      const followOpenCover = () => {
        if (stopped) {
          return;
        }

        const cover = coverElementRef.current;
        const shelf = containerElementRef.current?.closest(".shelf-scroll");
        if (!cover || !(shelf instanceof HTMLElement)) {
          return;
        }

        const coverRect = cover.getBoundingClientRect();
        const shelfRect = shelf.getBoundingClientRect();
        const delta =
          (coverRect.left + coverRect.right - shelfRect.left - shelfRect.right) / 2;
        const elapsed = performance.now() - start;
        if (Math.abs(delta) > 0.5) {
          // scrollear a la derecha mueve la portada a la izquierda
          // el tope sube con la distancia (un juego al final de la lista está a
          // 17000px) y la velocidad acelera de a poco en vez de saltar de golpe
          const cap = Math.max(12, Math.min(400, Math.abs(delta) / 12));
          speed = Math.min(cap, speed + 20);
          const step = Math.max(-speed, Math.min(speed, delta * 0.3));
          shelf.scrollLeft += step;
        }

        // el giro dura 0.5s; si la portada sigue lejos (juego al final de la lista)
        // el viaje sigue un poco más
        if (elapsed < 4000 && (Math.abs(delta) > 0.5 || elapsed < 900)) {
          rafId = window.requestAnimationFrame(followOpenCover);
        }
      };

      rafId = window.requestAnimationFrame(followOpenCover);
      return () => {
        window.cancelAnimationFrame(rafId);
        userEvents.forEach((name) => window.removeEventListener(name, yieldToUser));
      };
    }, [isOpen]);

    useEffect(() => {
      let spacingTimer: ReturnType<typeof setTimeout>;
      let rotationTimer: ReturnType<typeof setTimeout>;

      if (isOpen) {
        setIsSpaced(true);
        rotationTimer = setTimeout(() => {
          setCanRotate(true);
        }, SPACE_MS);
      } else {
        setCanRotate(false);
        spacingTimer = setTimeout(() => {
          setIsSpaced(false);
        }, ROTATE_MS);
      }

      return () => {
        clearTimeout(spacingTimer);
        clearTimeout(rotationTimer);
      };
    }, [isOpen]);

    return (
      <div
        ref={(element) => {
          containerElementRef.current = element;
        }}
        className={`game-container ${isSpaced ? "open-space" : ""} ${
          canRotate ? "rotated" : ""
        }`}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={title}
        onClick={() => {
          if (!isOpen) {
            onToggle(uid);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onToggle(uid);
          }
        }}
      >
        <div className="game-card">
          <div
            className={`spine ${isSwitch2(platform) ? "red-variant" : ""}`}
            style={{ backgroundColor: getPlatformColor(platform) }}
            onClick={() => isOpen ? onToggle(uid) : null}
          >
            <div className="spine-content">
              <div className="spine-platform-icon">
                <div className="icon-svg logo-s1"></div>
                {isSwitch2(platform)
                  ? <div className="spine-platform-badge"></div>
                  : <div className="spine-platform-spacer"></div>}
              </div>
              <div className="spine-text">
                <h2 className="spine-title">{title}</h2>
              </div>
            </div>
          </div>
          <div
            ref={coverElementRef}
            className={`cover ${hasCoverImage ? "" : "cover-no-image"}`}
          >
            {hasCoverImage && (
              <img
                src={normalizedImage}
                alt={title}
                loading="lazy"
                decoding="async"
                draggable={false}
                fetchPriority={isOpen ? "high" : undefined}
                onError={() => {
                  setHasCoverImage(false);
                }}
              />
            )}
            {isOpen && canRotate && (
              <div
                className="open-cover-close-zone"
                onClick={() => {
                  onToggle(uid);
                }}
              />
            )}
          </div>
        </div>
      </div>
    );
  },
);

export default GameComponent;
