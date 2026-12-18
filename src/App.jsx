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
const PICTIONARY_FADE_OUT_MS = 1100;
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
      // The NFC/QR discovery chime (gameAudio2.wav) may start without a tap.
      // Keep it on native HTML audio: routing it through a suspended Web Audio
      // context can silently prevent playback even when audio.play() succeeds.
      const isGoatIslandSound = inGoatGame && sources.some((source) =>
        /\/(?:animal-audio\/|audio\/gameAudio3\.wav(?:\?|$))/i.test(source || "")
      );
      const isPictionaryWord = inPictionaryGameplay && sources.some((source) =>
        /\/audio\/w\d+-[^/?#]+\.(?:mp3|wav|m4a|ogg|aac|webm|flac)(?:[?#]|$)/i.test(source || "")
      );

      // Autoplay, NFC and QR sounds should stay on the native audio path.
      // Only boost recordings that were started by a user gesture, avoiding
      // a suspended AudioContext silently swallowing a successful play().
      const canBoost = !navigator.userActivation || navigator.userActivation.isActive;
      if ((isGoatIslandSound || isPictionaryWord) && canBoost) {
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

// iOS Safari does not honor HTMLMediaElement.volume. Route only the
// background track through a persistent Web Audio GainNode on iPhones/iPads.
// Pronunciations and feedback sounds use their original, separate players.
const IS_IOS = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let iosMusicGraph = null;

function ensureIOSMusicGraph(audio, initialVolume) {
  if (!IS_IOS) return null;
  if (iosMusicGraph?.audio === audio) return iosMusicGraph;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("Web Audio is unavailable");
    const context = new AudioContextClass();
    const source = context.createMediaElementSource(audio);
    const gain = context.createGain();
    gain.gain.value = Math.max(0, Math.min(1, initialVolume));
    source.connect(gain);
    gain.connect(context.destination);
    iosMusicGraph = { audio, context, gain };
    audio.muted = false;
    return iosMusicGraph;
  } catch (error) {
    // Never allow a full-volume background track on iPhones if setup fails.
    audio.muted = true;
    console.warn("iPhone background music attenuation unavailable:", error);
    return null;
  }
}

function getMusicLevel(audio) {
  if (IS_IOS) return iosMusicGraph?.audio === audio ? iosMusicGraph.gain.gain.value : 0;
  return audio.volume;
}

function setMusicLevel(audio, volume) {
  const level = Math.max(0, Math.min(1, volume));
  if (IS_IOS) {
    const graph = ensureIOSMusicGraph(audio, level);
    if (graph) graph.gain.gain.value = level;
    else audio.muted = true;
  } else {
    audio.volume = level;
  }
}

// A single player survives React StrictMode remounts and navigation. It also
// supports the earlier index.html (without a preloaded <audio> element), so
// replacing App.jsx alone is sufficient regardless of which version is used.
let backgroundMusicSingleton = null;

function getBackgroundMusicPlayer() {
  const earlyAudio = document.getElementById("mikmaw-background-music");
  if (earlyAudio) return earlyAudio;
  if (!backgroundMusicSingleton) {
    const audio = document.createElement("audio");
    audio.id = "mikmaw-background-music";
    // The music source is loaded only on screens where music is enabled.
    audio.loop = true;
    audio.preload = "none";
    audio.hidden = true;
    audio.dataset.musicCreatedByApp = "true";
    document.body.appendChild(audio);
    backgroundMusicSingleton = audio;
  }
  return backgroundMusicSingleton;
}

function BackgroundMusic() {
  const { pathname } = useLocation();
  const audioRef = useRef(null);

  // The Goat Island landing screen fades out music from the menu.
  // Actual gameplay and NFC/QR discovery links must remain silent.
  const onGoatIslandLanding = pathname === "/game2";
  const inGoatIslandGameplay =
    pathname.startsWith("/game2/") ||
    ANIMALS.some((animal) => pathname === `/${animal.id}-found`);
  const inGoatIsland = onGoatIslandLanding || inGoatIslandGameplay;
  const tryPlayRef = useRef(null);
  const onGame1Landing = pathname === "/game1";
  const inPictionaryGameplay = pathname === "/game1/play";
  // The Pictionary landing page keeps its quiet music; gameplay is silent.
  // This also blocks music downloads on directly opened gameplay URLs.
  const inSilentRouteRef = useRef(inGoatIsland || inPictionaryGameplay);
  inSilentRouteRef.current = inGoatIsland || inPictionaryGameplay;
  const targetVolume = inGoatIsland || inPictionaryGameplay
    ? 0
    : onGame1Landing
      ? LANDING_MUSIC_VOLUME
      : MENU_MUSIC_VOLUME;

  useEffect(() => {
    // Reuse the earliest HTML player where available, otherwise create it once.
    // This prevents missing-player errors if only App.jsx was replaced.
    const audio = getBackgroundMusicPlayer();
    audio.loop = true;
    // Set up attenuation before the first iOS playback attempt.
    if (IS_IOS && !inSilentRouteRef.current) ensureIOSMusicGraph(audio, targetVolume);
    if (!inSilentRouteRef.current && !audio.getAttribute("src")) {
      audio.src = `${import.meta.env.BASE_URL}audio/backgroundAudio.wav`;
      audio.preload = "auto";
    }
    if (audio.dataset.musicCreatedByApp === "true" &&
        audio.dataset.initialMusicVolume !== "set") {
      setMusicLevel(audio, targetVolume);
      audio.dataset.initialMusicVolume = "set";
    }
    audioRef.current = audio;
    let active = true;
    let playInFlight = false;

    function tryPlay() {
      if (!active || inSilentRouteRef.current) return;
      // Resume synchronously in the first real gesture on iOS, so the
      // GainNode can actually output the attenuated music.
      if (IS_IOS) {
        const graph = ensureIOSMusicGraph(audio, targetVolume);
        if (graph?.context.state === "suspended") {
          graph.context.resume().catch(() => {});
        }
      }
      if (!audio.paused || playInFlight) return;
      if (!audio.getAttribute("src")) {
        audio.src = `${import.meta.env.BASE_URL}audio/backgroundAudio.wav`;
        audio.preload = "auto";
      }
      try {
        const attempt = audio.play();
        if (attempt && typeof attempt.then === "function") {
          playInFlight = true;
          attempt.then(
            () => { playInFlight = false; },
            (error) => {
              playInFlight = false;
              if (!active) return;
              if (error.name === "NotAllowedError") {
                // Browser-controlled restriction: resume on the first gesture.
                audio.dataset.autoplayStatus = "blocked";
              } else if (error.name !== "AbortError") {
                audio.dataset.autoplayStatus = "error";
                console.warn("Background music could not start:", error);
              }
            }
          );
        }
      } catch (error) {
        if (active && error.name !== "NotAllowedError") {
          console.warn("Background music could not start:", error);
        }
      }
    }

    function onPlaying() {
      audio.dataset.autoplayStatus = "playing";
    }
    function resumeIfVisible() {
      if (!document.hidden) tryPlay();
    }

    tryPlayRef.current = tryPlay;
    if (inSilentRouteRef.current) {
      audio.pause();
      if (!IS_IOS || iosMusicGraph?.audio === audio) setMusicLevel(audio, 0);
      audio.dataset.autoplayStatus = "disabled-on-game";
    }
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("canplay", tryPlay);
    audio.addEventListener("loadeddata", tryPlay);
    window.addEventListener("pageshow", tryPlay);
    window.addEventListener("focus", tryPlay);
    document.addEventListener("visibilitychange", resumeIfVisible);
    window.addEventListener("pointerdown", tryPlay, true);
    window.addEventListener("keydown", tryPlay, true);
    window.addEventListener("touchend", tryPlay, true);
    window.addEventListener("click", tryPlay, true);

    tryPlay();

    return () => {
      active = false;
      tryPlayRef.current = null;
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("canplay", tryPlay);
      audio.removeEventListener("loadeddata", tryPlay);
      window.removeEventListener("pageshow", tryPlay);
      window.removeEventListener("focus", tryPlay);
      document.removeEventListener("visibilitychange", resumeIfVisible);
      window.removeEventListener("pointerdown", tryPlay, true);
      window.removeEventListener("keydown", tryPlay, true);
      window.removeEventListener("touchend", tryPlay, true);
      window.removeEventListener("click", tryPlay, true);
      if (audioRef.current === audio) audioRef.current = null;
      // Intentionally don't pause/remove the audio. The page owns it and
      // music must continue across React StrictMode cycles and route changes.
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    // Gameplay must be silent, even if the player taps Mila'si before
    // the landing-page fade finishes. Direct NFC/QR tabs skip audio entirely.
    if (inGoatIslandGameplay) {
      audio.pause();
      if (!IS_IOS || iosMusicGraph?.audio === audio) setMusicLevel(audio, 0);
      audio.dataset.autoplayStatus = "disabled-on-goat-island";
      return undefined;
    }

    // Leaving Pictionary's landing page for gameplay: gently fade to silence.
    // If gameplay was opened directly (or music is blocked), stay silent and
    // never fetch the 17 MB background file merely for this transition.
    if (inPictionaryGameplay) {
      if (audio.paused || !audio.getAttribute("src") || getMusicLevel(audio) <= 0.0001) {
        audio.pause();
        if (!IS_IOS || iosMusicGraph?.audio === audio) setMusicLevel(audio, 0);
        audio.dataset.autoplayStatus = "disabled-on-pictionary-gameplay";
        return undefined;
      }

      const startVolume = getMusicLevel(audio);
      let frameId = 0;
      let startTime = null;
      audio.dataset.autoplayStatus = "fading-out-on-pictionary";

      function fadeOutPictionary(timestamp) {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min(1, (timestamp - startTime) / PICTIONARY_FADE_OUT_MS);
        const smooth = progress * progress * (3 - 2 * progress);
        setMusicLevel(audio, startVolume * (1 - smooth));
        if (progress < 1) {
          frameId = window.requestAnimationFrame(fadeOutPictionary);
        } else {
          audio.pause();
          if (!IS_IOS || iosMusicGraph?.audio === audio) setMusicLevel(audio, 0);
          audio.dataset.autoplayStatus = "disabled-on-pictionary-gameplay";
        }
      }

      frameId = window.requestAnimationFrame(fadeOutPictionary);
      return () => window.cancelAnimationFrame(frameId);
    }

    // Arriving at the landing page FROM the menu: fade the already-playing
    // track to silence, then pause it. A new tab on this landing page must
    // not download or start the large background file just for this fade.
    if (onGoatIslandLanding) {
      if (audio.paused || !audio.getAttribute("src") || getMusicLevel(audio) <= 0.0001) {
        audio.pause();
        if (!IS_IOS || iosMusicGraph?.audio === audio) setMusicLevel(audio, 0);
        audio.dataset.autoplayStatus = "disabled-on-goat-island";
        return undefined;
      }

      const startVolume = getMusicLevel(audio);
      const duration = 1100;
      let frameId = 0;
      let startTime = null;
      audio.dataset.autoplayStatus = "fading-out-on-goat-island";

      function fadeOutFrame(timestamp) {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min(1, (timestamp - startTime) / duration);
        const smooth = progress * progress * (3 - 2 * progress);
        setMusicLevel(audio, Math.max(0, startVolume * (1 - smooth)));
        if (progress < 1) {
          frameId = window.requestAnimationFrame(fadeOutFrame);
        } else {
          audio.pause();
          if (!IS_IOS || iosMusicGraph?.audio === audio) setMusicLevel(audio, 0);
          audio.dataset.autoplayStatus = "disabled-on-goat-island";
        }
      }

      frameId = window.requestAnimationFrame(fadeOutFrame);
      return () => window.cancelAnimationFrame(frameId);
    }

    // When navigating back out, restore the same player and fade it back in.
    tryPlayRef.current?.();
    const start = getMusicLevel(audio);
    if (Math.abs(targetVolume - start) < 0.0001) return undefined;
    const duration = targetVolume === MENU_MUSIC_VOLUME
      ? FADE_BACK_TO_MENU_MS
      : FADE_INTO_GAME_MS;
    let frameId = 0;
    let startTime = null;

    function fadeFrame(timestamp) {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min(1, (timestamp - startTime) / duration);
      const ease = progress * progress * (3 - 2 * progress);
      setMusicLevel(audio, Math.min(1, Math.max(0, start + (targetVolume - start) * ease)));
      if (progress < 1) frameId = window.requestAnimationFrame(fadeFrame);
    }

    frameId = window.requestAnimationFrame(fadeFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [targetVolume, inGoatIslandGameplay, onGoatIslandLanding, inPictionaryGameplay]);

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
