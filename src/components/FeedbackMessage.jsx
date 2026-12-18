/**
 * PICTIONARY — FEEDBACK MESSAGE
 *
 * Displays the Mi’kmaw feedback for an answered question. The parent supplies
 * the feedback state; components.css controls the correct/incorrect colors.
 */

// No feedback state means no message is rendered.
export default function FeedbackMessage({ feedback }) {
  if (!feedback) return null;


  // role="status" announces updates to assistive technology; lang="mic" marks the language.
  return (
    <div
      className={`feedback-message feedback-message--${feedback}`}
      role="status"
      lang="mic"
    >
      {/* Keep the original correct and retry translations. */}
      {feedback === "correct"
        ? "Tetpaqa'q Kelu'lk tela'teken"
        : "Me' mna'q"}
    </div>
  );
}
