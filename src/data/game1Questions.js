/**
 * Game 1 — Mi'kmaw question data.
 * Sentences are transcribed from the vocabulary/sentence sheet provided by
 * the course. Confirm spellings with the instructor before final delivery.
 *
 * text: Sentence with the correct Mi'kmaw word blanked out.
 * answers: Exactly three Mi'kmaw words from the same month.
 * correctAnswer: The option expected for this question.
 * correctSentence: The full Mi'kmaw sentence after a correct answer.
 * highlightedText: The correct Mi'kmaw word shown in green.
 * englishAnswer: English meaning for the Dictionary and saved-answer migration.
 * legacyAnswers: Other earlier spellings to migrate existing saved progress.
 *
 * Keep internal month keys unchanged to preserve previous month progress.
 */

import questionImage1 from "../assets/questionImage1.webp";
import questionImage2 from "../assets/questionImage2.webp";
import questionImage3 from "../assets/questionImage3.webp";
import questionImage4 from "../assets/questionImage4.webp";
import questionImage5 from "../assets/questionImage5.webp";
import questionImage6 from "../assets/questionImage6.webp";
import questionImage7 from "../assets/questionImage7.webp";
import questionImage8 from "../assets/questionImage8.webp";
import questionImage9 from "../assets/questionImage9.webp";
import questionImage10 from "../assets/questionImage10.webp";
import questionImage11 from "../assets/questionImage11.webp";
import questionImage12 from "../assets/questionImage12.webp";
import questionImage13 from "../assets/questionImage13.webp";
import questionImage14 from "../assets/questionImage14.webp";
import questionImage15 from "../assets/questionImage15.webp";
import questionImage16 from "../assets/questionImage16.webp";
import questionImage17 from "../assets/questionImage17.webp";
import questionImage18 from "../assets/questionImage18.webp";
import questionImage19 from "../assets/questionImage19.webp";
import questionImage20 from "../assets/questionImage20.webp";
import questionImage21 from "../assets/questionImage21.webp";

export const audioFiles = {
  "ni'n": "w5-I.mp3",
  "ki'l": "w3-you.mp3",
  "teluisi": "w4-is_my_name.mp3",
  "aqq": "w1-and.mp3",
  "mijisi": "w2-eat.mp3",
  "wiktm": "w6-I_like_the_taste_of.mp3",
  "kesalk": "w8-I_love.mp3",
  "el'tu": "w9-make_it.mp3",
  "eliey": "w7-I_am_going.mp3",
  "nemitu": "w11-I_see_it.mp3",
  "kesatm": "w12-I_like.mp3",
  "wejiey": "w10-i_am_coming_from.mp3",
  "ta'ta": "w14-dad.mp3",
  "kiju": "w13-mother.mp3",
  "nekm": "w15-him_or_her.mp3",
  "ala'tu": "w17-I_have_it.mp3",
  "ula": "w18-look_at_this.mp3",
  "kesalul": "w16-I_love_you.mp3",
  "welta'si": "w19-I_am_happy.mp3",
  "wen": "w20-who.mp3",
  "wiki": "w21-I_live.mp3",
};

export const questions = [
  // SEPTEMBER
  {
    text: "____ na l'nu",
    answers: ["ki'l", "ni'n", "teluisi"],
    correctAnswer: "ni'n",
    englishAnswer: "I",
    correctSentence: "Ni'n na l'nu",
    highlightedText: "ni'n",
    image: questionImage4,
    month: "Wikumkewiku’s (September)",
  },
  {
    text: "____ aqq nitap",
    answers: ["ki'l", "ni'n", "teluisi"],
    correctAnswer: "ki'l",
    englishAnswer: "you",
    correctSentence: "Ki'l aqq nitap",
    highlightedText: "ki'l",
    image: questionImage3,
    month: "Wikumkewiku’s (September)",
  },
  {
    text: "Ni'n ____",
    answers: ["ni'n", "ki'l", "teluisi"],
    correctAnswer: "teluisi",
    englishAnswer: "is my name",
    correctSentence: "Ni'n teluisi",
    highlightedText: "teluisi",
    image: questionImage2,
    month: "Wikumkewiku’s (September)",
  },

  // OCTOBER
  {
    text: "Ni'n ____ ki'l",
    answers: ["mijisi", "aqq", "wiktm"],
    correctAnswer: "aqq",
    englishAnswer: "and",
    correctSentence: "Ni'n aqq ki'l",
    highlightedText: "aqq",
    image: questionImage6,
    month: "Wikewiku’s (October)",
  },
  {
    text: "____ Mcdonalds",
    answers: ["mijisi", "aqq", "wiktm"],
    correctAnswer: "mijisi",
    englishAnswer: "eat",
    correctSentence: "Mijisi Mcdonalds",
    highlightedText: "mijisi",
    image: questionImage1,
    month: "Wikewiku’s (October)",
  },
  {
    text: "____ pi'sa",
    answers: ["aqq", "mijisi", "wiktm"],
    correctAnswer: "wiktm",
    englishAnswer: "I like the taste of",
    correctSentence: "Wiktm pi'sa",
    highlightedText: "wiktm",
    image: questionImage5,
    month: "Wikewiku’s (October)",
  },

  // NOVEMBER
  {
    text: "____ Ta'ta",
    answers: ["el'tu", "kesalk", "eliey"],
    correctAnswer: "kesalk",
    englishAnswer: "I love",
    correctSentence: "Kesalk Ta'ta",
    highlightedText: "kesalk",
    image: questionImage8,
    month: "Keptekewiku’s (November)",
  },
  {
    text: "____ wenji'kuom",
    answers: ["el'tu", "kesalk", "eliey"],
    correctAnswer: "el'tu",
    englishAnswer: "make it",
    correctSentence: "El'tu wenji'kuom",
    highlightedText: "el'tu",
    legacyAnswers: ["l'tu"],
    image: questionImage9,
    month: "Keptekewiku’s (November)",
  },
  {
    text: "____ kjikank",
    answers: ["kesalk", "el'tu", "eliey"],
    correctAnswer: "eliey",
    englishAnswer: "I am going",
    correctSentence: "Eliey kjikank",
    highlightedText: "eliey",
    image: questionImage7,
    month: "Keptekewiku’s (November)",
  },

  // DECEMBER
  {
    text: "____ puktew",
    answers: ["kesatm", "nemitu", "wejiey"],
    correctAnswer: "nemitu",
    englishAnswer: "I see it",
    correctSentence: "Nemitu puktew",
    highlightedText: "nemitu",
    image: questionImage11,
    month: "Kesikewiku’s (December)",
  },
  {
    text: "____ almi'jkay",
    answers: ["kesatm", "nemitu", "wejiey"],
    correctAnswer: "kesatm",
    englishAnswer: "I like",
    correctSentence: "Kesatm almi'jkay",
    highlightedText: "kesatm",
    legacyAnswers: ["kesam"],
    image: questionImage12,
    month: "Kesikewiku’s (December)",
  },
  {
    text: "____ kjikank",
    answers: ["nemitu", "kesatm", "wejiey"],
    correctAnswer: "wejiey",
    englishAnswer: "I am coming from",
    correctSentence: "Wejiey kjikank",
    highlightedText: "wejiey",
    image: questionImage10,
    month: "Kesikewiku’s (December)",
  },

  // JANUARY
  {
    text: "____ amalkat",
    answers: ["kiju", "ta'ta", "nekm"],
    correctAnswer: "ta'ta",
    englishAnswer: "Dad",
    correctSentence: "Ta'ta amalkat",
    highlightedText: "ta'ta",
    image: questionImage13,
    month: "Punamujuiku’s (January)",
  },
  {
    text: "Kesalk ____",
    answers: ["kiju", "ta'ta", "nekm"],
    correctAnswer: "kiju",
    englishAnswer: "Grandma",
    correctSentence: "Kesalk kiju",
    highlightedText: "kiju",
    legacyAnswers: ["kiju'"],
    image: questionImage14,
    month: "Punamujuiku’s (January)",
  },
  {
    text: "____ nitap",
    answers: ["ta'ta", "kiju", "nekm"],
    correctAnswer: "nekm",
    englishAnswer: "him or her",
    correctSentence: "Nekm nitap",
    highlightedText: "nekm",
    image: questionImage15,
    month: "Punamujuiku’s (January)",
  },

  // FEBRUARY
  {
    text: "____ suliewey",
    answers: ["ula", "ala'tu", "kesalul"],
    correctAnswer: "ala'tu",
    englishAnswer: "I have it",
    correctSentence: "Ala'tu suliewey",
    highlightedText: "ala'tu",
    image: questionImage16,
    month: "Apuknajit (February)",
  },
  {
    text: "____ na l'mu'j",
    answers: ["ula", "ala'tu", "kesalul"],
    correctAnswer: "ula",
    englishAnswer: "Look at this",
    correctSentence: "Ula na l'mu'j",
    highlightedText: "ula",
    image: questionImage17,
    month: "Apuknajit (February)",
  },
  {
    text: "____ kiju",
    answers: ["ala'tu", "ula", "kesalul"],
    correctAnswer: "kesalul",
    englishAnswer: "I love you",
    correctSentence: "Kesalul kiju",
    highlightedText: "kesalul",
    image: questionImage18,
    month: "Apuknajit (February)",
  },

  // MARCH
  {
    text: "____ pekisin",
    answers: ["wen", "welta'si", "wiki"],
    correctAnswer: "welta'si",
    englishAnswer: "I am happy",
    correctSentence: "Welta'si pekisin",
    highlightedText: "welta'si",
    image: questionImage19,
    month: "Si’ko”ku’s (March)",
  },
  {
    text: "____ net ki'l?",
    answers: ["wen", "welta'si", "wiki"],
    correctAnswer: "wen",
    englishAnswer: "who",
    correctSentence: "Wen net ki'l?",
    highlightedText: "wen",
    image: questionImage20,
    month: "Si’ko”ku’s (March)",
  },
  {
    text: "____ Eskisoqnik",
    answers: ["welta'si", "wen", "wiki"],
    correctAnswer: "wiki",
    englishAnswer: "I live",
    correctSentence: "Wiki Eskisoqnik",
    highlightedText: "wiki",
    legacyAnswers: ["e'wist"],
    image: questionImage21,
    month: "Si’ko”ku’s (March)",
  },

];

// English-to-Mi'kmaw dictionary lookup kept for compatibility with other UI.
export const mikmawWords = {
  "i": "ni'n",
  "you": "ki'l",
  "is my name": "teluisi",
  "and": "aqq",
  "eat": "mijisi",
  "i like the taste of": "wiktm",
  "i love": "kesalk",
  "make it": "el'tu",
  "i am going": "eliey",
  "i see it": "nemitu",
  "i like": "kesatm",
  "i am coming from": "wejiey",
  "dad": "ta'ta",
  "grandma": "kiju",
  "him or her": "nekm",
  "i have it": "ala'tu",
  "look at this": "ula",
  "i love you": "kesalul",
  "i am happy": "welta'si",
  "who": "wen",
  "i live": "wiki",
};
