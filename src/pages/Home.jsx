import { useNavigate } from "react-router-dom";

import WoodenButton from "../components/WoodenButton";
import backgroundImage from "../assets/background1.webp";

import "../styles/home.css";

const LETTER_STAGGER_WINDOW = 840;

function AnimatedTitleLine({ text, className, fromRight = false }) {
  const characters = Array.from(text);
  const lastIndex = Math.max(characters.length - 1, 1);

  return (
    <span className={className} aria-hidden="true">
      {characters.map((character, index) => {
        const order = fromRight ? characters.length - 1 - index : index;
        const delay = (order / lastIndex) * LETTER_STAGGER_WINDOW;

        return (
          <span
            key={index}
            className="home-title__letter"
            style={{ "--letter-delay": `${delay}ms` }}
          >
            {character === " " ? "\u00a0" : character}
          </span>
        );
      })}
    </span>
  );
}

export default function Home() {
  const navigate = useNavigate();

  return (
    <main
      className="screen home-screen"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <h1 className="home-title" aria-label="Mi’kmaw Language Games">
        <AnimatedTitleLine
          text="Mi’kmaw"
          className="home-title__first"
          fromRight
        />
        <AnimatedTitleLine
          text="Language Games"
          className="home-title__second"
        />
      </h1>
      <WoodenButton
        className="home-play-button"
        onClick={() => navigate("/menu")}
      >
        PLAY
      </WoodenButton>
      <p className="home-credit">made by Agile AANTS</p>
    </main>
  );
}
