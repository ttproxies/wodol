const MAX_GUESSES = 6;
const GUESS_LENGTH = 5;
const VALID_LETTERS_INPUT_KEYS = /[a-z]/i;

const WORD_BANK = [
  "wodol",
  "crane",
  "rogue",
  "audio",
  "adieu",
  "mrowr",
  "slopp",
  "woozy",
  "wordl",
  "qwert",
  "dvork",
  "qwerk",
  "asdfg",
  "tower",
];

/// (TEMP) The current "secret" word. Will be randomized later.
const currentWord = WORD_BANK[0];

let currentRowIndex = 0;
let activeCursorIndex = 0;

/// Stores the current guess buffer
let guessBuffer = "";
let guessContainers = document.querySelectorAll(".grid__row");

// Main
addEventListener("keydown", (event) => {
  keypressEventHandler(event);
});

/// Validates the guess
function isGuessValid(guess) {
  return WORD_BANK.includes(guess.toLowerCase());
}

/// TODO: Flips the letters
function correctGuess() {
  for (let i = 0; i < GUESS_LENGTH; i++) {

  }
}

function getSelectedCell() {
  return document.getElementById(`${currentRowIndex}${activeCursorIndex}`);
}

/// Updates guess buffer and cell display on input
function pushLetter(letter) {
  guessBuffer = guessBuffer + letter;

  getSelectedCell().innerHTML = letter;
  getSelectedCell().classList.add("cell--filled");
}

function popLetter() {
  if (guessBuffer.length == 0) return;
  guessBuffer = guessBuffer.substring(0, guessBuffer.length - 1);

  getSelectedCell().classList.remove("cell--filled");
  getSelectedCell().innerHTML = "";
}

function playElementAnimation(animationClass, element) {
  element.classList.add(animationClass);
  element.addEventListener("animationend", () => {
    element.classList.remove(animationClass);
  });
}

function keypressEventHandler(event) {
  switch (event.key) {
    // Submit text
    case "Enter":
      if (!isGuessValid(guessBuffer)) return;
      console.log(`@@@ entered guess ${guessBuffer}`);

      playElementAnimation("title-dot--bounce", document.querySelector(".title-dot"));

      correctGuess();
      currentRowIndex++;
      activeCursorIndex = 0;

      guessBuffer = "";
      break;

    // Delete letter
    case "Backspace":
      if (activeCursorIndex > 0) activeCursorIndex--;
      popLetter();

      getSelectedCell().classList.remove("cell--type");
      playElementAnimation("cell--delete", getSelectedCell());

      break;

    // Add letter
    default:
      if (event.key.match(VALID_LETTERS_INPUT_KEYS) && event.key.length === 1) {
        if (activeCursorIndex < GUESS_LENGTH) {
          pushLetter(event.key.toLowerCase());

          getSelectedCell().classList.remove("cell--delete");
          playElementAnimation("cell--type", getSelectedCell());

          activeCursorIndex++; // Cursor can be after last letter
        }
      }
  }
}
