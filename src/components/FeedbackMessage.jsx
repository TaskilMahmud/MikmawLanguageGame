/* Game 1 correct and incorrect response messages. */
export default function FeedbackMessage({ feedback }) {
  if (!feedback) return null;

  return (
    <div
      className={`feedback-message feedback-message--${feedback}`}
      role="status"
      lang="mic"
    >
      {feedback === "correct"
        ? "Tetpaqa'q Kelu'lk tela'teken"
        : "Me' mna'q"}
    </div>
  );
}
