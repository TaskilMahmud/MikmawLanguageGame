/**
 * HOME SCREEN
 *
 * Displays the Mi’kmaw Language Games title, the entrance button and team
 * credit. The introductory animation waits for the page, font and background
 * image to become ready, with a timeout so slow assets never stop navigation
 * indefinitely. Movement and styling are defined in home.css.
 */

// ============================================================================
// 1. Imports
// React lifecycle hooks, navigation, shared button, artwork and CSS.
// ============================================================================
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import WoodenButton from "../components/WoodenButton";
import backgroundImage from "../assets/background1.webp";

import "../styles/home.css";

// ============================================================================
// 2. Animated title
// Each line gives CSS an individual animation delay for every character.
// ============================================================================
const LETTER_STAGGER_WINDOW = 840;

// Render each character separately so the first and second title lines can enter in opposite directions.
function AnimatedTitleLine({ text, className, fromRight = false }) {
  // Array.from iterates characters rather than individual UTF-16 code units.
  const characters = Array.from(text);
  // Avoid division by zero when a line contains only one character.
  const lastIndex = Math.max(characters.length - 1, 1);

  return (
    <span className={className} aria-hidden="true">
      {characters.map((character, index) => {
        // Reverse the order for the first line, so its last letter appears first.
        const order = fromRight ? characters.length - 1 - index : index;
        // Spread character start times evenly across the 840ms window.
        const delay = (order / lastIndex) * LETTER_STAGGER_WINDOW;

        return (
          <span
            key={index}
            className="home-title__letter"
            style={{ "--letter-delay": `${delay}ms` }}
          >
            {/* Keep visible spaces between words inside the animated letter spans. */}
            {character === " " ? "\u00a0" : character}
          </span>
        );
      })}
    </span>
  );
}

// ============================================================================
// 3. Main screen
// Manage navigation, asset readiness and the introductory animation.
// ============================================================================
export default function Home() {
  const navigate = useNavigate();
  // The ready class starts both the title reveal and the Play button fade.
  const [introReady, setIntroReady] = useState(false);


  // 3.1. Wait for resources once when entering the home screen.
  useEffect(() => {
    // Track asynchronous work so unmounting the screen cannot trigger a stale state update.
    let active = true;
    let revealTimer;
    let safetyTimer;
    let frame1;
    let frame2;
    let handleLoad;

    // The browser load event may have already happened before React mounts.
    const pageReady = document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((resolve) => {
          handleLoad = resolve;
          window.addEventListener("load", handleLoad, { once: true });
        });

    // Load the same image used in the background and wait for decoding when supported.
    const image = new Image();
    const backgroundReady = new Promise((resolve) => {
      image.onload = resolve;
      // A failed image must not prevent the title or Play button from appearing.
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

    // Wait for the display font if the browser implements the Font Loading API.
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    // allSettled allows the intro to continue even if an individual resource fails.
    const resourcesReady = Promise.allSettled([pageReady, backgroundReady, fontsReady]);
    // A five-second fallback prevents an indefinitely hidden interface.
    const safetyReady = new Promise((resolve) => {
      safetyTimer = window.setTimeout(resolve, 5000);
    });

    // Reveal when resources settle or the safety timer finishes, whichever comes first.
    Promise.race([resourcesReady, safetyReady]).then(() => {
      if (!active) return;
      window.clearTimeout(safetyTimer);

      // Give the browser a moment to paint the loaded assets before animating.
      // Two animation frames allow the browser to paint before the ready class is applied.
      revealTimer = window.setTimeout(() => {
        frame1 = window.requestAnimationFrame(() => {
          frame2 = window.requestAnimationFrame(() => {
            if (active) setIntroReady(true);
          });
        });
      }, 180);
    });

    // Remove listeners and cancel scheduled work when leaving Home.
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

  // 3.2. Home screen markup
  // The full accessible heading is announced once; individual letters are decorative.
  return (
    <main
      className={`screen home-screen${introReady ? " home-screen--ready" : ""}`}
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* Both lines use the same stagger duration but opposite entry directions. */}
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
      {/* Start opens the game-selection menu rather than jumping into either game. */}
      <WoodenButton
        className="home-play-button"
        onClick={() => navigate("/menu")}
      >
        Mila'si
      </WoodenButton>
      {/* The same credit style is reused on the menu screen. */}
      <p className="home-credit">made by Agile AANTS</p>
    </main>
  );
}
