import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ANIMALS,
  getFoundAnimalIds,
  resetFoundAnimals,
} from "./Game2";

import background from "../../assets/goat-island/background.webp";
import logo from "../../assets/goat-island/logo.webp";
import boy from "../../assets/boy.webp";

import "../../styles/game2Landing.css";

function ProgressStar({ filled, index, draining }) {
  return (
    <svg
      className={`gi-landing-star${filled ? " gi-landing-star--filled" : ""}${draining ? " gi-landing-star--draining" : ""}`}
      style={{
        "--gi-pop-delay": `${140 + index * 45}ms`,
        "--gi-colour-start": "1150ms",
      }}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <polygon points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75" fill="#9e9e9e" />
      {filled && (
        <g>
          <polygon className="gi-landing-star-sector" points="50,50 17.5,17.5 41.2,28.75 50,4 58.8,28.75 82.5,17.5" fill="#fefefe" style={{ "--gi-sector-delay": "0ms" }} />
          <polygon className="gi-landing-star-sector" points="50,50 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5" fill="#fec701" style={{ "--gi-sector-delay": "250ms" }} />
          <polygon className="gi-landing-star-sector" points="50,50 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5" fill="#df0113" style={{ "--gi-sector-delay": "500ms" }} />
          <polygon className="gi-landing-star-sector" points="50,50 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75" fill="#161615" style={{ "--gi-sector-delay": "750ms" }} />
        </g>
      )}
      <polygon
        points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
        fill="none"
        stroke="#0b0b0b"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function GoatIslandLanding() {
  const navigate = useNavigate();
  const [foundCount, setFoundCount] = useState(() => getFoundAnimalIds().length);
  const [drainingCount, setDrainingCount] = useState(0);

  useEffect(() => {
    function refreshProgress() {
      const count = getFoundAnimalIds().length;
      setFoundCount(count);
      if (count > 0) setDrainingCount(0);
    }
    window.addEventListener("storage", refreshProgress);
    window.addEventListener("pageshow", refreshProgress);
    window.addEventListener("focus", refreshProgress);
    return () => {
      window.removeEventListener("storage", refreshProgress);
      window.removeEventListener("pageshow", refreshProgress);
      window.removeEventListener("focus", refreshProgress);
    };
  }, []);

  useEffect(() => {
    if (!drainingCount) return;
    const timer = window.setTimeout(() => setDrainingCount(0), 1250);
    return () => window.clearTimeout(timer);
  }, [drainingCount]);

  function restartGame() {
    resetFoundAnimals();
    if (foundCount > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrainingCount(foundCount);
    }
    setFoundCount(0);
  }

  return (
    <main className="gi-landing-page">
      <section
        className="gi-landing-phone"
        aria-label="Goat Island landing page"
      >
        <img
          className="gi-landing-background"
          src={background}
          alt=""
          draggable={false}
        />

        <div className="gi-landing-content">
          <button
            className="gi-landing-back"
            type="button"
            onClick={() => navigate("/menu")}
            aria-label="Back to game menu"
          >
            <span aria-hidden="true">←</span> <span lang="mic">Apaja'si</span>
          </button>

          <img
            className="gi-landing-logo"
            src={logo}
            alt="Goat Island"
            draggable={false}
          />

          <div className="gi-landing-child-wrap" aria-hidden="true">
            <img
              className="gi-landing-child"
              src={boy}
              alt=""
              draggable={false}
            />
          </div>


          <section
            className="gi-landing-panel"
            aria-label="Goat Island game controls"
          >
            <div className="gi-landing-view gi-landing-view--welcome">
              <h2 className="gi-landing-welcome-title" lang="mic">Pjila'si</h2>

              <div
                className="gi-landing-stars"
                role="img"
                aria-label={`${foundCount} of ${ANIMALS.length} stars earned`}
              >
                {ANIMALS.map((animal, index) => (
                  <ProgressStar
                    key={animal.id}
                    filled={index < Math.max(foundCount, drainingCount)}
                    draining={index < drainingCount}
                    index={index}
                  />
                ))}
              </div>

              <button
                className="gi-landing-button gi-landing-button--play"
                type="button"
                onClick={() => navigate("/game2/rabbit")}
              >
                Mila'si
              </button>

              <button
                className="gi-landing-button gi-landing-button--reset"
                type="button"
                onClick={restartGame}
              >
                I'li poqtamkiaq
              </button>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
