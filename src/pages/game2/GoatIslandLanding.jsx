/**
 * GOAT ISLAND — LANDING PAGE
 *
 * The welcome screen displays saved discoveries as nine progress stars.
 * Play opens the first animal; Restart clears saved progress and plays
 * the reverse star-color animation for users who allow motion.
 *
 * Animal data and storage functions come from Game2.jsx so both screens
 * use the same progress source. The gi-landing-* classes, entrance motion
 * and restart animations are defined in game2Landing.css.
 */

// ============================================================================
// 1. Imports
// React hooks, navigation, shared game data, page artwork and CSS.
// ============================================================================
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Share the gameplay catalogue and progress helpers instead of duplicating them.
import {
  ANIMALS,
  getFoundAnimalIds,
  resetFoundAnimals,
} from "./Game2";

// Screen artwork and the welcome character.
import background from "../../assets/goat-island/background.webp";
import logo from "../../assets/goat-island/logo.webp";
import boy from "../../assets/boy.webp";

// Landing screen layout, interaction styles and animation keyframes.
import "../../styles/game2Landing.css";

// ============================================================================
// 2. Progress star component
// Each star contains a permanent grey silhouette, up to four colored
// sectors and an outline. CSS reads the timing variables for its stagger.
// ============================================================================
function ProgressStar({ filled, index, draining }) {
  // The filled and draining modifiers let CSS choose the color animation.
  return (
    <svg
      className={`gi-landing-star${filled ? " gi-landing-star--filled" : ""}${draining ? " gi-landing-star--draining" : ""}`}
      style={{
        // Stagger grey-star entrances so each begins 45ms after the previous.
        "--gi-pop-delay": `${140 + index * 45}ms`,
        // Begin revealing earned colors after the grey-star entrance.
        "--gi-colour-start": "1150ms",
      }}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      {/* Keep the grey star visible underneath the colored sectors. */}
      <polygon
        points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
        fill="#9e9e9e"
      />
      {/* Color sectors are staggered by 250ms; CSS reverses the order on reset. */}
      {filled && (
        <g>
          <polygon
            className="gi-landing-star-sector"
            points="50,50 17.5,17.5 41.2,28.75 50,4 58.8,28.75 82.5,17.5"
            fill="#fefefe"
            style={{ "--gi-sector-delay": "0ms" }}
          />
          <polygon
            className="gi-landing-star-sector"
            points="50,50 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5"
            fill="#fec701"
            style={{ "--gi-sector-delay": "250ms" }}
          />
          <polygon
            className="gi-landing-star-sector"
            points="50,50 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5"
            fill="#df0113"
            style={{ "--gi-sector-delay": "500ms" }}
          />
          <polygon
            className="gi-landing-star-sector"
            points="50,50 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
            fill="#161615"
            style={{ "--gi-sector-delay": "750ms" }}
          />
        </g>
      )}
      {/* Draw the border above the grey base and all color sectors. */}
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

// ============================================================================
// 3. Main landing page component
// Manage displayed progress, restart state and navigation.
// ============================================================================
export default function GoatIslandLanding() {
  // 3.1. Navigation and progress state
  const navigate = useNavigate();
  // Read saved progress on mount rather than starting from zero each visit.
  const [foundCount, setFoundCount] = useState(() => getFoundAnimalIds().length);
  // Keep the old number of earned stars temporarily during the reset animation.
  const [drainingCount, setDrainingCount] = useState(0);

  // 3.2. Synchronize saved progress when reopening or refocusing the page.
  useEffect(() => {
    function refreshProgress() {
      const count = getFoundAnimalIds().length;
      setFoundCount(count);
      // Stop draining when new positive progress is available.
      if (count > 0) setDrainingCount(0);
    }

    // Storage catches other tabs; pageshow and focus catch returning visitors.
    window.addEventListener("storage", refreshProgress);
    window.addEventListener("pageshow", refreshProgress);
    window.addEventListener("focus", refreshProgress);

    // Remove the listeners on unmount so they do not accumulate across visits.
    return () => {
      window.removeEventListener("storage", refreshProgress);
      window.removeEventListener("pageshow", refreshProgress);
      window.removeEventListener("focus", refreshProgress);
    };
  }, []);

  // 3.3. Restart animation and reset
  // Keep the colored sectors mounted for the 1250ms reverse-color animation.
  useEffect(() => {
    if (!drainingCount) return;
    const timer = window.setTimeout(() => setDrainingCount(0), 1250);
    // Clear the timer if the screen unmounts or the draining count changes.
    return () => window.clearTimeout(timer);
  }, [drainingCount]);

  // Clear persisted discovery IDs as soon as Restart is pressed.
  function restartGame() {
    resetFoundAnimals();
    // Animate previously earned colors only when motion is allowed.
    if (foundCount > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrainingCount(foundCount);
    }
    // Reset the actual score immediately; drainingCount handles the visible transition.
    setFoundCount(0);
  }

  // 3.4. Landing page rendering
  // Background, controls and stars follow the same portrait frame as gameplay.
  return (
    <main className="gi-landing-page">
      <section
        className="gi-landing-phone"
        aria-label="Goat Island landing page"
      >
        {/* Decorative background artwork. */}
        <img
          className="gi-landing-background"
          src={background}
          alt=""
          draggable={false}
        />

        <div className="gi-landing-content">
          {/* Return to the game selection menu. */}
          <button
            className="gi-landing-back"
            type="button"
            onClick={() => navigate("/menu")}
            aria-label="Back to game menu"
          >
            <span aria-hidden="true">←</span> <span lang="mic">Apaja'si</span>
          </button>

          {/* Goat Island title artwork. */}
          <img
            className="gi-landing-logo"
            src={logo}
            alt="Goat Island"
            draggable={false}
          />

          {/* Decorative welcome character; CSS handles the gentle bounce. */}
          <div className="gi-landing-child-wrap" aria-hidden="true">
            <img
              className="gi-landing-child"
              src={boy}
              alt=""
              draggable={false}
            />
          </div>

          {/* Welcome panel contains the title, progress and action buttons. */}
          <section
            className="gi-landing-panel"
            aria-label="Goat Island game controls"
          >
            <div className="gi-landing-view gi-landing-view--welcome">
              <h2 className="gi-landing-welcome-title" lang="mic">Pjila'si</h2>

              {/* Use the catalogue length so the landing page and game agree on the total. */}
              {/* During restart, keep the old colored sectors mounted until they drain. */}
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

              {/* Open the first animal without marking it as newly discovered. */}
              <button
                className="gi-landing-button gi-landing-button--play"
                type="button"
                onClick={() => navigate("/game2/rabbit")}
              >
                Mila'si
              </button>

              {/* Clear all discoveries and return the progress stars to grey. */}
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
