import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ANIMALS,
  resetFoundAnimals,
} from "./Game2";

import background from "../../assets/goat-island/background.webp";
import logo from "../../assets/goat-island/logo.webp";
import boy from "../../assets/boy.webp";

import "../../styles/game2Landing.css";

/**
 * Goat Island landing page.
 * Displays the nine happy animal plates as a preview.
 */
export default function GoatIslandLanding() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");

  function restartGame() {
    resetFoundAnimals();
    setNotice("Progress reset! All nine animals are hungry again.");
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
            <span aria-hidden="true">←</span> Back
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

          {notice && (
            <p className="gi-landing-notice" role="status" aria-live="polite">
              {notice}
            </p>
          )}

          <section
            className="gi-landing-panel"
            aria-label="Goat Island game controls"
          >
            <div className="gi-landing-view gi-landing-view--welcome">
              <div className="gi-landing-plates" aria-label="Nine happy animals">
                {ANIMALS.map((animal) => (
                  <img
                    key={animal.id}
                    className="gi-landing-plate"
                    src={animal.happyPlate}
                    alt={animal.mikmaw}
                    draggable={false}
                  />
                ))}
              </div>

              <button
                className="gi-landing-button gi-landing-button--play"
                type="button"
                onClick={() => navigate("/game2/rabbit")}
              >
                Play
              </button>

              <button
                className="gi-landing-button gi-landing-button--reset"
                type="button"
                onClick={restartGame}
              >
                Restart
              </button>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
