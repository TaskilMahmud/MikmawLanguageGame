import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import WoodenButton from "../components/WoodenButton";
import backgroundImage from "../assets/background1.webp";

import "../styles/home.css";

const LETTER_STAGGER_WINDOW = 840;

function AnimatedTitleLine({ text, className, fromRight = false }) {
  const characters = Array.from(text);
  const lastIndex = Math.max(characters.length - 1, 1);

  return (
    <span className={className} aria-hidden="true">
      {characters.map((character, index) => {
        const order = fromRight ? characters.length - 1 - index : index;
        const delay = (order / lastIndex) * LETTER_STAGGER_WINDOW;

        return (
          <span
            key={index}
            className="home-title__letter"
            style={{ "--letter-delay": `${delay}ms` }}
          >
            {character === " " ? "\u00a0" : character}
          </span>
        );
      })}
    </span>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [introReady, setIntroReady] = useState(false);

  useEffect(() => {
    let active = true;
    let revealTimer;
    let safetyTimer;
    let frame1;
    let frame2;
    let handleLoad;

    const pageReady = document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((resolve) => {
          handleLoad = resolve;
          window.addEventListener("load", handleLoad, { once: true });
        });

    const image = new Image();
    const backgroundReady = new Promise((resolve) => {
      image.onload = resolve;
      image.onerror = resolve;
      image.src = backgroundImage;
      if (image.complete) resolve();
    }).then(async () => {
      if (typeof image.decode === "function" && image.naturalWidth > 0) {
        try {
          await image.decode();
        } catch {
          // Continue if decoding is unsupported or fails.
        }
      }
    });

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const resourcesReady = Promise.allSettled([pageReady, backgroundReady, fontsReady]);
    const safetyReady = new Promise((resolve) => {
      safetyTimer = window.setTimeout(resolve, 5000);
    });

    Promise.race([resourcesReady, safetyReady]).then(() => {
      if (!active) return;
      window.clearTimeout(safetyTimer);

      // Give the browser a moment to paint the loaded assets before animating.
      revealTimer = window.setTimeout(() => {
        frame1 = window.requestAnimationFrame(() => {
          frame2 = window.requestAnimationFrame(() => {
            if (active) setIntroReady(true);
          });
        });
      }, 180);
    });

    return () => {
      active = false;
      window.clearTimeout(revealTimer);
      window.clearTimeout(safetyTimer);
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
      if (handleLoad) window.removeEventListener("load", handleLoad);
      image.onload = null;
      image.onerror = null;
    };
  }, []);

  return (
    <main
      className={`screen home-screen${introReady ? " home-screen--ready" : ""}`}
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <h1 className="home-title" aria-label="Mi’kmaw Language Games">
        <AnimatedTitleLine
          text="Mi’kmaw"
          className="home-title__first"
          fromRight
        />
        <AnimatedTitleLine
          text="Language Games"
          className="home-title__second"
        />
      </h1>
      <WoodenButton
        className="home-play-button"
        onClick={() => navigate("/menu")}
      >
        Mila'si
      </WoodenButton>
      <p className="home-credit">made by Agile AANTS</p>
    </main>
  );
}
