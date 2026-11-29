import { Link, useNavigate } from "react-router-dom";

import backgroundImage from "../assets/background2.webp";
import girl from "../assets/girl.webp";
import boy from "../assets/boy.webp";
import "../styles/menu.css";

// Automatically find your menuCard1 and menuCard2 images in src/assets.
// This supports .png, .webp, .jpg and .jpeg without changing the code.
const menuCardImages = import.meta.glob(
  "../assets/menuCard*.{png,webp,jpg,jpeg,PNG,WEBP,JPG,JPEG}",
  { eager: true, query: "?url", import: "default" }
);

function getMenuCardImage(name) {
  const matchingFile = Object.keys(menuCardImages).find((path) => {
    const fileName = path.split("/").pop() ?? "";
    return fileName.replace(/\.[^.]+$/, "").toLowerCase() === name.toLowerCase();
  });

  if (!matchingFile) {
    throw new Error(`Missing src/assets/${name}.png or ${name}.webp. Check the filename.`);
  }

  return menuCardImages[matchingFile];
}

const pictionaryPreview = getMenuCardImage("menuCard1");
const goatIslandPreview = getMenuCardImage("menuCard2");

const games = [
  {
    id: "pictionary",
    modeLabel: "1) PC game",
    title: "Play Pictionary Game",
    description: "Look at the picture and choose the Mi’kmaw word.",
    image: pictionaryPreview,
    imageAlt: "Children playing a Mi’kmaw animal-picture matching game",
    route: "/game1",
  },
  {
    id: "goat-island",
    modeLabel: "2) Phone game",
    title: "Play Goat Island Game",
    description: "Find NFC animal tags and help all nine animals.",
    image: goatIslandPreview,
    imageAlt: "A child using an NFC animal card to discover animals on Goat Island",
    route: "/game2",
  },
];

export default function Menu() {
  const navigate = useNavigate();

  return (
    <main
      className="screen menu-screen"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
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

      <div className="menu-shell">
        <header className="menu-heading">
          <span className="menu-heading__eyebrow">
            <span className="menu-heading__dot" aria-hidden="true" />
            LEARN · PLAY · DISCOVER
          </span>
          <h1>Mi’kmaw Language Game</h1>
          <p>Choose your adventure</p>
        </header>

        <nav className="menu-grid" aria-label="Choose a game">
          {games.map((game) => (
            <Link
              key={game.id}
              to={game.route}
              className={`menu-card menu-card--${game.id}`}
              aria-label={`${game.title} — ${game.modeLabel}`}
            >
              <div className="menu-card__cover">
                <span className="menu-card__index">
                  {game.modeLabel}
                </span>
                <img
                  className="menu-card__image"
                  src={game.image}
                  alt={game.imageAlt}
                  draggable={false}
                />
              </div>

              <div className="menu-card__content">
                <h2>{game.title}</h2>
                <p>{game.description}</p>
              </div>

            </Link>
          ))}
        </nav>

        <footer className="menu-footer">
          <img
            className="menu-footer__character menu-footer__character--girl"
            src={girl}
            alt=""
            aria-hidden="true"
            draggable={false}
          />
          <button
            type="button"
            className="menu-back"
            onClick={() => navigate("/")}
          >
            <span aria-hidden="true"></span>
            Back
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
    </main>
  );
}
