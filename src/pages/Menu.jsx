/**
 * GAME SELECTION MENU
 *
 * Presents Pictionary and Goat Island as clickable cards over the landscape
 * backdrop. Game definitions contain the route, preview and accessible label.
 * Desktop side characters and mobile footer characters share their artwork;
 * menu.css determines which ones appear and handles their entrance animations.
 */

// ============================================================================
// 1. Imports
// Router controls, decorative artwork, menu.css and the shared team-credit styling.
// ============================================================================
import { Link, useNavigate } from "react-router-dom";

import backgroundImage from "../assets/background2.webp";
import girl from "../assets/girl.webp";
import boy from "../assets/boy.webp";
import "../styles/menu.css";
import "../styles/home.css";

// ============================================================================
// 2. Resolve game preview images
// Vite resolves these assets at build time, supporting several image extensions.
// ============================================================================
// Use the existing card artwork, whether it is PNG, WebP, JPG, or JPEG.
const menuCardImages = import.meta.glob(
  "../assets/menuCard*.{png,webp,jpg,jpeg,PNG,WEBP,JPG,JPEG}",
  { eager: true, query: "?url", import: "default" }
);

// Find the requested card by filename without depending on letter case or the image extension.
function getMenuCardImage(name) {
  const matchingFile = Object.keys(menuCardImages).find((path) => {
    // Extract the final path segment, then strip only its last extension.
    const fileName = path.split("/").pop() ?? "";
    return fileName.replace(/\.[^.]+$/, "").toLowerCase() === name.toLowerCase();
  });

  // Fail clearly during development if required artwork is missing.
  if (!matchingFile) {
    throw new Error(`Missing src/assets/${name}.png or ${name}.webp. Check the filename.`);
  }

  return menuCardImages[matchingFile];
}

// Resolve both previews once at module load rather than on every render.
const pictionaryPreview = getMenuCardImage("menuCard1");
const goatIslandPreview = getMenuCardImage("menuCard2");

// ============================================================================
// 3. Game definitions
// The order controls the display order. IDs also select the per-game CSS class.
// ============================================================================
const games = [
  {
    id: "pictionary",
    title: "Mila'si Pictionary",
    image: pictionaryPreview,
    imageAlt: "Children playing a Mi’kmaw animal-picture matching game",
    route: "/game1",
  },
  {
    id: "goat-island",
    title: "Mila'si Te'puljue'katikewey",
    image: goatIslandPreview,
    imageAlt: "A child using an NFC animal card to discover animals on Goat Island",
    route: "/game2",
  },
];

// ============================================================================
// 4. Menu component
// Use the shared page background and render cards from the game definitions.
// ============================================================================
export default function Menu() {
  const navigate = useNavigate();

  return (
    <main
      className="screen menu-screen"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* Desktop illustrations flank the menu shell. */}
      <img
        className="menu-character menu-character--girl"
        src={girl}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <img
        className="menu-character menu-character--boy"
        src={boy}
        alt=""
        aria-hidden="true"
        draggable={false}
      />

      {/* The shell groups the cards and footer so their placement stays aligned. */}
      <div className="menu-shell">
        <nav className="menu-grid" aria-label="Choose a game">
          {/* The entire card is a router link, not just its image or title. */}
          {games.map((game) => (
            <Link
              key={game.id}
              to={game.route}
              className={`menu-card menu-card--${game.id}`}
              aria-label={game.title}
            >
              {/* The image has descriptive alternative text. */}
              <div className="menu-card__cover">
                <img
                  className="menu-card__image"
                  src={game.image}
                  alt={game.imageAlt}
                  draggable={false}
                />
              </div>

              {/* The displayed game title is supplied by the game definition. */}
              <div className="menu-card__content">
                <h2>{game.title}</h2>
              </div>
            </Link>
          ))}
        </nav>

        {/* On narrow screens CSS shows the smaller characters beside Back. */}
        <footer className="menu-footer">
          <img
            className="menu-footer__character menu-footer__character--girl"
            src={girl}
            alt=""
            aria-hidden="true"
            draggable={false}
          />
          {/* Navigate back to the home screen. */}
          <button
            type="button"
            className="menu-back"
            onClick={() => navigate("/")}
          >
            Apaja'si
          </button>
          <img
            className="menu-footer__character menu-footer__character--boy"
            src={boy}
            alt=""
            aria-hidden="true"
            draggable={false}
          />
        </footer>
      </div>
      {/* Reuse the home credit and keep it above the menu backdrop. */}
      <p
        className="home-credit"
        style={{ fontFamily: "Arial, sans-serif", zIndex: 3, pointerEvents: "none" }}
      >
        made by Agile AANTS
      </p>
    </main>
  );
}
