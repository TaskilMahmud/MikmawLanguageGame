/**
 * GOAT ISLAND — GAMEPLAY
 *
 * Game 2 lets players browse nine animals and discover them by opening NFC or
 * QR links that end in "-found". Discovery progress is stored on this device.
 * A first discovery updates the animal artwork, plate status, progress stars,
 * confetti and celebration audio. Returning to an already found animal does
 * not award another star.
 *
 * The landing page imports the animal data and progress helpers from this
 * module. The feed2-* classes and animation variables are defined in game2.css.
 */

// ============================================================================
// 1. Imports
// React hooks, navigation, image assets and gameplay stylesheet.
// ============================================================================
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

// Shared screen artwork.
import background from "../../assets/goat-island/background.webp";
import logo from "../../assets/goat-island/logo.webp";

// Default plates for animals that have not yet been discovered.
import rabbitPlate from "../../assets/goat-island/Plates/plate-rabbit.webp";
import beaverPlate from "../../assets/goat-island/Plates/plate-beaver.webp";
import porcupinePlate from "../../assets/goat-island/Plates/plate-porcupine.webp";
import raccoonPlate from "../../assets/goat-island/Plates/plate-raccoon.webp";
import eaglePlate from "../../assets/goat-island/Plates/plate-eagle.webp";
import foxPlate from "../../assets/goat-island/Plates/plate-fox.webp";
import moosePlate from "../../assets/goat-island/Plates/plate-moose.webp";
import bearPlate from "../../assets/goat-island/Plates/plate-bear.webp";
import deerPlate from "../../assets/goat-island/Plates/plate-deer.webp";

// Happy plates used after discovery.
import rabbitHappyPlate from "../../assets/goat-island/Plates/plate-rabbit-happy.webp";
import beaverHappyPlate from "../../assets/goat-island/Plates/plate-beaver-happy.webp";
import porcupineHappyPlate from "../../assets/goat-island/Plates/plate-porcupine-happy.webp";
import raccoonHappyPlate from "../../assets/goat-island/Plates/plate-raccoon-happy.webp";
import eagleHappyPlate from "../../assets/goat-island/Plates/plate-eagle-happy.webp";
import foxHappyPlate from "../../assets/goat-island/Plates/plate-fox-happy.webp";
import mooseHappyPlate from "../../assets/goat-island/Plates/plate-moose-happy.webp";
import bearHappyPlate from "../../assets/goat-island/Plates/plate-bear-happy.webp";
import deerHappyPlate from "../../assets/goat-island/Plates/plate-deer-happy.webp";

// Large hungry-animal illustrations shown before discovery.
import rabbitSad from "../../assets/goat-island/Animal-Images/rabbit_sad.webp";
import beaverSad from "../../assets/goat-island/Animal-Images/beaver_sad.webp";
import porcupineSad from "../../assets/goat-island/Animal-Images/porcupine_sad.webp";
import raccoonSad from "../../assets/goat-island/Animal-Images/raccoon_sad.webp";
import eagleSad from "../../assets/goat-island/Animal-Images/eagle_sad.webp";
import foxSad from "../../assets/goat-island/Animal-Images/fox_sad.webp";
import mooseSad from "../../assets/goat-island/Animal-Images/moose_sad.webp";
import bearSad from "../../assets/goat-island/Animal-Images/bear_sad.webp";
import deerSad from "../../assets/goat-island/Animal-Images/deer_sad.webp";

// Large happy-animal illustrations shown after discovery.
import rabbitFound from "../../assets/goat-island/Animal-Images/rabbit_found.webp";
import beaverFound from "../../assets/goat-island/Animal-Images/beaver_found.webp";
import porcupineFound from "../../assets/goat-island/Animal-Images/porcupine_found.webp";
import raccoonFound from "../../assets/goat-island/Animal-Images/raccoon_found.webp";
import eagleFound from "../../assets/goat-island/Animal-Images/eagle_found.webp";
import foxFound from "../../assets/goat-island/Animal-Images/fox_found.webp";
import mooseFound from "../../assets/goat-island/Animal-Images/moose_found.webp";
import bearFound from "../../assets/goat-island/Animal-Images/bear_found.webp";
import deerFound from "../../assets/goat-island/Animal-Images/deer_found.webp";

// Layout, responsive behavior, and CSS animation keyframes.
import "../../styles/game2.css";

// ============================================================================
// 2. Animal catalogue
// The order determines arrow navigation, plate placement and the total star count.
// Each stable ID is used in routes, local storage and audio filenames.
// ============================================================================
export const ANIMALS = [
  {
    id: "rabbit",
    name: "Rabbit",
    mikmaw: "Apli’kmuj",
    sadPlate: rabbitPlate,
    happyPlate: rabbitHappyPlate,
    sad: rabbitSad,
    happy: rabbitFound,
  },
  {
    id: "beaver",
    name: "Beaver",
    mikmaw: "Kopit",
    sadPlate: beaverPlate,
    happyPlate: beaverHappyPlate,
    sad: beaverSad,
    happy: beaverFound,
  },
  {
    id: "porcupine",
    name: "Porcupine",
    mikmaw: "Matues",
    sadPlate: porcupinePlate,
    happyPlate: porcupineHappyPlate,
    sad: porcupineSad,
    happy: porcupineFound,
  },
  {
    id: "raccoon",
    name: "Raccoon",
    mikmaw: "Amaljikwej",
    sadPlate: raccoonPlate,
    happyPlate: raccoonHappyPlate,
    sad: raccoonSad,
    happy: raccoonFound,
  },
  {
    id: "eagle",
    name: "Eagle",
    mikmaw: "Kitpu",
    sadPlate: eaglePlate,
    happyPlate: eagleHappyPlate,
    sad: eagleSad,
    happy: eagleFound,
  },
  {
    id: "fox",
    name: "Fox",
    mikmaw: "Wowkwis",
    sadPlate: foxPlate,
    happyPlate: foxHappyPlate,
    sad: foxSad,
    happy: foxFound,
  },
  {
    id: "moose",
    name: "Moose",
    mikmaw: "Tia’m",
    sadPlate: moosePlate,
    happyPlate: mooseHappyPlate,
    sad: mooseSad,
    happy: mooseFound,
  },
  {
    id: "bear",
    name: "Bear",
    mikmaw: "Muin",
    sadPlate: bearPlate,
    happyPlate: bearHappyPlate,
    sad: bearSad,
    happy: bearFound,
  },
  {
    id: "deer",
    name: "Deer",
    mikmaw: "Lentuk",
    sadPlate: deerPlate,
    happyPlate: deerHappyPlate,
    sad: deerSad,
    happy: deerFound,
  },
];

// ============================================================================
// 3. Save, read and reset progress
// The landing page and gameplay share these helpers. Keep storage keys stable
// so previously saved animal discoveries remain available after updates.
// ============================================================================
const STORAGE_KEY = "goat-island-found-animal-ids-v2";
// Only registered animal IDs are allowed in saved progress.
const validIds = new Set(ANIMALS.map((animal) => animal.id));

/**
 * Read the saved array, remove duplicate or unknown IDs, and return an
 * empty array if storage is unavailable or contains malformed data.
 */
export function getFoundAnimalIds() {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value)
      ? [...new Set(value.filter((id) => typeof id === "string" && validIds.has(id)))]
      : [];
  } catch {
    return [];
  }
}

/**
 * Record a first-time discovery and return the updated array.
 * If the animal is invalid or already discovered, do not award it again.
 */
export function saveFoundAnimal(id) {
  const current = getFoundAnimalIds();
  if (!validIds.has(id) || current.includes(id)) return current;
  // Create a new array; never mutate the previously read progress.
  const updated = [...current, id];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Discovery still appears on the screen when storage is unavailable.
  }
  return updated;
}

// Clear the current key and the older legacy key when Restart is pressed.
export function resetFoundAnimals() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem("goat-island-found-animal-ids");
  } catch {
    // Storage may be blocked by the browser.
  }
}

// ============================================================================
// 4. Discovery confetti
// Build the particle settings once and render them only during a discovery.
// Related movement and reduced-motion behavior live in game2.css.
// ============================================================================
const regularConfettiCount = 22;
// Use multiple fall durations so the confetti does not disappear all at once.
const confettiDurations = [
  ...Array.from({ length: regularConfettiCount }, (_, index) => 3.2 + (index % 4) * 0.25),
  2.65, 2.8, 2.7, 2.9, 2.75,
  1.85, 2.1, 1.95, 2.15, 1.9,
];
// Give each piece a deterministic horizontal position, delay and color.
const foundConfetti = confettiDurations.map((duration, index) => ({
  left: `${4 + ((index * 43) % 92)}%`,
  delay: `${(index % 7) * (index < regularConfettiCount ? 0.11 : 0.04)}s`,
  duration: `${duration}s`,
  color: ["#e7b339", "#d86d52", "#4c966d", "#7c9ec7", "#cc87a3"][index % 5],
}));

// A decorative overlay. CSS variables carry each particle’s animation settings.
function FoundConfetti() {
  return (
    <div className="feed2-confetti" aria-hidden="true">
      {foundConfetti.map((piece, index) => (
        <span
          key={index}
          className="feed2-confetti-piece"
          style={{
            "--piece-left": piece.left,
            "--piece-delay": piece.delay,
            "--piece-duration": piece.duration,
            "--piece-color": piece.color,
          }}
        />
      ))}
    </div>
  );
}

// ============================================================================
// 5. Progress star components
// The grey base is always visible. Four colored sectors appear on earned stars.
// The outer SVG can spin independently of its sector-fill animations.
// ============================================================================

// Draw one progress star, with optional filled sectors and the new-star spin.
function ProgressStar({ filled, index, replayKey, spin = false, size = 24 }) {
  return (
    <svg
      className={[
        "feed2-progress-star",
        filled ? "feed2-progress-star--filled" : "feed2-progress-star--empty",
        spin ? "feed2-progress-star--new-spin" : "",
      ].filter(Boolean).join(" ")}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
    >
      {/* Grey silhouette stays behind every earned color. */}
      <polygon
        points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
        fill="#9e9e9e"
      />
      {/* Changing replayKey remounts the color group, replaying all earned fills. */}
      {/* The white, yellow, red and black layers start 250ms apart. */}
      {filled && (
        <g key={replayKey}>
          <polygon
            points="50,50 17.5,17.5 41.2,28.75 50,4 58.8,28.75 82.5,17.5"
            fill="#fefefe"
            className="feed2-star-sector"
            style={{ "--feed2-sector-delay": "0ms" }}
          />
          <polygon
            points="50,50 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5"
            fill="#fec701"
            className="feed2-star-sector"
            style={{ "--feed2-sector-delay": "250ms" }}
          />
          <polygon
            points="50,50 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5"
            fill="#df0113"
            className="feed2-star-sector"
            style={{ "--feed2-sector-delay": "500ms" }}
          />
          <polygon
            points="50,50 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
            fill="#161615"
            className="feed2-star-sector"
            style={{ "--feed2-sector-delay": "750ms" }}
          />
        </g>
      )}
      {/* Draw the outline last so it remains crisp over every color sector. */}
      <polygon
        points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
        fill="none"
        stroke="#0b0b0b"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <title>{`Star ${index + 1}`}</title>
    </svg>
  );
}

// Render the full progress row (nine by default). Only the newest earned star spins.
function ProgressStars({ score, newlyEarnedIndex = null, total = ANIMALS.length }) {
  // Constrain the score so it cannot display more stars than the row contains.
  const safeScore = Math.max(0, Math.min(score, total));

  return (
    <div
      className="feed2-stars"
      role="img"
      aria-label={`${safeScore} of ${total} animals found`}
    >
      {Array.from({ length: total }, (_, index) => (
        <ProgressStar
          key={index}
          index={index}
          filled={index < safeScore}
          replayKey={safeScore}
          spin={index < safeScore && index === newlyEarnedIndex}
        />
      ))}
    </div>
  );
}

// ============================================================================
// 6. Animal selection plates
// The parent passes either the first five or last four animals. Each plate
// reflects whether the animal is selected and whether it has been discovered.
// ============================================================================

// A row receives a celebration class so all of its plates bounce together.
function AnimalRow({ animals, selectedId, foundIds, onSelect, row, celebrating = false }) {
  return (
    <div
      className={`feed2-tiles feed2-tiles--${row}${celebrating ? " feed2-tiles--celebrate" : ""}`}
      role="group"
      aria-label={`Animal selection row ${row}`}
    >
      {animals.map((animal) => {
        // A found animal uses its happy plate and the Weljesi status label.
        const isHappy = foundIds.has(animal.id);
        return (
          <button
            key={animal.id}
            type="button"
            className={`feed2-tile${selectedId === animal.id ? " feed2-tile--selected" : ""}${isHappy ? " feed2-tile--found" : ""}`}
            aria-label={`${animal.mikmaw}, ${isHappy ? "Weljesi" : "Kewisin"}. Show this animal`}
            aria-pressed={selectedId === animal.id}
            onClick={() => onSelect(animal.id)}
          >
            <span className="feed2-tile-status">{isHappy ? "Weljesi" : "Kewisin"}</span>
            {/* Prioritize the selected artwork; load the remaining plates lazily. */}
            <img
              className="feed2-tile-image"
              src={isHappy ? animal.happyPlate : animal.sadPlate}
              alt=""
              draggable={false}
              loading={animal.id === selectedId ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={animal.id === selectedId ? "high" : "low"}
            />
          </button>
        );
      })}
    </div>
  );
}

// ============================================================================
// 7. Main gameplay component
// Coordinate routing, progress, sound playback, controls and screen rendering.
// ============================================================================
export default function Game2() {
  // 7.1. Route and active animal
  const navigate = useNavigate();
  const { animalId = "rabbit" } = useParams();
  // The "-found" suffix identifies a discovery URL, e.g. /game2/rabbit-found.
  const isFoundLink = animalId.endsWith("-found");
  const requestedId = isFoundLink ? animalId.slice(0, -"-found".length) : animalId;
  const isKnownAnimal = validIds.has(requestedId);
  // An unknown route still displays the first animal, but cannot award discovery.
  const current = ANIMALS.find((animal) => animal.id === requestedId) || ANIMALS[0];
  const selectedIndex = ANIMALS.findIndex((animal) => animal.id === current.id);

  // 7.2. Progress and animation state
  // Initialize the found IDs from local storage only on the first render.
  const [storedFoundIds, setStoredFoundIds] = useState(getFoundAnimalIds);
  // Remember which animal earned this celebration and which star should spin.
  const [celebrationId, setCelebrationId] = useState(null);
  const [newlyEarnedIndex, setNewlyEarnedIndex] = useState(null);
  // A count lets repeated taps restart the large-image wiggle animation.
  const [animalWiggle, setAnimalWiggle] = useState({ id: null, count: 0 });

  // Refs hold the last processed route and live audio objects without re-rendering.
  const handledPathRef = useRef(null);
  const animalAudioRef = useRef(null);
  const switchAudioRef = useRef(null);

  // 7.3. NFC / QR discovery and progress synchronization
  // Process each changed route once; a repeated discovery should not earn a star.
  useEffect(() => {
    if (handledPathRef.current === animalId) return;
    handledPathRef.current = animalId;
    if (isKnownAnimal && isFoundLink) {
      // Check before saving so a previously found animal does not celebrate again.
      const alreadyFound = getFoundAnimalIds().includes(current.id);
      const updatedFoundIds = saveFoundAnimal(current.id);
      setStoredFoundIds(updatedFoundIds);
      setCelebrationId(alreadyFound ? null : current.id);
      // Stars represent the discovery count, not the animal’s catalogue index.
      setNewlyEarnedIndex(alreadyFound ? null : updatedFoundIds.length - 1);
    } else {
      // Normal browsing refreshes progress without triggering a discovery effect.
      setStoredFoundIds(getFoundAnimalIds());
      setCelebrationId(null);
      setNewlyEarnedIndex(null);
    }
  }, [animalId, isFoundLink, isKnownAnimal, current.id]);

  // Synchronize changes to local storage made by another tab.
  useEffect(() => {
    const refreshProgress = () => setStoredFoundIds(getFoundAnimalIds());
    window.addEventListener("storage", refreshProgress);
    return () => window.removeEventListener("storage", refreshProgress);
  }, []);

  // Derive the visible state. A valid discovery link immediately displays
  // that animal as happy, even before the persistence effect has completed.
  const foundIds = new Set(storedFoundIds);
  if (isKnownAnimal && isFoundLink) foundIds.add(current.id);
  const isHappy = foundIds.has(current.id);
  const isNewDiscovery = isKnownAnimal && isFoundLink && celebrationId === current.id;

  // 7.4. Celebration audio (first-time discoveries only)
  // NFC links can open without user activation. Attempt immediate playback,
  // then register a trusted input-event retry if autoplay is blocked.
  // The retry itself starts only the celebration sound and does not intercept
  // the clicked control's normal action.
  useEffect(() => {
    if (!isNewDiscovery) return undefined;

    // Stop the animal-switch effect before starting a discovery celebration.
    if (switchAudioRef.current) {
      switchAudioRef.current.pause();
      switchAudioRef.current = null;
    }

    // Discoveries 1–8 use the regular chime; discovery 9 uses the ending track.
    const isLastAnimal = newlyEarnedIndex === ANIMALS.length - 1;
    const filename = isLastAnimal ? "goatIsland-End.mp3" : "gameAudio2.wav";
    // Vite BASE_URL keeps paths valid underneath the deployment directory.
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/${filename}`);
    audio.preload = "auto";

    // Manage effect lifetime and prevent concurrent play() attempts.
    let active = true;
    let waitingForGesture = false;
    let playPending = false;

    // Remove all capture-phase retry listeners once no longer needed.
    function removeRetryListeners() {
      window.removeEventListener("pointerdown", retryOnGesture, true);
      window.removeEventListener("touchend", retryOnGesture, true);
      window.removeEventListener("keydown", retryOnGesture, true);
      window.removeEventListener("click", retryOnGesture, true);
    }

    // Accept touch, pointer, keyboard or click input on browsers with autoplay restrictions.
    function addRetryListeners() {
      window.addEventListener("pointerdown", retryOnGesture, true);
      window.addEventListener("touchend", retryOnGesture, true);
      window.addEventListener("keydown", retryOnGesture, true);
      window.addEventListener("click", retryOnGesture, true);
    }

    // Try playback without interrupting gameplay or making duplicate requests.
    function tryPlaySound() {
      if (!active || playPending || !audio.paused) return;
      playPending = true;
      audio.play().then(() => {
        playPending = false;
        if (!active) return;
        waitingForGesture = false;
        removeRetryListeners();
      }).catch((error) => {
        playPending = false;
        if (!active) return;
        // Autoplay denial can be retried after a real user gesture.
        if (error.name === "NotAllowedError") {
          if (!waitingForGesture) {
            waitingForGesture = true;
            addRetryListeners();
          }
        } else if (error.name !== "AbortError") {
          // Do not repeatedly retry a missing or unsupported audio file.
          waitingForGesture = false;
          removeRetryListeners();
          console.warn("Unable to play Goat Island found audio:", error);
        }
      });
    }

    function retryOnGesture(event) {
      if (!active || !waitingForGesture || !event.isTrusted) return;
      // Leave the event untouched so it also reaches its intended control.
      tryPlaySound();
    }

    // Start now and stop playback/remove listeners if the discovery state changes.
    tryPlaySound();
    return () => {
      active = false;
      removeRetryListeners();
      audio.pause();
    };
  }, [isNewDiscovery, newlyEarnedIndex]);

  // 7.5. Pronunciation playback and hero animation
  // Cancel pronunciation playback when the route changes or the game unmounts.
  useEffect(() => {
    return () => {
      if (animalAudioRef.current) {
        animalAudioRef.current.pause();
        animalAudioRef.current = null;
      }
    };
  }, [animalId]);

  // Both the name button and hero image call this pronunciation handler.
  function playAnimalAudio() {
    // Stop the switch sound and any existing pronunciation before replaying.
    if (switchAudioRef.current) {
      switchAudioRef.current.pause();
      switchAudioRef.current = null;
    }
    if (animalAudioRef.current) {
      animalAudioRef.current.pause();
      animalAudioRef.current = null;
    }

    // The recording is named "racoon" in public/animal-audio.
    const fileName = current.id === "raccoon" ? "racoon" : current.id;
    const audio = new Audio();
    audio.preload = "none";
    const base = `${import.meta.env.BASE_URL}animal-audio/`;
    // Offer common recording extensions; the browser selects a playable source.
    for (const extension of ["mp3", "wav", "m4a", "ogg", "aac", "webm", "flac"]) {
      const source = document.createElement("source");
      source.src = `${base}${fileName}.${extension}`;
      audio.appendChild(source);
    }
    // Keep a reference for the next tap and route-change cleanup.
    animalAudioRef.current = audio;
    audio.play().catch((error) => {
      if (error.name !== "AbortError" && animalAudioRef.current === audio) {
        console.warn(`Unable to play animal audio: ${fileName}`, error);
      }
    });
  }

  // Tapping the hero plays the name and increments the animation replay key.
  function wiggleCurrentAnimal() {
    playAnimalAudio();
    setAnimalWiggle((previous) => ({ id: current.id, count: previous.count + 1 }));
  }

  // 7.6. Selection and switch audio
  // Stop the switch sound when the gameplay component unmounts.
  useEffect(() => {
    return () => {
      if (switchAudioRef.current) {
        switchAudioRef.current.pause();
        switchAudioRef.current = null;
      }
    };
  }, []);

  // Play the change-animal effect only when the selected ID actually changes.
  function selectAnimal(id) {
    if (id !== current.id) {
      if (switchAudioRef.current) switchAudioRef.current.pause();
      const audio = new Audio(`${import.meta.env.BASE_URL}audio/gameAudio3.wav`);
      switchAudioRef.current = audio;
      audio.play().catch((error) => {
        if (error.name !== "AbortError" && switchAudioRef.current === audio) {
          console.warn("Unable to play animal switch audio", error);
        }
      });
    }
    // Reset the wiggle and navigate to the normal browsing route.
    setAnimalWiggle((previous) => ({ ...previous, id: null }));
    navigate(`/game2/${id}`);
  }

  // Wrap around the catalogue at either end when using the next/previous arrows.
  function moveAnimal(offset) {
    const nextIndex = (selectedIndex + offset + ANIMALS.length) % ANIMALS.length;
    selectAnimal(ANIMALS[nextIndex].id);
  }

  // Provide each arrow’s accessible label using the adjacent animal.
  const previous = ANIMALS[(selectedIndex - 1 + ANIMALS.length) % ANIMALS.length];
  const next = ANIMALS[(selectedIndex + 1) % ANIMALS.length];

  // 7.7. Gameplay screen
  // Render the animal, navigation controls and progress in one portrait frame.
  // Layout and movement are controlled by the matching feed2-* CSS classes.
  return (
    <main className="feed2-page">
      <section className="feed2-phone" aria-label="Feed the animal game">
        {/* Decorative scene background and back navigation. */}
        <img
          className="feed2-background"
          src={background}
          alt=""
          draggable={false}
          fetchPriority="high"
          decoding="async"
        />
        <button
          type="button"
          className="feed2-back"
          onClick={() => navigate("/game2")}
          aria-label="Back to Goat Island landing page"
        >
          <span aria-hidden="true">←</span> <span lang="mic">Apaja'si</span>
        </button>

        {/* The name and speaker icon are one pronunciation button. */}
        <button
          type="button"
          className="feed2-pronunciation"
          lang="mic"
          onClick={playAnimalAudio}
          title="Tap to listen"
          aria-label={`Listen to ${current.mikmaw}, ${current.name} in Mi'kmaw`}
        >
          <span>{current.mikmaw}</span>
          <svg
            className="feed2-sound-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" stroke="none" />
            <path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" />
          </svg>
        </button>

        {/* The image switches between hungry/happy artwork and wiggles on tap. */}
        {/* Changing its key restarts the entry or wiggle animation. */}
        <button
          key={`${current.id}-${isHappy ? "happy" : "sad"}-${animalWiggle.id === current.id ? animalWiggle.count : "idle"}`}
          type="button"
          className={`feed2-hero${animalWiggle.id === current.id ? " feed2-hero--wiggle" : ""}`}
          onClick={wiggleCurrentAnimal}
          aria-label={`Listen to ${current.mikmaw} and make the ${current.name} move`}
          title="Tap to listen"
        >
          <img
            src={isHappy ? current.happy : current.sad}
            alt=""
            draggable={false}
            fetchPriority="high"
            decoding="async"
          />
        </button>

        {/* Previous and next buttons use the same wraparound navigation. */}
        <button
          type="button"
          className="feed2-arrow feed2-arrow--left"
          onClick={() => moveAnimal(-1)}
          aria-label={`Previous animal: ${previous.name}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 4-8 8 8 8" />
          </svg>
        </button>

        <button
          type="button"
          className="feed2-arrow feed2-arrow--right"
          onClick={() => moveAnimal(1)}
          aria-label={`Next animal: ${next.name}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 4 8 8-8 8" />
          </svg>
        </button>

        {/* Shared Goat Island logo. */}
        <img
          className="feed2-logo"
          src={logo}
          alt="Goat Island"
          draggable={false}
          decoding="async"
          fetchPriority="low"
        />

        {/* Five plates on the first row and four on the second. */}
        {/* Both rows receive the discovery flag for the synchronized bounce. */}
        <AnimalRow
          animals={ANIMALS.slice(0, 5)}
          selectedId={current.id}
          foundIds={foundIds}
          onSelect={selectAnimal}
          row="first"
          celebrating={isNewDiscovery}
        />
        <AnimalRow
          animals={ANIMALS.slice(5)}
          selectedId={current.id}
          foundIds={foundIds}
          onSelect={selectAnimal}
          row="second"
          celebrating={isNewDiscovery}
        />

        {/* One earned star per discovered animal; announce progress politely. */}
        <div className="feed2-footer" aria-live="polite">
          <ProgressStars
            score={foundIds.size}
            newlyEarnedIndex={isKnownAnimal && isFoundLink && celebrationId === current.id ? newlyEarnedIndex : null}
          />
        </div>

        {/* Only a first-time discovery displays the confetti overlay. */}
        {isKnownAnimal && isFoundLink && celebrationId === current.id && <FoundConfetti />}
      </section>
    </main>
  );
}
