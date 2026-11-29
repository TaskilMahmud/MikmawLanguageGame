import { useState } from "react";
import WoodenButton from "./WoodenButton";
import FeedbackMessage from "./FeedbackMessage";
import "../styles/game1CorrectSentence.css";
import { audioFiles } from "../data/game1Questions";
/**
 * Displays the full Mi'kmaw sentence after a correct answer.
 * The correct Mi'kmaw word to highlight comes from game1Questions.js.
 * On incorrect attempts we continue showing the blank question as before.
 */
function CompletedSentence({ sentence, highlightedText }) {
  if (!sentence) return null;
  if (!highlightedText) return sentence;

  const start = sentence.toLocaleLowerCase().indexOf(highlightedText.toLocaleLowerCase());
  if (start === -1) return sentence;

  const end = start + highlightedText.length;
  return (
    <>
      {sentence.slice(0, start)}
      <span className="game1-correct-word">{sentence.slice(start, end)}</span>
      {sentence.slice(end)}
    </>
  );
}
// Plays one word at a time.
let currentAudio = null;

function playWord(mikmaw) {
  const file = audioFiles[mikmaw.toLowerCase()];
  if (!file) return;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  currentAudio = new Audio(`${import.meta.env.BASE_URL}audio/${file}`);
  currentAudio.play().catch(() => {});
}
export default function QuestionBox({
  thumbnail,
  questionText,
  correctSentence,
  highlightedText,
  feedback,
  incorrectAttempts,
  onNext,
  nextLabel,
  dictionaryQuestions = [],
  progress,
  children,
}) {
  const [showDictionary, setShowDictionary] = useState(false);
  const answeredCorrectly = feedback === "correct";

  const entries = dictionaryQuestions.map((q) => ({
    english: q.englishAnswer ?? q.correctAnswer,
    mikmaw: q.correctAnswer,
    image: q.image,
    sentence: q.correctSentence,
  }));

  return (
    <>
      <section className="question-box" aria-label="Current question">
        <div className="question-toolbar">
          <p className="question-progress">{progress}</p>
          <WoodenButton
            className="question-dictionary"
            onClick={() => setShowDictionary(true)}
          >
            Dictionary
          </WoodenButton>
        </div>

        <div className="question-prompt">
          <div className="question-picture">
            <img src={thumbnail} alt="" />
          </div>
          <h2 className="question-text" aria-live="polite" aria-atomic="true">
            {answeredCorrectly && correctSentence ? (
              <CompletedSentence
                sentence={correctSentence}
                highlightedText={highlightedText}
              />
            ) : (
              questionText
            )}
          </h2>
        </div>

        <div className="question-choices">
          <p className="question-instruction">
            Tap a word to answer. Tap its speaker to listen.
          </p>
          {children}
        </div>

        <div className="question-result">
          <div className="question-feedback">
            <FeedbackMessage
              key={feedback === "incorrect" ? incorrectAttempts : feedback}
              feedback={feedback}
            />
          </div>

          <div className="question-next-slot">
            {answeredCorrectly && (
              <WoodenButton className="question-next" onClick={onNext}>
                {nextLabel}
              </WoodenButton>
            )}
          </div>
        </div>
      </section>

      {showDictionary && (
        <Dictionary entries={entries} onClose={() => setShowDictionary(false)} />
      )}
    </>
  );
}

function Dictionary({ entries, onClose }) {
  return (
    <div className="dict-overlay" onClick={onClose}>
      <div className="dict-panel" onClick={(event) => event.stopPropagation()}>
        <button className="dict-close" onClick={onClose}>
          Close
        </button>
        <h2 className="dict-title">Dictionary</h2>

        <div className="dict-grid">
          {entries.map((entry, index) => (
            <DictionaryCard key={`${entry.english}-${index}`} entry={entry} />
          ))}
        </div>
      </div>
    </div>
  );
}

function DictionaryCard({ entry }) {
  const [flipped, setFlipped] = useState(false);

  function handleClick() {
    const next = !flipped;
    setFlipped(next);

    // Play the pronunciation when flipping to the picture.
    if (next) playWord(entry.mikmaw);
  }

  return (
    <div
      className={`dict-card ${flipped ? "is-flipped" : ""}`}
      onClick={handleClick}
    >
      <div className="dict-inner">
        {/* FRONT: the Mi'kmaw word */}
        <div className="dict-face dict-front dict-word">
          <strong>{entry.mikmaw}</strong>
          <span>({entry.english})</span>
        </div>

        {/* BACK: the picture with the Mi'kmaw sentence */}
        <div className="dict-face dict-back dict-picture">
          <img src={entry.image} alt={entry.english} />
          {entry.sentence && (
            <div className="dict-sentence">{entry.sentence}</div>
          )}
        </div>
      </div>
    </div>
  );
}