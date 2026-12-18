/**
 * PICTIONARY — ANSWER BUTTON
 *
 * Displays one answer choice. Game1 determines which answer is selected,
 * whether interaction is disabled and what happens when a choice is pressed.
 * Shared appearance and interaction states are defined in components.css.
 */

// answer: displayed answer text.
// selected: marks the active choice with the is-selected modifier.
// disabled: the parent controls when input is unavailable.
// onClick: callback that handles the player's choice.

export default function AnswerButton({
  answer,
  selected,
  disabled,
  onClick,
}) {
  // Use a native button so keyboard activation and the disabled attribute work.
  return (
    <button
      type="button"
      className={`answer-button${selected ? " is-selected" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
    >
      {/* Keep the given answer text unchanged. */}
      {answer}
    </button>
  );
}
