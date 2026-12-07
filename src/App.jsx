import { useEffect, useLayoutEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Game1 from "./pages/game1/Game1";
import Game1Landing from "./pages/game1/Game1Landing";
import GoatIslandLanding from "./pages/game2/GoatIslandLanding";
import Game2, { ANIMALS } from "./pages/game2/Game2";

const MENU_MUSIC_VOLUME = 0.15;
const GAME_MUSIC_VOLUME = 0.05;
const FADE_INTO_GAME_MS = 1300;
const FADE_BACK_TO_MENU_MS = 2000;

// Goat Island already uses 100% HTML audio volume. This increases only its
// animal recordings and two game chimes beyond that limit using Web Audio.
// The boost is active only while the Goat Island gameplay screen is mounted.
function GoatIslandSoundBoost() {
  const { pathname } = useLocation();
  const inGoatGame = pathname.startsWith("/game2/");

  useLayoutEffect(() => {
    if (!inGoatGame) return undefined;

    const prototype = window.HTMLMediaElement?.prototype;
    if (!prototype) return undefined;

    const originalPlay = prototype.play;
    const enhanced = new WeakSet();
    let audioContext = null;

    function playWithGoatIslandBoost(...args) {
      const element = this;
      const sources = [
        element.currentSrc,
        element.src,
        ...Array.from(element.querySelectorAll("source"), (source) => source.src),
      ];
      const isGoatIslandSound = sources.some((source) =>
        /\/(?:animal-audio\/|audio\/gameAudio[23]\.wav(?:\?|$))/i.test(source || "")
      );

      if (isGoatIslandSound) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass && !enhanced.has(element)) {
          try {
            if (!audioContext || audioContext.state === "closed") {
              audioContext = new AudioContextClass();
            }
            const input = audioContext.createMediaElementSource(element);
            const boost = audioContext.createGain();
            boost.gain.value = 1.4;
            input.connect(boost);
            boost.connect(audioContext.destination);
            enhanced.add(element);
          } catch (error) {
            // Play at the browser's default volume if audio enhancement fails.
            console.warn("Goat Island audio boost unavailable:", error);
          }
        }
        if (audioContext?.state === "suspended") {
          audioContext.resume().catch(() => {});
        }
      }

      return originalPlay.apply(element, args);
    }

    prototype.play = playWithGoatIslandBoost;

    return () => {
      if (prototype.play === playWithGoatIslandBoost) {
        prototype.play = originalPlay;
      }
      if (audioContext && audioContext.state !== "closed") {
        audioContext.close().catch(() => {});
      }
    };
  }, [inGoatGame]);

  return null;
}

function BackgroundMusic() {
  const { pathname } = useLocation();
  const audioRef = useRef(null);

  // Both landing screens count as menus. Only the actual games use 5% volume.
  const inGame =
    pathname === "/game1/play" ||
    pathname.startsWith("/game2/") ||
    ANIMALS.some((animal) => pathname === `/${animal.id}-found`);

  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/backgroundAudio.wav`);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = inGame ? GAME_MUSIC_VOLUME : MENU_MUSIC_VOLUME;
    audioRef.current = audio;
    let active = true;

    function tryPlay() {
      if (!active || !audio.paused) return;
      const attempt = audio.play();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch((error) => {
          if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
            console.warn("Unable to play background music:", error);
          }
        });
      }
    }

    // Browsers may require an initial interaction before playing music.
    tryPlay();
    window.addEventListener("pointerdown", tryPlay);
    window.addEventListener("keydown", tryPlay);
    window.addEventListener("touchend", tryPlay);
    window.addEventListener("click", tryPlay);

    function resumeIfVisible() {
      if (!document.hidden) tryPlay();
    }
    document.addEventListener("visibilitychange", resumeIfVisible);

    return () => {
      active = false;
      window.removeEventListener("pointerdown", tryPlay);
      window.removeEventListener("keydown", tryPlay);
      window.removeEventListener("touchend", tryPlay);
      window.removeEventListener("click", tryPlay);
      document.removeEventListener("visibilitychange", resumeIfVisible);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      if (audioRef.current === audio) audioRef.current = null;
    };
    // The music player is intentionally mounted only once, across all routes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const target = inGame ? GAME_MUSIC_VOLUME : MENU_MUSIC_VOLUME;
    const start = audio.volume;
    if (Math.abs(target - start) < 0.0001) return undefined;

    const duration = inGame ? FADE_INTO_GAME_MS : FADE_BACK_TO_MENU_MS;
    let frameId = 0;
    let startTime = null;

    function fadeFrame(timestamp) {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min(1, (timestamp - startTime) / duration);
      const smoothProgress = progress * progress * (3 - 2 * progress);
      audio.volume = Math.min(1, Math.max(0, start + (target - start) * smoothProgress));
      if (progress < 1) frameId = window.requestAnimationFrame(fadeFrame);
    }

    frameId = window.requestAnimationFrame(fadeFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [inGame]);

  return null;
}

export default function App() {
  return (
    <>
      <BackgroundMusic />
      <GoatIslandSoundBoost />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/game1" element={<Game1Landing />} />
        <Route path="/game1/play" element={<Game1 />} />

        <Route path="/game2" element={<GoatIslandLanding />} />
        <Route path="/game2/:animalId" element={<Game2 />} />

        {/* Keep older NFC tags such as /#/rabbit-found working. */}
        {ANIMALS.map((animal) => (
          <Route
            key={animal.id}
            path={`/${animal.id}-found`}
            element={<Navigate to={`/game2/${animal.id}-found`} replace />}
          />
        ))}
      </Routes>
    </>
  );
}
