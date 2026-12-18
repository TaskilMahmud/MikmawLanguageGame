import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getGame1SeasonBackground } from "../../data/game1SeasonBackground";
import { questions } from "../../data/game1Questions";
import {
  clearGame1Progress,
  defaultGame1Progress,
  readGame1Progress,
  saveGame1Progress,
} from "../../data/game1Progress";

import character from "../../assets/game1-girl-pointing.webp";
import "../../styles/game1Landing.css";

// Group the static question bank once. Map preserves the order in which
// months first appear and keeps each month's questions in play order.
const questionsByMonth = new Map();
for (const question of questions) {
  const month = question.month || "September";
  if (!questionsByMonth.has(month)) questionsByMonth.set(month, []);
  questionsByMonth.get(month).push(question);
}

const months = [...questionsByMonth.keys()];
const firstMonth = months[0];

// Keep all three seasonal backgrounds preloaded for smooth crossfades.
const seasonBackgrounds = [
  getGame1SeasonBackground("September"),
  getGame1SeasonBackground("December"),
  getGame1SeasonBackground("March"),
];

// Keep the full month key for storage. Only the button label is shortened.
function monthName(month) {
  return String(month ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim();
}

// The base and border share an outline so they stay aligned during reset.
const STAR_OUTLINE = "50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75";

function ProgressStar({ filled }) {
  return (
    <svg
      className={`game1-landing__star${filled ? " game1-landing__star--earned" : ""}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {/* The grey star stays underneath so earned colours can spin away on reset. */}
      <polygon
        points={STAR_OUTLINE}
        fill="#a7aaa6"
      />
      {filled && (
        <g
          className="game1-landing__star-colours"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <polygon points="50,50 17.5,17.5 41.2,28.75 50,4 58.8,28.75 82.5,17.5" fill="#fff" />
          <polygon points="50,50 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5" fill="#fec701" />
          <polygon points="50,50 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5" fill="#df0113" />
          <polygon points="50,50 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75" fill="#161615" />
        </g>
      )}
      <polygon
        points={STAR_OUTLINE}
        fill="none"
        stroke="#25221d"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Rotate one point eight times to draw the decorations beside the greeting.
function WelcomeMikmawStar() {
  return (
    <span className="game1-landing__intro-decoration" aria-hidden="true">
      <svg viewBox="0 0 100 100" width="74%" height="74%" style={{ display: "block" }}>
        {Array.from({ length: 8 }, (_, index) => (
          <polygon
            key={index}
            points="50,50 41.4,29.2 50,7 58.6,29.2"
            transform={`rotate(${index * 45} 50 50)`}
            fill={index % 2 === 0 ? "#f8d879" : "#ffe7a7"}
            stroke="#af782b"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        ))}
        <circle cx="50" cy="50" r="2.7" fill="#af782b" />
      </svg>
    </span>
  );
}

// Each row is a month button. Its star count comes from the question bank
// so adding a question also adds a slot to the progress display.
function MonthProgress({ savedProgress, selectedMonth, onSelectMonth, listRef, disabled }) {
  const completedMonths = savedProgress?.completedMonths ?? [];
  const monthScores = savedProgress?.monthScores ?? {};

  const rows = months.map((month) => {
    const questionCount = questionsByMonth.get(month).length;
    const done = completedMonths.includes(month);
    // Completed months stay full even when the player starts a replay.
    const earned = done ? questionCount : Math.min(questionCount, monthScores[month] ?? 0);
    return { month, name: monthName(month), done, earned, questionCount };
  });

  return (
    <div className="game1-landing__journey game1-landing__panel-body">
      <div
        ref={listRef}
        className="game1-landing__month-list"
        aria-label="Monthly Pictionary progress"
        aria-busy={disabled}
      >
        {rows.map(({ month, name, done, earned, questionCount }) => (
          <button
            key={month}
            type="button"
            className={[
              "game1-landing__month",
              done && "game1-landing__month--complete",
              selectedMonth === month && "game1-landing__month--selected",
            ].filter(Boolean).join(" ")}
            onClick={() => onSelectMonth(month)}
            disabled={disabled}
            aria-pressed={selectedMonth === month}
            aria-label={`Select ${name}${done ? ", completed" : ""}`}
          >
            <span className="game1-landing__month-main">
              <span className="game1-landing__month-name">{name}</span>
              <span
                className="game1-landing__month-stars"
                role="img"
                aria-label={`${name}: ${earned} of ${questionCount} stars${done ? ", completed" : ""}`}
              >
                {Array.from({ length: questionCount }, (_, index) => (
                  <ProgressStar key={index} filled={index < earned} />
                ))}
              </span>
            </span>
            <span
              className={`game1-landing__month-check${done ? " game1-landing__month-check--done" : ""}`}
              aria-label={done ? "Completed" : "Not completed"}
            >
              {done ? "✓" : ""}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// The last star finishes by 1040 ms (510 ms delay plus 530 ms spin).
// Leave the scenery another 50 ms after its fade before unlocking Play.
const RESET_FADE_MS = 1100;
const RESET_DURATION_MS = RESET_FADE_MS + 50;

// Keep animation handles together so leaving the page can stop them all.
function animateReset(monthList, resetButton) {
  const animations = [];
  const animate = (element, keyframes, options) => {
    if (!element?.animate) return;
    try {
      animations.push(element.animate(keyframes, { ...options, fill: "both" }));
    } catch {
      // Progress is still cleared if an animation is unsupported.
    }
  };

  // A gentle tap-and-bounce on the reset button itself.
  animate(resetButton, [
    { transform: "scale(1)", offset: 0 },
    { transform: "scale(0.94)", offset: 0.18 },
    { transform: "scale(1.06)", offset: 0.55 },
    { transform: "scale(1)", offset: 1 },
  ], { duration: 630, easing: "ease-in-out" });

  // Coloured stars spin back into grey, one after another in reverse order.
  const stars = Array.from(monthList.querySelectorAll(".game1-landing__star-colours")).reverse();
  // Cap the stagger so long lists still finish before the scenery fades.
  stars.forEach((star, index) => {
    animate(star, [
      { transform: "rotate(0deg) scale(1)", opacity: 1, offset: 0 },
      { transform: "rotate(-140deg) scale(1.13)", opacity: 1, offset: 0.42 },
      { transform: "rotate(-360deg) scale(0.08)", opacity: 0, offset: 1 },
    ], {
      duration: 530,
      delay: Math.min(index * 32, 510),
      easing: "cubic-bezier(0.23, 0.86, 0.25, 1)",
    });
  });

  // Completed-month checkmarks fade away with the earned stars.
  const checkmarks = monthList.querySelectorAll(".game1-landing__month-check--done");
  checkmarks.forEach((check, index) => {
    animate(check, [
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(1.18)", opacity: 0.8 },
      { transform: "scale(0.3)", opacity: 0 },
    ], { duration: 450, delay: 120 + index * 100, easing: "ease-in-out" });
  });

  return animations;
}

// All three layers stay mounted. Changing the active class lets CSS fade
// from the previous season without waiting for a new image to load.
function SeasonLayers({ month, isResetting }) {
  const selectedBackground = getGame1SeasonBackground(month);

  return (
    <div className="game1-landing__season-layers" aria-hidden="true">
      {seasonBackgrounds.map((background) => (
        <div
          key={background}
          className={`game1-landing__season-layer${selectedBackground === background ? " game1-landing__season-layer--active" : ""}`}
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(3, 18, 18, 0.56), rgba(3, 18, 18, 0.64)), url("${background}")`,
            transitionDuration: isResetting ? `${RESET_FADE_MS}ms` : undefined,
          }}
        />
      ))}
    </div>
  );
}

export default function Game1Landing() {
  const navigate = useNavigate();
  const [savedProgress, setSavedProgress] = useState(() => readGame1Progress(questions));
  const [selectedMonth, setSelectedMonth] = useState(savedProgress?.month ?? firstMonth);
  // Keep the scenery independent from saved progress so it can fade while stars reset.
  const [backgroundMonth, setBackgroundMonth] = useState(selectedMonth);
  const [monthWasSelected, setMonthWasSelected] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const monthListRef = useRef(null);
  const resetButtonRef = useRef(null);
  const resetTimerRef = useRef(null);
  const resetAnimationsRef = useRef([]);

  // Leaving during a reset must cancel both the pending update and motion.
  useEffect(() => {
    return () => {
      window.clearTimeout(resetTimerRef.current);
      resetAnimationsRef.current.forEach((animation) => animation.cancel());
    };
  }, []);

  // Tapping even the currently highlighted month requests a fresh round.
  function chooseMonth(month) {
    setSelectedMonth(month);
    setBackgroundMonth(month);
    setMonthWasSelected(true);
  }

  // Use the same resume decision for preloading and for the Play button.
  const canResume = !monthWasSelected && savedProgress?.month === selectedMonth;
  const startIndex = canResume ? savedProgress.questionIndex : 0;
  const firstImage = questionsByMonth.get(selectedMonth)?.[startIndex]?.image;

  useEffect(() => {
    if (!firstImage) return;

    const preload = new Image();
    preload.fetchPriority = "low";
    preload.src = firstImage;
  }, [firstImage]);

  // Keep the monthly records in both cases. Only the active round changes.
  function playSelectedMonth() {
    const previous = savedProgress ?? defaultGame1Progress(questions);

    const freshRound = {
      questionIndex: 0,
      selectedAnswer: null,
      feedback: null,
      incorrectAttempts: 0,
      score: 0,
      isComplete: false,
    };

    saveGame1Progress({
      ...previous,
      month: selectedMonth,
      ...(canResume ? {} : freshRound),
    });

    navigate("/game1/play");
  }

  function restartProgress() {
    if (isResetting) return;

    // Clear saved progress immediately, even if the player leaves mid-animation.
    // Keep the old stars on screen briefly so the reset has a visible transition.
    clearGame1Progress();

    // Start the seasonal crossfade while the stars are still visible.
    // The active month stays in place until the reset animation is complete.
    setBackgroundMonth(firstMonth);

    function showFreshProgress() {
      setSavedProgress(null);
      setSelectedMonth(firstMonth);
      setMonthWasSelected(false);
      setIsResetting(false);
      // Allow the final reset render to replace animated stars before cleanup.
      window.requestAnimationFrame(() => {
        resetAnimationsRef.current.forEach((animation) => animation.cancel());
        resetAnimationsRef.current = [];
      });
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !monthListRef.current?.animate) {
      showFreshProgress();
      return;
    }

    setIsResetting(true);
    resetAnimationsRef.current = animateReset(monthListRef.current, resetButtonRef.current);
    resetTimerRef.current = window.setTimeout(showFreshProgress, RESET_DURATION_MS);
  }

  return (
    <main className="screen game1-landing">
      <SeasonLayers month={backgroundMonth} isResetting={isResetting} />
      <div className="game1-landing__shell">
        <header className="game1-landing__header">
          <Link className="wooden-button game1-landing__back" to="/menu">
            <span aria-hidden="true"></span> Apaja'si
          </Link>
          <h1>Pictionary</h1>
        </header>

        <div className="game1-landing__welcome">
          <img className="game1-landing__character" src={character} alt="" />

          <section
            className="game1-landing__instructions game1-landing__panel"
            aria-labelledby="game1-landing-title"
          >
            <div className="game1-landing__intro">
              <WelcomeMikmawStar />
              <h2 id="game1-landing-title">
                Pjila'si
              </h2>
              <WelcomeMikmawStar />
            </div>

            <MonthProgress
              savedProgress={savedProgress}
              selectedMonth={selectedMonth}
              onSelectMonth={chooseMonth}
              listRef={monthListRef}
              disabled={isResetting}
            />

            <div className="game1-landing__footer">
              <div className="game1-landing__actions">
                <button
                  type="button"
                  className="wooden-button game1-landing__play"
                  onClick={playSelectedMonth}
                  disabled={isResetting}
                >
                  Mila'si
                </button>
                <button
                  ref={resetButtonRef}
                  className="wooden-button game1-landing__reset"
                  type="button"
                  disabled={isResetting}
                  onClick={restartProgress}
                >
                  I'li poqtamkiaq
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
