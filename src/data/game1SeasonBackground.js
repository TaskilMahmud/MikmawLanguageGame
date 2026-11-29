import fallBackground from "../assets/gm1FallBackground.webp";
import winterBackground from "../assets/gm1WinterBackground.webp";
import springBackground from "../assets/gm1SpringBackground.webp";

// Seven months in order: two fall, three winter, two spring/summer.
const fallMonths = new Set(["september", "october"]);
const winterMonths = new Set(["november", "december", "january"]);
const summerMonths = new Set(["february", "march"]);

export function getGame1SeasonBackground(month) {
  // Stored identifiers include the English month in parentheses, e.g.
  // "Kesikewiku’s (December)". Keep those identifiers unchanged so
  // existing saved stars and question progress still work.
  const monthText = String(month ?? "");
  const englishMonth = (monthText.match(/\(([^)]+)\)/)?.[1] ?? monthText)
    .trim()
    .toLowerCase();

  if (fallMonths.has(englishMonth)) return fallBackground;
  if (winterMonths.has(englishMonth)) return winterBackground;
  if (summerMonths.has(englishMonth)) return springBackground;
  return fallBackground;
}
