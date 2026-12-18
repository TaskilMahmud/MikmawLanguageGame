/**
 * PICTIONARY — SAVED PROGRESS
 *
 * Responsible for reading, validating, migrating, writing and clearing
 * Game 1 progress in this browser's localStorage. The game and its landing
 * page use the same saved state, so monthly star counts remain consistent.
 */

// ============================================================================
// 1. Storage key and default progress
// Keep the key unchanged so existing installations can resume their saves.
// ============================================================================

const STORAGE_KEY = "mikmaw-game1-progress-v1";

// Construct a fresh state using the first curriculum month as the starting point.
export function defaultGame1Progress(questions) {
  const firstMonth = questions[0]?.month || "September";
  return {
    // Current position and answer state.
    month: firstMonth,
    questionIndex: 0,
    selectedAnswer: null,
    feedback: null,
    // Current month score and cumulative progress.
    incorrectAttempts: 0,
    score: 0,
    isComplete: false,
    completedMonths: [],
    monthScores: {},
  };
}

// ============================================================================
// 2. Read and validate saved progress
// Validate stored values against the current questions before presenting them.
// ============================================================================
/** Returns null when the player has no valid saved progress. */
export function readGame1Progress(questions) {
  try {
    // Missing, invalid or blocked storage returns null rather than crashing.
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return null;

    // Build the current list of valid curriculum months.
    const months = [...new Set(questions.map((q) => q.month || "September"))];
    if (!months.includes(saved.month)) return null;

    // Restrict the question index and score to the saved month.
    const monthQuestions = questions.filter((q) => (q.month || "September") === saved.month);
    if (!monthQuestions.length) return null;

    // Clamp positions in case the curriculum changed after a save.
    const questionIndex = Number.isInteger(saved.questionIndex)
      ? Math.max(0, Math.min(saved.questionIndex, monthQuestions.length - 1))
      : 0;
    const question = monthQuestions[questionIndex];

    // A month can be complete only if the stored position is the final question.
    const isComplete = saved.isComplete === true && questionIndex === monthQuestions.length - 1;

    // Record every completed month, not just the currently selected month.
    // Older saves had only isComplete, so migrate those automatically.
    const completedMonths = Array.isArray(saved.completedMonths)
      ? [...new Set(saved.completedMonths.filter((month) => months.includes(month)))]
      : [];
    if (isComplete && !completedMonths.includes(saved.month)) {
      completedMonths.push(saved.month);
    }

    // Normalize feedback to the recognized states before migrating old answers.
    let feedback = saved.feedback === "correct" || saved.feedback === "incorrect"
      ? saved.feedback
      : null;
    let selectedAnswer = saved.selectedAnswer;

    // Migrate older English answers and earlier Mi'kmaw spelling variants
    // without losing a correct-answer state or resetting earned stars.
    if (feedback === "correct" && typeof selectedAnswer === "string") {
      const previousAnswer = selectedAnswer.trim().toLocaleLowerCase();
      const acceptedEarlierAnswers = [
        question.englishAnswer,
        ...(question.legacyAnswers ?? []),
      ].filter((answer) => typeof answer === "string");

      if (acceptedEarlierAnswers.some(
        (answer) => answer.trim().toLocaleLowerCase() === previousAnswer
      )) {
        selectedAnswer = question.correctAnswer;
      }
    }

    // Prevent a stale/invalid answer from locking a question.
    if (feedback === "correct" && selectedAnswer !== question.correctAnswer) {
      feedback = null;
      selectedAnswer = null;
    } else if (feedback !== "correct") {
      selectedAnswer = null;
    }

    // Coerce invalid counters to zero and prevent negative attempt counts.
    const incorrectAttempts = Number.isInteger(saved.incorrectAttempts)
      ? Math.max(0, saved.incorrectAttempts)
      : 0;
    // A saved score cannot exceed the number of questions or the current position.
    const score = Number.isInteger(saved.score)
      ? Math.max(0, Math.min(saved.score, monthQuestions.length, questionIndex + 1))
      : 0;

    // Keep a high-water mark for each month. This also migrates older saved
    // progress, which only held the active month's score and completion ticks.
    const monthScores = {};
    for (const month of months) {
      const total = questions.filter((q) => (q.month || "September") === month).length;
      // Start with the prior high-water mark for this month, if it is valid.
      const rawStars = saved.monthScores?.[month];
      const storedStars = Number.isInteger(rawStars) && rawStars >= 0
        ? Math.min(rawStars, total)
        : 0;
      // Merge the active score and previously completed months without erasing stars.
      const currentStars = month === saved.month ? score : 0;
      const completedStars = completedMonths.includes(month) ? total : 0;
      monthScores[month] = Math.max(storedStars, currentStars, completedStars);
    }

    // Return a validated object with the same shape as newly created progress.
    return {
      month: saved.month,
      questionIndex,
      selectedAnswer,
      feedback,
      incorrectAttempts,
      score,
      isComplete,
      completedMonths,
      monthScores,
    };
  } catch {
    // Storage can be unavailable in private mode or restricted browsers.
    return null;
  }
}

// ============================================================================
// 3. Load or create progress
// When no valid save exists, initialize a new game using the supplied curriculum.
// ============================================================================
export function loadGame1Progress(questions) {
  return readGame1Progress(questions) ?? defaultGame1Progress(questions);
}

// ============================================================================
// 4. Persist progress
// Serialize the state after gameplay updates; storage errors remain nonfatal.
// ============================================================================
export function saveGame1Progress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // The game still works without storage, but won't resume after leaving.
  }
}

// ============================================================================
// 5. Clear progress
// Remove only the Pictionary progress key so other stored game data is unaffected.
// ============================================================================
export function clearGame1Progress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // No saved entry to remove if storage is blocked.
  }
}
