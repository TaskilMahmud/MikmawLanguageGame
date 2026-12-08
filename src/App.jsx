import { useEffect, useLayoutEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Game1 from "./pages/game1/Game1";
import Game1Landing from "./pages/game1/Game1Landing";
import GoatIslandLanding from "./pages/game2/GoatIslandLanding";
import Game2, { ANIMALS } from "./pages/game2/Game2";

const MENU_MUSIC_VOLUME = 0.50;
const LANDING_MUSIC_VOLUME = 0.10;
const GAME1_MUSIC_VOLUME = 0.03;
const GAME2_MUSIC_VOLUME = 0.05;
const GAME1_WORD_GAIN = 1.6;
const FADE_INTO_GAME_MS = 1300;
const FADE_BACK_TO_MENU_MS = 2000;

// Boost only the Mi'kmaw word pronunciations in Pictionary, while preserving
// Goat Island's existing animal pronunciation and chime boost.
// HTML audio volume is already capped at 100%; Web Audio gain can go higher.
function GameSoundBoost() {
  const { pathname } = useLocation();
  const inGoatGame = pathname.startsWith("/game2/");
  const inPictionaryGameplay = pathname === "/game1/play";

  useLayoutEffect(() => {
    if (!inGoatGame && !inPictionaryGameplay) return undefined;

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
      const isGoatIslandSound = inGoatGame && sources.some((source) =>
        /\/(?:animal-audio\/|audio\/gameAudio[23]\.wav(?:\?|$))/i.test(source || "")
      );
      const isPictionaryWord = inPictionaryGameplay && sources.some((source) =>
        /\/audio\/w\d+-[^/?#]+\.(?:mp3|wav|m4a|ogg|aac|webm|flac)(?:[?#]|$)/i.test(source || "")
      );

      if (isGoatIslandSound || isPictionaryWord) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass && !enhanced.has(element)) {
          try {
            if (!audioContext || audioContext.state === "closed") {
              audioContext = new AudioContextClass();
            }
            const input = audioContext.createMediaElementSource(element);
            const boost = audioContext.createGain();
            boost.gain.value = isPictionaryWord ? GAME1_WORD_GAIN : 1.4;
            input.connect(boost);
            boost.connect(audioContext.destination);
            enhanced.add(element);
          } catch (error) {
            // Play at the browser's default volume if audio enhancement fails.
            console.warn("Game audio boost unavailable:", error);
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
  }, [inGoatGame, inPictionaryGameplay]);

  return null;
}

function BackgroundMusic() {
  const { pathname } = useLocation();
  const audioRef = useRef(null);

  // Home and game-selection menus: 50%; both game landing pages: 10%.
  // Pictionary gameplay: 3%; Goat Island gameplay: 5%.
  const onGameLanding = pathname === "/game1" || pathname === "/game2";
  const inGame1 = pathname.startsWith("/game1/");
  const inGame2 =
    pathname.startsWith("/game2/") ||
    ANIMALS.some((animal) => pathname === `/${animal.id}-found`);
  const targetVolume = onGameLanding
    ? LANDING_MUSIC_VOLUME
    : inGame1
      ? GAME1_MUSIC_VOLUME
      : inGame2
        ? GAME2_MUSIC_VOLUME
        : MENU_MUSIC_VOLUME;

  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/backgroundAudio.wav`);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = targetVolume;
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

    const target = targetVolume;
    const start = audio.volume;
    if (Math.abs(target - start) < 0.0001) return undefined;

    const duration = target === MENU_MUSIC_VOLUME
      ? FADE_BACK_TO_MENU_MS
      : FADE_INTO_GAME_MS;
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
  }, [targetVolume]);

  return null;
}

export default function App() {
  return (
    <>
      <BackgroundMusic />
      <GameSoundBoost />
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
