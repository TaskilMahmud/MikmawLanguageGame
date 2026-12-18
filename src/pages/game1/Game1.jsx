import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import WoodenButton from "../../components/WoodenButton";
import AnswerButton from "../../components/AnswerButton";
import QuestionBox, { Dictionary } from "../../components/QuestionBox";
import { questions, audioFiles } from "../../data/game1Questions";
import {
  loadGame1Progress,
  saveGame1Progress,
  clearGame1Progress,
} from "../../data/game1Progress";

import { getGame1SeasonBackground } from "../../data/game1SeasonBackground";
import happyGirl from "../../assets/game1-happy-girl.webp";
import speakerIcon from "../../assets/goat-island/speaker-icon.webp";
import thumbnail from "../../assets/thumbnail.webp";

import "../../styles/game1.css";
import "../../styles/game1Landing.css";

// Month order follows the question bank so the selector, dictionary and
// next-month button all use the same sequence.
function questionMonth(question) {
  return question.month || "September";
}

const availableMonths = [...new Set(questions.map(questionMonth))];

// Only change the displayed label. Keep the stored month identifier unchanged.
function displayMonthName(month) {
  return String(month ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim();
}

// Confetti uses a repeating palette and a second, faster group of pieces.
const regularConfettiCount = 22;
const confettiDurations = [
  ...Array.from({ length: regularConfettiCount }, (_, index) => 3.2 + (index % 4) * 0.25),
  2.65, 2.8, 2.7, 2.9, 2.75,
  1.85, 2.1, 1.95, 2.15, 1.9,
];

// Fixed positions keep the celebration consistent and avoid a new animation on re-render.
const confetti = confettiDurations.map((duration, index) => ({
  left: `${4 + ((index * 43) % 92)}%`,
  delay: `${(index % 7) * (index < regularConfettiCount ? 0.11 : 0.04)}s`,
  duration: `${duration}s`,
  color: ["#e7b339", "#d86d52", "#4c966d", "#7c9ec7", "#cc87a3"][index % 5],
}));

function Confetti() {
  return (
    <div className="game1-complete-confetti" aria-hidden="true">
      {confetti.map((piece, index) => (
        <span
          key={index}
          className="game1-complete-confetti-piece"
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

// Both score displays use the same geometry. Sector order also determines
// the colour reveal sequence on the completion screen.
const STAR_OUTLINE = "50,4 58.8,28.75 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75";
const STAR_SECTORS = [
  { points: "50,50 17.5,17.5 41.2,28.75 50,4 58.8,28.75 82.5,17.5", fill: "#fefefe" },
  { points: "50,50 82.5,17.5 71.25,41.2 96,50 71.25,58.8 82.5,82.5", fill: "#fec701" },
  { points: "50,50 82.5,82.5 58.8,71.25 50,96 41.2,71.25 17.5,82.5", fill: "#df0113" },
  { points: "50,50 17.5,82.5 28.75,58.8 4,50 28.75,41.2 17.5,17.5 41.2,28.75", fill: "#161615" },
];

// The question panel spins only the most recently earned star.
function MikmawStar({ filled, index, spinOnEarn }) {
  const starRef = useRef(null);

  useEffect(() => {
    if (!spinOnEarn || !starRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Animate only the star that has just been earned, once, through 360 degrees.
    // The browser restores its normal filled-star appearance when the spin ends.
    const animation = starRef.current.animate(
      [
        { transform: "scale(1.12) rotate(0deg)", offset: 0 },
        { transform: "scale(1.23) rotate(245deg)", offset: 0.65 },
        { transform: "scale(1.12) rotate(360deg)", offset: 1 },
      ],
      {
        duration: 850,
        easing: "cubic-bezier(0.22, 0.85, 0.25, 1)",
        iterations: 1,
      }
    );

    return () => animation.cancel();
  }, [spinOnEarn]);

  return (
    <svg
      ref={starRef}
      className={`game1-star game1-star--${filled ? "filled" : "empty"}`}
      style={{
        transformOrigin: "center center",
        transformBox: "fill-box",
      }}
      viewBox="0 0 100 100"
      width={34}
      height={34}
      aria-hidden="true"
    >
      {filled && (
        <g>
          {STAR_SECTORS.map(({ points, fill }) => (
            <polygon key={fill} points={points} fill={fill} />
          ))}
        </g>
      )}
      <polygon
        points={STAR_OUTLINE}
        fill={filled ? "none" : "#9e9e9e"}
        stroke="#0b0b0b"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <title>{`Star ${index + 1}`}</title>
    </svg>
  );
}

// Each question contributes one slot. Remember the previous score so a
// restored game starts with its stars already in place.
function MikmawStarsTracker({ score, total }) {
  const safeTotal = Math.max(1, total);
  const previousScoreRef = useRef(score);
  const [newlyEarnedStar, setNewlyEarnedStar] = useState(null);

  useEffect(() => {
    if (score > previousScoreRef.current) {
      setNewlyEarnedStar(Math.min(score, safeTotal) - 1);
    } else if (score < previousScoreRef.current) {
      setNewlyEarnedStar(null);
    }
    previousScoreRef.current = score;
  }, [score, safeTotal]);

  return (
    <div
      className="game1-stars game1-stars--header"
      role="img"
      aria-label={`${Math.min(score, safeTotal)} of ${safeTotal} stars earned`}
    >
      {Array.from({ length: safeTotal }, (_, index) => (
        <MikmawStar
          key={index}
          index={index}
          filled={index < score}
          spinOnEarn={index === newlyEarnedStar && index < score}
        />
      ))}
    </div>
  );
}

// The celebration always shows three stars. CSS animates each grey base
// first, then reveals its four coloured sectors at quarter-second intervals.
function CompletionStars() {
  return (
    <div
      className="game1-stars game1-stars--complete game1-stars--completion-sequence"
      role="img"
      aria-label="Three four-colour Mi'kmaw celebration stars"
    >
      {[0, 1, 2].map((starIndex) => (
        <svg
          key={starIndex}
          className="game1-completion-star"
          viewBox="0 0 100 100"
          width="72"
          height="72"
          aria-hidden="true"
          style={{
            "--game1-pop-delay": `${140 + starIndex * 210}ms`,
            "--game1-colour-start": `${400 + starIndex * 500}ms`,
          }}
        >
          <polygon points={STAR_OUTLINE} fill="#a9a9a9" />
          <g>
            {STAR_SECTORS.map(({ points, fill }, index) => (
              <polygon
                key={fill}
                className="game1-completion-sector"
                points={points}
                fill={fill}
                style={{ "--game1-sector-delay": `${index * 250}ms` }}
              />
            ))}
          </g>
          <polygon
            points={STAR_OUTLINE}
            fill="none"
            stroke="#0b0b0b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

// Pronunciation clips and feedback share one player. Starting a new clip
// interrupts the previous one without affecting the app's background music.
function useGameAudio() {
  const audioRef = useRef(null);

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }

  function playAudio(filename) {
    stopAudio();

    const audioPath = `${import.meta.env.BASE_URL}audio/${filename}`;
    const audio = new Audio(audioPath);
    audioRef.current = audio;

    // A quick second tap can abort the first play request.
    audio.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.warn("Unable to play audio:", filename, error);
      }
    });
  }

  function playAnswerAudio(answer) {
    const word = answer.trim().toLowerCase();
    const filename = audioFiles[word];

    if (!filename) {
      stopAudio();
      console.warn("No audio assigned for:", answer);
      return;
    }

    playAudio(filename);
  }

  // Stop playback even when the browser Back button leaves this page.
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return { playAudio, playAnswerAudio, stopAudio };
}

// Keep the finished-month actions separate from the question controls.
function MonthComplete({ month, nextMonth, onReplay, onNextMonth, onReset }) {
  return (
    <div className="game1-landing__welcome game1-complete-screen">
      <Confetti />
      <img
        className="game1-landing__character game1-complete-character"
        src={happyGirl}
        alt="Happy girl jumping with joy"
      />

      <section
        className="game1-landing__instructions game1-complete"
        aria-labelledby="game1-complete-title"
      >
        <div>
          <h1 id="game1-complete-title">{displayMonthName(month)} Complete!</h1>
          <p className="game1-complete__praise">
            <span className="game1-complete__emoji" aria-hidden="true">🎉</span>{" "}
            Great Job!{" "}
            <span className="game1-complete__emoji" aria-hidden="true">🌟</span>
          </p>
        </div>
        <CompletionStars />
        <div className="game1-complete__actions">
          <WoodenButton onClick={onReplay}>Mila'si Ap</WoodenButton>
          {nextMonth ? (
            <WoodenButton
              className="game1-landing__play"
              onClick={onNextMonth}
            >
              Mila'si {displayMonthName(nextMonth)}
            </WoodenButton>
          ) : (
            <WoodenButton
              className="game1-landing__play"
              onClick={onReset}
              title="Clear all Game 1 progress and start from the first month"
            >
              I'li poqtamkiaq
            </WoodenButton>
          )}
        </div>
      </section>
    </div>
  );
}

export default function Game1() {
  const navigate = useNavigate();
  const { playAudio, playAnswerAudio, stopAudio } = useGameAudio();

  // Read saved progress once when entering Game 1. Restores the same month,
  // question, score, and feedback even after leaving or refreshing the page.
  const [initialProgress] = useState(() => loadGame1Progress(questions));
  const [selectedMonth, setSelectedMonth] = useState(initialProgress.month);
  const [currentQuestion, setCurrentQuestion] = useState(initialProgress.questionIndex);
  const [selectedAnswer, setSelectedAnswer] = useState(initialProgress.selectedAnswer);
  const [feedback, setFeedback] = useState(initialProgress.feedback);
  const [incorrectAttempts, setIncorrectAttempts] = useState(initialProgress.incorrectAttempts);
  const [score, setScore] = useState(initialProgress.score);
  const [isComplete, setIsComplete] = useState(initialProgress.isComplete);
  const [completedMonths, setCompletedMonths] = useState(initialProgress.completedMonths);
  // Best stars earned in each month survive switching months or replaying.
  const [monthScores, setMonthScores] = useState(initialProgress.monthScores ?? {});
  const [showDictionary, setShowDictionary] = useState(false);

  // A new question or completion screen starts with the dictionary closed.
  useEffect(() => {
    setShowDictionary(false);
  }, [selectedMonth, currentQuestion, isComplete]);

  const selectedMonthIndex = availableMonths.indexOf(selectedMonth);
  const nextMonth = availableMonths[selectedMonthIndex + 1];
  const monthQuestions = questions.filter((item) => questionMonth(item) === selectedMonth);
  const question = monthQuestions[currentQuestion];
  const nextQuestionImage = monthQuestions[currentQuestion + 1]?.image;

  // The dictionary includes earlier months even if the player skipped them.
  const unlockedQuestions = questions.filter(
    (item) => availableMonths.indexOf(questionMonth(item)) <= selectedMonthIndex
  );

  // A new key remounts only the question visuals when the question changes.
  // Clicking an answer or opening the dictionary won't replay the entrance animations.
  const questionAnimationKey = `${selectedMonth}-${currentQuestion}`;

  // Save the full active state whenever it changes. This includes clicking
  // Next Question, changing month, submitting answers, and completing a month.
  useEffect(() => {
    saveGame1Progress({
      month: selectedMonth,
      questionIndex: currentQuestion,
      selectedAnswer,
      feedback,
      incorrectAttempts,
      score,
      isComplete,
      completedMonths,
      monthScores,
    });
  }, [
    selectedMonth,
    currentQuestion,
    selectedAnswer,
    feedback,
    incorrectAttempts,
    score,
    isComplete,
    completedMonths,
    monthScores,
  ]);

  // Let the visible question load first while the next picture downloads.
  useEffect(() => {
    if (!nextQuestionImage) return;

    const nextImage = new Image();
    nextImage.fetchPriority = "low";
    nextImage.src = nextQuestionImage;
  }, [nextQuestionImage]);

  // Replaying a month clears this round but keeps the best scores on record.
  function restartGame() {
    stopAudio();
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setFeedback(null);
    setIncorrectAttempts(0);
    setScore(0);
    setIsComplete(false);
  }

  function startMonth(month) {
    setSelectedMonth(month);
    restartGame();
  }

  // Only the full reset clears the history across all months.
  function restartAllProgress() {
    clearGame1Progress();
    startMonth(availableMonths[0]);
    setCompletedMonths([]);
    setMonthScores({});
  }

  // Lock the answer after success so repeated taps cannot earn extra stars.
  function handleAnswerClick(answer) {
    if (feedback === "correct") return;

    if (answer === question.correctAnswer) {
      setSelectedAnswer(answer);
      setFeedback("correct");
      const earnedScore = score + 1;
      setScore(earnedScore);
      // A shorter replay should never lower the saved best score.
      setMonthScores((previous) => ({
        ...previous,
        [selectedMonth]: Math.max(previous[selectedMonth] ?? 0, earnedScore),
      }));
      playAudio("congratulatory.mp3");
    } else {
      setFeedback("incorrect");
      setIncorrectAttempts((attempts) => attempts + 1);
      setSelectedAnswer(null);
      playAudio("tryagain.mp3");
    }
  }

  // The last Next tap marks the month complete and plays its chime.
  function handleNextQuestion() {
    if (feedback !== "correct") return;

    if (currentQuestion < monthQuestions.length - 1) {
      stopAudio();
      setCurrentQuestion((previous) => previous + 1);
      setSelectedAnswer(null);
      setFeedback(null);
    } else {
      playAudio("gameAudio1.wav");
      setIsComplete(true);
      setCompletedMonths((previous) =>
        previous.includes(selectedMonth) ? previous : [...previous, selectedMonth]
      );
    }
  }

  function handleBack() {
    stopAudio();
    navigate("/game1");
  }

  const background = getGame1SeasonBackground(selectedMonth);

  return (
    <main
      className="screen game1-screen"
      style={{
        "--game1-background": `linear-gradient(180deg, rgba(3, 18, 18, 0.70), rgba(3, 18, 18, 0.80)), url(${background})`,
      }}
    >
      <div className="game1-shell">
        <header className="game1-header">
          <div className="game1-header-left">
            <WoodenButton onClick={handleBack}>Apaja'si</WoodenButton>
            {(isComplete || question) && (
              <button
                type="button"
                className="game1-header-dictionary"
                onClick={() => setShowDictionary(true)}
                aria-label="Open dictionary"
                title="Dictionary"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true" focusable="false">
                  <path d="M12 7.5C9.1 5.5 6.2 5 3 5.3v13.3c3.2-.3 6.1.2 9 2.2" />
                  <path d="M12 7.5c2.9-2 5.8-2.5 9-2.2v13.3c-3.2-.3-6.1.2-9 2.2" />
                  <path d="M12 7.5v13.3" />
                </svg>
              </button>
            )}
          </div>

          <p className="game1-title">Pictionary</p>

          <div className="game1-month">
            <label htmlFor="month-select">Tepknusetewe'l</label>
            <span className="game1-month__select-wrap">
              <select
                id="month-select"
                value={selectedMonth}
                onChange={(event) => startMonth(event.target.value)}
                aria-label="Select a month (completed months have a checkmark)"
              >
                {availableMonths.map((month) => (
                  <option key={month} value={month}>
                    {displayMonthName(month)}{completedMonths.includes(month) && month !== selectedMonth ? " ✓" : ""}
                  </option>
                ))}
              </select>
              {completedMonths.includes(selectedMonth) && (
                <span
                  className="game1-month__check"
                  aria-label="Month completed"
                  title="Month completed"
                >
                  ✓
                </span>
              )}
            </span>
          </div>
        </header>

        {isComplete ? (
          <MonthComplete
            month={selectedMonth}
            nextMonth={nextMonth}
            onReplay={restartGame}
            onNextMonth={() => startMonth(nextMonth)}
            onReset={restartAllProgress}
          />
        ) : (
          <section
            className={`game1-layout${currentQuestion === 0 ? " game1-layout--opening" : ""}`}
            aria-label="Pictionary game"
          >
            {!question ? (
              <p className="game1-empty">
                No questions available for {displayMonthName(selectedMonth)}.
              </p>
            ) : (
              <>
                <img
                  key={`image-${questionAnimationKey}`}
                  className="game1-image"
                  src={question.image}
                  onLoad={(event) => event.currentTarget.setAttribute("data-image-loaded", "")}
                  fetchPriority="high"
                  alt="Question illustration"
                />

                <QuestionBox
                  key={`question-${questionAnimationKey}`}
                  thumbnail={thumbnail}
                  questionText={question.text}
                  correctSentence={question.correctSentence}
                  highlightedText={question.highlightedText}
                  feedback={feedback}
                  incorrectAttempts={incorrectAttempts}
                  onNext={handleNextQuestion}
                  nextLabel="Si'awi Mila'si"
                  dictionaryQuestions={unlockedQuestions}
                  dictionaryOpen={showDictionary}
                  onCloseDictionary={() => setShowDictionary(false)}
                  stars={<MikmawStarsTracker score={score} total={monthQuestions.length} />}
                >
                  <div
                    className="game1-answers"
                    role="group"
                    aria-label="Answer choices"
                  >
                    {question.answers.map((answer) => (
                      <div className="game1-answer-row" key={answer}>
                        <AnswerButton
                          answer={answer}
                          selected={selectedAnswer === answer}
                          disabled={feedback === "correct"}
                          onClick={() => handleAnswerClick(answer)}
                        />
                        <button
                          type="button"
                          className="game1-answer-audio"
                          aria-label={`Hear ${answer}`}
                          onClick={() => playAnswerAudio(answer)}
                        >
                          <img src={speakerIcon} alt="" />
                        </button>
                      </div>
                    ))}
                  </div>
                </QuestionBox>
              </>
            )}
          </section>
        )}
      </div>
      {/* QuestionBox owns the dictionary during play and unmounts on completion. */}
      {isComplete && showDictionary && (
        <Dictionary
          entries={unlockedQuestions.map((q) => ({
            english: q.englishAnswer ?? q.correctAnswer,
            mikmaw: q.correctAnswer,
            image: q.image,
            sentence: q.correctSentence,
          }))}
          onClose={() => setShowDictionary(false)}
        />
      )}
    </main>
  );
}
