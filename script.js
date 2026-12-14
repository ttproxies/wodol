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
  "ooooo",
];

const LETTER_STATE = Object.freeze({
  CORRECT: "cell--correct",
  CONTAINS: "cell--contains",
  NONE: "cell--none",
});

const NOTIF_DURATION = 3000; // 2s

/// (TEMP) The current "secret" word. Will be randomized later.
const currentWord = WORD_BANK[5];

let currentRowIndex = 0;
let activeCursorIndex = 0;

/// Stores the current guess buffer
let guessBuffer = "";
let guessContainers = document.querySelectorAll(".grid__row");

// Main
addEventListener("keydown", keypressEventHandler);

/// Validates the guess
function isGuessValid(guess) {
  return WORD_BANK.includes(guess.toLowerCase());
}

/// Returns an array of 5 letter states for the provided guess based on the current word.
function correctGuess(guess) {
  let remainingLetters = Array.from(currentWord);
  let letterStates = Array(GUESS_LENGTH).fill(LETTER_STATE.NONE);

  // Check for greens first
  for (let i = 0; i < GUESS_LENGTH; i++) {
    if (guess[i] == currentWord[i]) {
      letterStates[i] = LETTER_STATE.CORRECT;
      remainingLetters.splice(remainingLetters.indexOf(guess[i]), 1);
    }
  }

  // Then check for yellows and none-s in the remainder
  for (let i = 0; i < GUESS_LENGTH; i++) {
    if (remainingLetters.includes(guess[i])) {
      letterStates[i] = LETTER_STATE.CONTAINS;
    } else if (guess[i] != currentWord[i]) {
      letterStates[i] = LETTER_STATE.NONE;
    }

    remainingLetters.splice(remainingLetters.indexOf(guess[i]), 1);
  }

  return letterStates;
}

/// Flip the letters
function flipGuess(letterStates) {
  for (let i = 0; i < GUESS_LENGTH; i++) {
    const currentCell = document.getElementById(`${currentRowIndex}${i}`);
    currentCell.classList.toggle(letterStates[i]);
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

function createNotification(notifMessage) {
  const notificationContainer = document.getElementById('notifs');
  const newNotif = document.createElement('div');

  newNotif.classList.toggle('notif');
  newNotif.innerText = notifMessage;

  notificationContainer.append(newNotif);
  playElementAnimation('notif--appear', newNotif);

  setTimeout(() => {
    playElementAnimation('notif--disappear', newNotif);
    newNotif.addEventListener('animationend', () => {
      notificationContainer.removeChild(newNotif);
    });
  }, NOTIF_DURATION);
}

function keypressEventHandler(event) {
  if (currentRowIndex >= MAX_GUESSES) return;
  
  switch (event.key) {
    
    // Submit text
    case "Enter":
      if (!isGuessValid(guessBuffer)) {
        return;
      };
    
      playElementAnimation(
        "title-dot--bounce",
        document.querySelector(".title-dot"),
      );

      const letterStates = correctGuess(guessBuffer);
      flipGuess(letterStates); // TODO: write flipGuess

      if (guessBuffer === currentWord) {
        createNotification('amazing!');
        removeEventListener('keydown', keypressEventHandler);
        return;
      } else if (currentRowIndex === MAX_GUESSES - 1) {
        createNotification(`unfortunate.. the word was \"${currentWord}\"`);
        removeEventListener('keydown', keypressEventHandler);
        return;
      }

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
