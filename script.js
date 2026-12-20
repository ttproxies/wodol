const SOLUTION_API =
  "https://wordlehints.co.uk/wp-json/wordlehint/v1/answers/latest"; // Thanks
const WORD_BANK_API =
  "https://raw.githubusercontent.com/tabatkins/wordle-list/main/words"; // Thanks
const MAX_GUESSES = 6;
const GUESS_LENGTH = 5;
const VALID_LETTERS_INPUT_KEYS = /[a-z]/i;

const LETTER_STATE = Object.freeze({
  CORRECT: "cell--correct",
  CONTAINS: "cell--contains",
  NONE: "cell--none",
});

const NOTIF_DURATION = 3000; // 3s
const solutionData = fetch(SOLUTION_API)
  .then((response) => response.json())
  .catch((err) => {
    console.error(err);
    createNotification(
      "an unexpected error has occurred, please reload the page and try again.",
    );
  });

if (!localStorage.getItem("word_bank")) {
  localStorage.setItem(
    "word_bank",
    fetch(WORD_BANK_API)
      .then((response) => response.text())
      .then((text) => {
        localStorage.setItem("word_bank", text.split("\n"));
        console.log("word_bank has been loaded into localStorage");
        return text.split("\n");
      })
      .catch((err) => {
        console.error(err);
        createNotification(
          "an unexpected error has occurred, please reload the page and try again.",
        );
      }),
  );
} else { console.log("word bank already in localStorage: " + localStorage.getItem("word_bank")) }

const wordBank = localStorage.getItem("word_bank");

let currentRowIndex = 0;
let activeCursorIndex = 0;

/// Stores the current guess buffer
let guessBuffer = "";
let guessContainers = document.querySelectorAll(".grid__row");

/// Validates the guess
async function isGuessValid(guess) {
  return (await wordBank).includes(guess.toLowerCase());
}

/// Returns an array of 5 letter states for the provided guess based on the current word.
async function correctGuess(guess) {
  const solutionWord = (await solutionData).answer.toLowerCase();

  let remainingLetters = Array.from(solutionWord);
  let letterStates = Array(GUESS_LENGTH).fill(LETTER_STATE.NONE);

  // Check for greens first
  for (let i = 0; i < GUESS_LENGTH; i++) {
    if (guess[i] == solutionWord[i]) {
      letterStates[i] = LETTER_STATE.CORRECT;
      console.log(
        `@@@ correczt, splicing: guess i = ${guess[i]}, solution word i = ${solutionWord[i]}`,
      );
      remainingLetters.splice(remainingLetters.indexOf(guess[i]), 1);
    }
  }

  // Then check for yellows and none-s in the remainder
  for (let i = 0; i < GUESS_LENGTH; i++) {
    console.log(guess[i], remainingLetters);
    if (remainingLetters.includes(guess[i])) {
      letterStates[i] = LETTER_STATE.CONTAINS;
      console.log("=^w^= containings");
      remainingLetters.splice(remainingLetters.indexOf(guess[i]), 1);
    } else if (guess[i] != solutionWord[i]) {
      letterStates[i] = LETTER_STATE.NONE;
      console.log("containingsn't");
    }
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
  const notificationContainer = document.getElementById("notifs");
  const newNotif = document.createElement("div");

  newNotif.classList.toggle("notif");
  newNotif.innerText = notifMessage;

  notificationContainer.append(newNotif);
  playElementAnimation("notif--appear", newNotif);

  setTimeout(() => {
    playElementAnimation("notif--disappear", newNotif);
    newNotif.addEventListener("animationend", () => {
      notificationContainer.removeChild(newNotif);
    });
  }, NOTIF_DURATION);
}

async function keypressEventHandler(event) {
  if (currentRowIndex >= MAX_GUESSES) return;

  const solutionWord = (await solutionData).answer.toLowerCase();

  switch (event.key) {
    // Submit text
    case "Enter":
      if (!(await isGuessValid(guessBuffer))) {
        return;
      }

      playElementAnimation(
        "title-dot--bounce",
        document.querySelector(".title-dot"),
      );

      const letterStates = await correctGuess(guessBuffer);
      flipGuess(letterStates); // TODO: write flipGuess
      console.log(letterStates);

      if (guessBuffer === solutionWord) {
        createNotification("amazing !!!");
        removeEventListener("keydown", keypressEventHandler);
        return;
      } else if (currentRowIndex === MAX_GUESSES - 1) {
        createNotification(`unfortunate.. the word was \"${solutionWord}\"`);
        removeEventListener("keydown", keypressEventHandler);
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

addEventListener("keydown", keypressEventHandler);
