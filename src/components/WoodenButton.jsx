/**
 * SHARED WOODEN BUTTON
 *
 * Reusable native button for navigation, Play, Next and replay controls.
 * Base appearance is defined in styles/components.css; page-specific
 * classes (such as home-play-button) can customize the visual style.
 */

// children: button label or nested content.
// className: optional page-specific CSS class.
// type: defaults to "button" to avoid accidental form submission.
// ...props: forwards click handlers, disabled state and accessibility attributes.

export default function WoodenButton({
  children,
  className = "",
  type = "button",
  ...props
}) {
  // Retain the shared wooden-button class and append any custom class.
  return (
    <button
      type={type}
      className={`wooden-button ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
