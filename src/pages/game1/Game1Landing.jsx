import { useEffect, useState } from "react";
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

// All three background layers stay mounted so opacity can animate between
// seasons without flashing or waiting for a new background to load.
const seasonBackgrounds = [
  getGame1SeasonBackground("September"),
  getGame1SeasonBackground("December"),
  getGame1SeasonBackground("March"),
];


function monthName(month) {
  return String(month ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim();
}

// Uses the four-colour star artwork already used in the Game 1 score display.
function ProgressStar({ filled }) {
  return (
    <svg className={`game1-landing__star${filled ? " game1-landing__star--earned" : ""}`}
      viewBox="0 0 100 100" aria-hidden="true">
      {filled ? (
        <>
          <polygon points="50,50 17.5,17.5 41.2,28.75 50,4 58.8,28.75 82.5,17.5" fill="#fff" />
          <polygon points="50,50 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5" fill="#fec701" />
          <polygon points="50,50 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5" fill="#df0113" />
          <polygon points="50,50 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75" fill="#161615" />
        </>
      ) : null}
      <polygon
        points="50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75"
        fill={filled ? "none" : "#a7aaa6"} stroke="#25221d"
        strokeWidth="4" strokeLinejoin="round"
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

function MonthProgress({ savedProgress, selectedMonth, onSelectMonth }) {
  const completedMonths = savedProgress?.completedMonths ?? [];
  const monthScores = savedProgress?.monthScores ?? {};

  const rows = months.map((month) => {
    const questionCount = questions.filter((q) => (q.month || "September") === month).length;
    const done = completedMonths.includes(month);
    const earned = done ? questionCount : Math.min(questionCount, monthScores[month] ?? 0);
    return { month, name: monthName(month), done, earned, questionCount };
  });
  const earnedTotal = rows.reduce((sum, row) => sum + row.earned, 0);
  const questionTotal = rows.reduce((sum, row) => sum + row.questionCount, 0);

  return (
    <div className="game1-landing__journey game1-landing__panel-body">
      <div className="game1-landing__journey-head">
        <span className="game1-landing__star-total">{earnedTotal} / {questionTotal} stars</span>
      </div>
      <div className="game1-landing__month-list" aria-label="Monthly Pictionary progress">
        {rows.map(({ month, name, done, earned, questionCount }) => (
          <button
            key={month}
            type="button"
            className={`game1-landing__month${done ? " game1-landing__month--complete" : ""}${selectedMonth === month ? " game1-landing__month--selected" : ""}`}
            onClick={() => onSelectMonth(month)}
            aria-pressed={selectedMonth === month}
            aria-label={`Select ${name}${done ? ", completed" : ""}`}>
            <span className="game1-landing__month-main">
              <span className="game1-landing__month-name">{name}</span>
              <span className="game1-landing__month-stars" role="img"
                aria-label={`${name}: ${earned} of ${questionCount} stars${done ? ", completed" : ""}`}>
                {Array.from({ length: questionCount }, (_, index) => (
                  <ProgressStar key={index} filled={index < earned} />
                ))}
              </span>
            </span>
            <span className={`game1-landing__month-check${done ? " game1-landing__month-check--done" : ""}`}
              aria-label={done ? "Completed" : "Not completed"}>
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
  const [savedProgress] = useState(() => readGame1Progress(questions));
  const [selectedMonth, setSelectedMonth] = useState(savedProgress?.month ?? months[0]);
  const [monthWasClicked, setMonthWasClicked] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  function chooseMonth(month) {
    setSelectedMonth(month);
    setMonthWasClicked(true);
  }

  function playSelectedMonth() {
    // Pressing Play immediately resumes the previous game. Choosing any month
    // first starts that month at Question 1, without deleting earned stars.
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
    // Preload the question the player will actually resume.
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
    clearGame1Progress();
    navigate("/game1/play");
  }

  const selectedBackground = getGame1SeasonBackground(selectedMonth);

  return (
    <main className="screen game1-landing">
      <div className="game1-landing__season-layers" aria-hidden="true">
        {seasonBackgrounds.map((background) => (
          <div
            key={background}
            className={`game1-landing__season-layer${selectedBackground === background ? " game1-landing__season-layer--active" : ""}`}
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(3, 18, 18, 0.56), rgba(3, 18, 18, 0.64)), url("${background}")`,
            }}
          />
        ))}
      </div>
      <div className="game1-landing__shell">
        <header className="game1-landing__header">
          <Link className="wooden-button game1-landing__back" to="/menu">
            <span aria-hidden="true">←</span> Back
          </Link>
          <h1>Pictionary</h1>
        </header>

        <div className="game1-landing__welcome">
          <img className="game1-landing__character" src={character} alt="" />

          <section className={`game1-landing__instructions game1-landing__panel${showInstructions ? " game1-landing__panel--howto" : ""}`}
            aria-labelledby="game1-landing-title">
            <div className="game1-landing__intro">
              <WelcomeMikmawStar />
              <h2 id="game1-landing-title" key={showInstructions ? "title-help" : "title-progress"}>
                {showInstructions ? "How to play" : "Welcome!"}
              </h2>
              <WelcomeMikmawStar />
            </div>

            {showInstructions ? (
              <div className="game1-landing__howto game1-landing__panel-body" key="instructions">
                <ol>
                  <li>Tap a month on the Welcome screen, then press Play.</li>
                  <li>Look at the picture and find the blank in the sentence.</li>
                  <li>Tap the speaker beside a word to hear it in Mi’kmaw.</li>
                  <li>Choose the missing word to complete the sentence.</li>
                </ol>
                <p>Got it right? Tap <strong>Next Question</strong> to keep going.
                  Finish all the questions in a month to earn its completion tick!</p>
              </div>
            ) : (
              <MonthProgress
                key="progress"
                savedProgress={savedProgress}
                selectedMonth={selectedMonth}
                onSelectMonth={chooseMonth}
              />
            )}


            <div className="game1-landing__footer">
              <div className="game1-landing__actions">
                <button
                  type="button"
                  className="wooden-button game1-landing__play"
                  onClick={playSelectedMonth}
                >
                  Play
                </button>
                <button className="wooden-button game1-landing__reset"
                  type="button" onClick={restartProgress}>Restart</button>
              </div>

              <button type="button" className="game1-landing__toggle"
                aria-expanded={showInstructions}
                onClick={() => setShowInstructions((previous) => !previous)}
                aria-label={showInstructions ? "Return to monthly progress" : "Show how to play instructions"}>
                {showInstructions ? "← Progress" : "How to play →"}
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
