import { useState } from "react";
import WoodenButton from "./WoodenButton";
import FeedbackMessage from "./FeedbackMessage";
import { audioFiles } from "../data/game1Questions";

/**
 * PICTIONARY QUESTION PANEL AND DICTIONARY
 * --------------------------------------
 * This file defines the reusable question UI and its dictionary pop-up.
 *
 * Styling:
 *   - Game1.jsx imports styles/game1.css for the question, dictionary,
 *     completed-sentence highlights and animations.
 *   - The old game1CorrectSentence.css stylesheet has been consolidated
 *     into game1.css, so it is no longer imported here.
 *
 * Responsibilities:
 *   1. Show the current question, answer choices and progress stars.
 *   2. Reveal the completed Mi'kmaw sentence after a correct answer.
 *   3. Display feedback and the Continue button when appropriate.
 *   4. Render the vocabulary dictionary with optional audio pronunciation.
 *
 * Game1.jsx owns scoring, persistence and question navigation; this
 * component only renders the data and calls the callbacks it receives.
 */

// ---------------------------------------------------------------------------
// COMPLETED SENTENCE
// ---------------------------------------------------------------------------

/**
 * Once the player answers correctly, show the full sentence and highlight
 * the newly learned word. The source text and highlighted word are supplied
 * by the course question data, not reconstructed from the answer buttons.
 */
function CompletedSentence({ sentence, highlightedText }) {
  // A missing sentence produces no content. A missing highlight simply means
  // we show the complete sentence without a green word.
  if (!sentence) return null;
  if (!highlightedText) return sentence;

  // Match without requiring identical capitalization. Do not change the
  // original Mi'kmaw spelling or case in the displayed sentence.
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

// ---------------------------------------------------------------------------
// DICTIONARY PRONUNCIATION
// ---------------------------------------------------------------------------

// The module-level player ensures that two dictionary words never overlap
// when a child quickly flips from one flashcard to the next.
let currentAudio = null;

function playWord(mikmaw) {
  // The question data maps the lower-case word to its recording filename.
  const file = audioFiles[mikmaw.toLowerCase()];
  if (!file) return;

  // Stop an earlier recording before playing the newly selected word.
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  currentAudio = new Audio(`${import.meta.env.BASE_URL}audio/${file}`);
  // A browser may block playback; an unavailable recording should not break
  // the dictionary card or the rest of the game.
  currentAudio.play().catch(() => {});
}

// ---------------------------------------------------------------------------
// QUESTION VIEW
// ---------------------------------------------------------------------------

/**
 * Props supplied by Game1.jsx:
 *   questionText        The current sentence with a blank to fill.
 *   correctSentence     The complete sentence after a correct answer.
 *   highlightedText     The correct word to emphasize in green.
 *   feedback            "correct", "incorrect", or null.
 *   incorrectAttempts   Used to restart incorrect-feedback animation.
 *   stars               React elements for the current question's progress.
 *   children            Answer buttons supplied by the parent game.
 *   onNext              Advances or finishes the month.
 *   dictionaryQuestions Previously unlocked vocabulary for the dictionary.
 */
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
  dictionaryOpen = false,
  onCloseDictionary,
  stars,
  children,
}) {
  const answeredCorrectly = feedback === "correct";

  // Prepare dictionary cards once from the unlocked question data. Preserve
  // the English meaning, Mi'kmaw vocabulary, picture and complete sentence.
  const entries = dictionaryQuestions.map((q) => ({
    english: q.englishAnswer ?? q.correctAnswer,
    mikmaw: q.correctAnswer,
    image: q.image,
    sentence: q.correctSentence,
  }));

  return (
    <>
      <section className="question-box" aria-label="Current question">
        {/* Progress belongs above the question, not in the page header. */}
        <div className="question-toolbar question-toolbar--stars">
          {stars}
        </div>

        {/* The thumbnail and sentence share one row. Keep the question blank
            until the player has selected the correct answer. */}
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

        {/* Answer choices and their audio buttons come from Game1.jsx.
            Keeping them as children avoids duplicating scoring logic. */}
        <div className="question-choices">
          {children}
        </div>

        {/* Feedback stays in a fixed area to reduce layout jumps. The key
            makes each new incorrect attempt replay its feedback animation. */}
        <div className="question-result">
          <div className="question-feedback">
            <FeedbackMessage
              key={feedback === "incorrect" ? incorrectAttempts : feedback}
              feedback={feedback}
            />
          </div>

          {/* Only a correct answer unlocks the Continue / Finish action.
              The parent decides what clicking this button should do. */}
          <div className="question-next-slot">
            {answeredCorrectly && (
              <WoodenButton className="question-next" onClick={onNext}>
                {nextLabel}
              </WoodenButton>
            )}
          </div>
        </div>
      </section>

      {/* Mount the dictionary only when requested. This prevents its overlay
          from covering the question or intercepting taps during gameplay. */}
      {dictionaryOpen && (
        <Dictionary entries={entries} onClose={onCloseDictionary} />
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// DICTIONARY POP-UP
// ---------------------------------------------------------------------------

/**
 * The backdrop closes the dictionary when tapped. Clicking inside the panel
 * must not propagate to the backdrop or the pop-up would close immediately.
 */
export function Dictionary({ entries, onClose }) {
  return (
    <div className="dict-overlay" onClick={onClose}>
      <div className="dict-panel" aria-label="Dictionary" onClick={(event) => event.stopPropagation()}>
        <div className="dict-actions">
          <button type="button" className="dict-close" onClick={onClose}>
            gepsoqpit
          </button>
        </div>

        {/* Every unlocked word gets a separately interactive flashcard. */}
        <div className="dict-grid">
          {entries.map((entry, index) => (
            <DictionaryCard key={`${entry.english}-${index}`} entry={entry} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// DICTIONARY FLIP CARD
// ---------------------------------------------------------------------------

/**
 * Front: the Mi'kmaw word and English meaning.
 * Back: the illustration and its full Mi'kmaw example sentence.
 *
 * Turning to the picture plays the word recording once. Turning back to the
 * word does not trigger another recording. CSS handles the 3D flip animation.
 */
function DictionaryCard({ entry }) {
  const [flipped, setFlipped] = useState(false);

  function handleClick() {
    const next = !flipped;
    setFlipped(next);

    // Read the vocabulary aloud only when revealing the picture side.
    if (next) playWord(entry.mikmaw);
  }

  return (
    <div
      className={`dict-card ${flipped ? "is-flipped" : ""}`}
      onClick={handleClick}
    >
      <div className="dict-inner">
        {/* Front: Mi'kmaw vocabulary, with its English meaning for reference. */}
        <div className="dict-face dict-front dict-word">
          <strong>{entry.mikmaw}</strong>
          <span>({entry.english})</span>
        </div>

        {/* Back: picture plus the sentence from the question data. */}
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
