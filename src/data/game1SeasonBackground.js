/**
 * PICTIONARY — SEASONAL BACKGROUNDS
 *
 * Map the existing curriculum month identifiers to the matching landscape.
 * This helper does not alter the original month identifiers used by saved
 * progress; it only selects an image for display.
 */

// ============================================================================
// 1. Import artwork
// ============================================================================
import fallBackground from "../assets/gm1FallBackground.webp";
import winterBackground from "../assets/gm1WinterBackground.webp";
import springBackground from "../assets/gm1SpringBackground.webp";

// ============================================================================
// 2. Curriculum month groups
// ============================================================================
// Seven months in order: two fall, three winter, two spring/summer.
const fallMonths = new Set(["september", "october"]);
const winterMonths = new Set(["november", "december", "january"]);
const summerMonths = new Set(["february", "march"]);

// ============================================================================
// 3. Choose the background
// Normalize the display month to English lowercase, then select the matching asset.
// ============================================================================
export function getGame1SeasonBackground(month) {
  // Stored identifiers include the English month in parentheses, e.g.
  // "Kesikewiku’s (December)". Keep those identifiers unchanged so
  // existing saved stars and question progress still work.
  // Handle missing month values safely. Extract an English month from parentheses if present.
  const monthText = String(month ?? "");
  const englishMonth = (monthText.match(/\(([^)]+)\)/)?.[1] ?? monthText)
    .trim()
    .toLowerCase();

  // Use the defined seasonal group and preserve fall as the default fallback.
  if (fallMonths.has(englishMonth)) return fallBackground;
  if (winterMonths.has(englishMonth)) return winterBackground;
  if (summerMonths.has(englishMonth)) return springBackground;
  return fallBackground;
}
