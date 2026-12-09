import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getGame1SeasonBackground } from "../../data/game1SeasonBackground";
import character from "../../assets/game1-girl-pointing.webp";
import { questions } from "../../data/game1Questions";
import {
  clearGame1Progress,
  defaultGame1Progress,
  readGame1Progress,
  saveGame1Progress,
} from "../../data/game1Progress";

import "../../styles/game1Landing.css";

const months = [...new Set(questions.map((q) => q.month || "September"))];

// Keep all three seasonal backgrounds preloaded for smooth crossfades.
const seasonBackgrounds = [
  getGame1SeasonBackground("September"),
  getGame1SeasonBackground("December"),
  getGame1SeasonBackground("March"),
];

function monthName(month) {
  return String(month ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim();
}

// Month-specific stars remain; only the aggregate 6 / 21 counter is removed.
function ProgressStar({ filled }) {
  return (
    <svg
      className={`game1-landing__star${filled ? " game1-landing__star--earned" : ""}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {/* The grey star stays underneath so earned colours can spin away on reset. */}
      <polygon
        points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
        fill="#a7aaa6"
      />
      {filled && (
        <g className="game1-landing__star-colours" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <polygon points="50,50 17.5,17.5 41.2,28.75 50,4 58.8,28.75 82.5,17.5" fill="#fff" />
          <polygon points="50,50 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5" fill="#fec701" />
          <polygon points="50,50 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5" fill="#df0113" />
          <polygon points="50,50 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75" fill="#161615" />
        </g>
      )}
      <polygon
        points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
        fill="none"
        stroke="#25221d"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

function MonthProgress({ savedProgress, selectedMonth, onSelectMonth, listRef, disabled }) {
  const completedMonths = savedProgress?.completedMonths ?? [];
  const monthScores = savedProgress?.monthScores ?? {};

  const rows = months.map((month) => {
    const questionCount = questions.filter((q) => (q.month || "September") === month).length;
    const done = completedMonths.includes(month);
    const earned = done ? questionCount : Math.min(questionCount, monthScores[month] ?? 0);
    return { month, name: monthName(month), done, earned, questionCount };
  });

  return (
    <div className="game1-landing__journey game1-landing__panel-body">
      <div ref={listRef} className="game1-landing__month-list" aria-label="Monthly Pictionary progress" aria-busy={disabled}>
        {rows.map(({ month, name, done, earned, questionCount }) => (
          <button
            key={month}
            type="button"
            className={`game1-landing__month${done ? " game1-landing__month--complete" : ""}${selectedMonth === month ? " game1-landing__month--selected" : ""}`}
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

export default function Game1Landing() {
  const navigate = useNavigate();
  const [savedProgress, setSavedProgress] = useState(() => readGame1Progress(questions));
  const [selectedMonth, setSelectedMonth] = useState(savedProgress?.month ?? months[0]);
  // Keep the scenery independent from saved progress so it can fade while stars reset.
  const [backgroundMonth, setBackgroundMonth] = useState(selectedMonth);
  const [monthWasClicked, setMonthWasClicked] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const monthListRef = useRef(null);
  const resetButtonRef = useRef(null);
  const resetTimerRef = useRef(null);
  const resetAnimationsRef = useRef([]);

  useEffect(() => () => {
    window.clearTimeout(resetTimerRef.current);
    resetAnimationsRef.current.forEach((animation) => animation.cancel());
  }, []);

  function chooseMonth(month) {
    setSelectedMonth(month);
    setBackgroundMonth(month);
    setMonthWasClicked(true);
  }

  function playSelectedMonth() {
    // Play resumes the previous game unless the user selects a month first.
    const previous = savedProgress ?? defaultGame1Progress(questions);
    const resume = !monthWasClicked && previous.month === selectedMonth;

    saveGame1Progress({
      ...previous,
      month: selectedMonth,
      questionIndex: resume ? previous.questionIndex : 0,
      selectedAnswer: resume ? previous.selectedAnswer : null,
      feedback: resume ? previous.feedback : null,
      incorrectAttempts: resume ? previous.incorrectAttempts : 0,
      score: resume ? previous.score : 0,
      isComplete: resume ? previous.isComplete : false,
    });

    navigate("/game1/play");
  }

  useEffect(() => {
    const monthQuestions = questions.filter((q) => (q.month || "September") === selectedMonth);
    const questionIndex = !monthWasClicked && savedProgress?.month === selectedMonth
      ? savedProgress.questionIndex : 0;
    const questionImage = monthQuestions[questionIndex]?.image;
    if (!questionImage) return;

    const preload = new Image();
    preload.fetchPriority = "low";
    preload.src = questionImage;
  }, [savedProgress, selectedMonth, monthWasClicked]);

  function restartProgress() {
    if (isResetting) return;

    // Clear saved progress immediately, even if the player leaves mid-animation.
    // Keep the old stars on screen briefly so the reset has a visible transition.
    clearGame1Progress();

    // Start the seasonal crossfade on the click, not after the stars finish.
    // The active month stays in place until the reset animation is complete.
    setBackgroundMonth(months[0]);

    function showFreshProgress() {
      setSavedProgress(null);
      setSelectedMonth(months[0]);
      setMonthWasClicked(false);
      setIsResetting(false);
      // Allow the final reset render to replace animated stars before cleanup.
      window.requestAnimationFrame(() => {
        resetAnimationsRef.current.forEach((animation) => animation.cancel());
        resetAnimationsRef.current = [];
      });
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !monthListRef.current?.animate) {
      showFreshProgress();
      return;
    }

    setIsResetting(true);
    const animations = [];
    resetAnimationsRef.current = animations;
    const animate = (element, keyframes, options) => {
      if (!element?.animate) return;
      try {
        animations.push(element.animate(keyframes, { ...options, fill: "both" }));
      } catch {
        // Progress is still cleared if an animation is unsupported.
      }
    };

    // A gentle tap-and-bounce on the reset button itself.
    animate(resetButtonRef.current, [
      { transform: "scale(1)", offset: 0 },
      { transform: "scale(0.94)", offset: 0.18 },
      { transform: "scale(1.06)", offset: 0.55 },
      { transform: "scale(1)", offset: 1 },
    ], { duration: 630, easing: "ease-in-out" });

    // Coloured stars spin back into grey, one after another in reverse order.
    const stars = Array.from(monthListRef.current.querySelectorAll(".game1-landing__star-colours")).reverse();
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
    const checkmarks = monthListRef.current.querySelectorAll(".game1-landing__month-check--done");
    checkmarks.forEach((check, index) => {
      animate(check, [
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.18)", opacity: 0.8 },
        { transform: "scale(0.3)", opacity: 0 },
      ], { duration: 450, delay: 120 + index * 100, easing: "ease-in-out" });
    });

    // Still show a reset animation when no stars have been earned yet.
    // Leave enough time for the full background crossfade even with no earned stars.
    const duration = Math.max(1150, Math.min((stars.length - 1) * 32, 510) + 590);
    resetTimerRef.current = window.setTimeout(showFreshProgress, duration);
  }

  const selectedBackground = getGame1SeasonBackground(backgroundMonth);

  return (
    <main className="screen game1-landing">
      <div className="game1-landing__season-layers" aria-hidden="true">
        {seasonBackgrounds.map((background) => (
          <div
            key={background}
            className={`game1-landing__season-layer${selectedBackground === background ? " game1-landing__season-layer--active" : ""}`}
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(3, 18, 18, 0.56), rgba(3, 18, 18, 0.64)), url("${background}")`,
              // Existing CSS already crossfades the layers; give resets a softer, longer fade.
              transitionDuration: isResetting ? "1100ms" : undefined,
            }}
          />
        ))}
      </div>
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
