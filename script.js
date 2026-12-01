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

let currentRowIndex = 0;
let activeCursorIndex = 0;

/// Stores the current guess buffer
let guessBuffer = "";
let guessContainers = document.querySelectorAll(".grid__row");

addEventListener("keydown", (event) => {
  keypressEventHandler(event);
  console.log(`@@@ [event listener] guessBuffer = ${guessBuffer}`);
});

/// Validates the guess
function isGuessValid(guess) {
  //let mrowmrowmrow = Boolean(guess.match(/[a-z]{GUESS_LENGTH}/i)) && WORD_BANK.includes(guess.toLowerCase())
  let mrowmrowmrow = Boolean(guess.match(/[a-z]{GUESS_LENGTH}/i)) && WORD_BANK.includes(guess.toLowerCase())
  //console.log(`@@@ is guess ${guess} valid? ${mrowmrowmrow}`);

  mrowmrowmrow = true; // TEMP
  return mrowmrowmrow;
}

function checkGuess() {
  console.log("@@@ [TODO] checking guess");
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

  getSelectedCell().innerHTML = "";
  getSelectedCell().classList.remove("cell--filled");
}

function playLetterBounce() {
  const bounceLetter = getSelectedCell();
  
  bounceLetter.classList.add("cell--bounce");

  bounceLetter.addEventListener("animationend", () => {
    bounceLetter.classList.remove("cell--bounce");
    console.log("@@@ removed cell animation");
  })
}

function keypressEventHandler(event) {
  switch (event.key) {
    // Submit text
    case "Enter":
      if (!isGuessValid(guessBuffer)) return;
      console.log(`@@@ entered guess ${guessBuffer}`);

      correctGuess();
      currentRowIndex++;
      activeCursorIndex = 0;

      guessBuffer = "";
      break;

    // Delete letter
    case "Backspace":
      if (activeCursorIndex > 0) activeCursorIndex--;
      popLetter();
      break;

    // Add letter
    default:
      if (event.key.match(VALID_LETTERS_INPUT_KEYS) && event.key.length === 1) {
        if (activeCursorIndex < GUESS_LENGTH) {
          pushLetter(event.key.toLowerCase());
          playLetterBounce();
          activeCursorIndex++; // Cursor can be after last letter
        }
      }
  }
}
