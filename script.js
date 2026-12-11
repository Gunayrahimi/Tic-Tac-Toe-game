
// =====================================
// PIXEL POP - TIC TAC TOE
// =====================================

// ELEMENTS

const cells = document.querySelectorAll(".cell");
const restartBtn = document.getElementById("restartBtn");
const soundBtn = document.getElementById("soundBtn");

const statusText = document.getElementById("statusText");
const robotAvatar = document.getElementById("robotAvatar");

const resultArea = document.getElementById("resultArea");
const resultEmoji = document.getElementById("resultEmoji");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");

const playerScoreText = document.getElementById("playerScore");
const robotScoreText = document.getElementById("robotScore");
const drawScoreText = document.getElementById("drawScore");

const particleContainer = document.getElementById("particleContainer");

const difficultyButtons = document.querySelectorAll(".difficulty");


// =====================================
// GAME VARIABLES
// =====================================

const PLAYER = "X";
const ROBOT = "O";

let board = ["", "", "", "", "", "", "", "", ""];

let gameOver = false;
let robotThinking = false;

let difficulty = "easy";
let soundEnabled = true;

let playerScore = Number(localStorage.getItem("pixelPlayer")) || 0;
let robotScore = Number(localStorage.getItem("pixelRobot")) || 0;
let drawScore = Number(localStorage.getItem("pixelDraw")) || 0;

playerScoreText.textContent = playerScore;
robotScoreText.textContent = robotScore;
drawScoreText.textContent = drawScore;


// =====================================
// WINNING COMBINATIONS
// =====================================

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];


// =====================================
// RANDOM FUNNY MESSAGES
// =====================================

const winMessages = [
  "YOU ARE THE MAIN CHARACTER! 👑",
  "ABSOLUTE PIXEL LEGEND!",
  "BOT.exe HAS STOPPED WORKING 💀",
  "SLAY! YOU OWN THIS ARCADE!",
  "HUMANITY: 1 - ROBOT: 0",
  "THAT WAS A PRO GAMER MOVE!",
  "THE CROWN IS YOURS! 👑",
  "TOO HOT TO HANDLE!",
  "YOU JUST BROKE THE MATRIX!",
  "SOMEONE CALL THE GAMING POLICE!"
];

const loseMessages = [
  "BOT DIFF! GET REKT! 🤖",
  "SKILL ISSUE? JUST KIDDING!",
  "THE ROBOT IS BUILT DIFFERENT 💀",
  "GAME OVER, BESTIE!",
  "HUMAN BRAIN NEEDS AN UPDATE!",
  "THE ROBOT SAID: EASY PEASY!",
  "404: YOUR VICTORY NOT FOUND!",
  "OUCH! THAT WAS PERSONAL!",
  "BOT-3000 IS FLEXING RN!",
  "BETTER LUCK NEXT ROUND!"
];

const drawMessages = [
  "TWO LEGENDS, ZERO WINNERS!",
  "PEACE WAS NEVER AN OPTION 🤝",
  "THE PLOT TWIST IS CRAZY!",
  "WE LOVE A TIE MOMENT!",
  "DRAW? THAT'S KINDA ICONIC!",
  "NOBODY WON. DRAMA WON.",
  "THE UNIVERSE IS CONFUSED!",
  "BESTIES WITH NO WINNER!"
];

function randomMessage(messages) {
  return messages[Math.floor(Math.random() * messages.length)];
}


// =====================================
// SOUND EFFECTS
// =====================================

let audioContext = null;

function playSound(frequency, duration = 0.12, type = "square") {

  if (!soundEnabled) return;

  try {

    audioContext = audioContext || new (
      window.AudioContext || window.webkitAudioContext
    )();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      frequency,
      audioContext.currentTime
    );

    gain.gain.setValueAtTime(
      0.08,
      audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);

  } catch (error) {
    console.log("Sound unavailable.");
  }
}

function playWinSound() {

  [523, 659, 784, 1047, 1318].forEach((frequency, index) => {

    setTimeout(() => {
      playSound(frequency, 0.25);
    }, index * 120);

  });

}

function playLoseSound() {

  [450, 350, 260, 180].forEach((frequency, index) => {

    setTimeout(() => {
      playSound(frequency, 0.3, "sawtooth");
    }, index * 140);

  });

}

function playDrawSound() {

  [440, 520, 440].forEach((frequency, index) => {

    setTimeout(() => {
      playSound(frequency, 0.2);
    }, index * 180);

  });

}


// SOUND BUTTON

soundBtn.addEventListener("click", () => {

  soundEnabled = !soundEnabled;

  soundBtn.textContent = soundEnabled
    ? "🔊 SOUND ON"
    : "🔇 SOUND OFF";

  if (soundEnabled) {
    playSound(700);
  }

});


// =====================================
// STAR BACKGROUND
// =====================================

const starsContainer = document.getElementById("stars");

for (let i = 0; i < 35; i++) {

  const star = document.createElement("span");

  star.className = "star";

  star.textContent = Math.random() > 0.5 ? "✦" : "✧";

  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";

  star.style.fontSize = (8 + Math.random() * 15) + "px";

  star.style.animationDelay = Math.random() * 3 + "s";

  starsContainer.appendChild(star);

}


// =====================================
// PARTICLE EFFECT
// =====================================

function createParticles(symbols) {

  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;

  for (let i = 0; i < 35; i++) {

    const particle = document.createElement("span");

    particle.className = "particle";

    particle.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    particle.style.left = centerX + "px";
    particle.style.top = centerY + "px";

    particle.style.setProperty(
      "--moveX",
      (Math.random() - 0.5) * 500 + "px"
    );

    particle.style.setProperty(
      "--moveY",
      (Math.random() - 0.5) * 500 + "px"
    );

    particleContainer.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, 1300);

  }

}


// =====================================
// ROBOT REACTIONS
// =====================================

function updateRobot(message, emoji = null) {

  statusText.textContent = message;

  if (emoji) {
    robotAvatar.innerHTML = emoji;
  }

}

function resetRobot() {

  robotAvatar.innerHTML = `
    <div class="robot-eyes">
      <span></span>
      <span></span>
    </div>
    <div class="robot-mouth"></div>
  `;

}


// =====================================
// CHECK WINNER
// =====================================

function checkWinner(currentBoard, player) {

  return winningCombinations.some(combination => {

    return combination.every(index => {
      return currentBoard[index] === player;
    });

  });

}


// GET EMPTY CELLS

function getEmptyCells(currentBoard) {

  return currentBoard
    .map((value, index) => value === "" ? index : null)
    .filter(index => index !== null);

}


// =====================================
// MAKE MOVE
// =====================================

function makeMove(index, player) {

  board[index] = player;

  const cell = cells[index];

  cell.textContent = player;

  cell.classList.add(player.toLowerCase(), "pop");

  cell.disabled = true;

  playSound(player === PLAYER ? 650 : 420);

}


// =====================================
// PLAYER TURN
// =====================================

cells.forEach(cell => {

  cell.addEventListener("click", () => {

    const index = Number(cell.dataset.index);

    if (gameOver || robotThinking || board[index] !== "") {
      return;
    }

    makeMove(index, PLAYER);

    if (finishIfNeeded()) return;

    robotThinking = true;

    updateRobot("Hmm... calculating your defeat! 🤔");

    robotAvatar.innerHTML = "🤔";

    setTimeout(() => {

      if (gameOver) return;

      robotMove();

      if (finishIfNeeded()) {
        robotThinking = false;
        return;
      }

      robotThinking = false;

      updateRobot("Your turn, human! 😎");

      robotAvatar.innerHTML = "😎";

    }, 650);

  });

});


// =====================================
// EASY MODE
// =====================================

function getRandomMove() {

  const emptyCells = getEmptyCells(board);

  return emptyCells[
    Math.floor(Math.random() * emptyCells.length)
  ];

}


// =====================================
// MEDIUM MODE
// 45% RANDOM MISTAKES
// =====================================

function getMediumMove() {

  // 45% chance of a random move

  if (Math.random() < 0.45) {

    return getRandomMove();

  }

  // Try to win

  const winningMove = findWinningMove(ROBOT);

  if (winningMove !== null) {
    return winningMove;
  }

  // Block the player

  const blockingMove = findWinningMove(PLAYER);

  if (blockingMove !== null) {
    return blockingMove;
  }

  return getRandomMove();

}


// =====================================
// FIND WINNING MOVE
// =====================================

function findWinningMove(player) {

  const emptyCells = getEmptyCells(board);

  for (let index of emptyCells) {

    const temporaryBoard = [...board];

    temporaryBoard[index] = player;

    if (checkWinner(temporaryBoard, player)) {

      return index;

    }

  }

  return null;

}


// =====================================
// HARD MODE
// MINIMAX ALGORITHM
// =====================================

function minimax(currentBoard, isMaximizing, depth) {

  if (checkWinner(currentBoard, ROBOT)) {
    return 10 - depth;
  }

  if (checkWinner(currentBoard, PLAYER)) {
    return depth - 10;
  }

  const emptyCells = getEmptyCells(currentBoard);

  if (emptyCells.length === 0) {
    return 0;
  }

  if (isMaximizing) {

    let bestScore = -Infinity;

    for (let index of emptyCells) {

      currentBoard[index] = ROBOT;

      const score = minimax(currentBoard, false, depth + 1);

      currentBoard[index] = "";

      bestScore = Math.max(bestScore, score);

    }

    return bestScore;

  } else {

    let bestScore = Infinity;

    for (let index of emptyCells) {

      currentBoard[index] = PLAYER;

      const score = minimax(currentBoard, true, depth + 1);

      currentBoard[index] = "";

      bestScore = Math.min(bestScore, score);

    }

    return bestScore;

  }

}


function getBestMove() {

  const emptyCells = getEmptyCells(board);

  let bestScore = -Infinity;
  let bestMoves = [];

  for (let index of emptyCells) {

    board[index] = ROBOT;

    const score = minimax(board, false, 0);

    board[index] = "";

    if (score > bestScore) {

      bestScore = score;

      bestMoves = [index];

    } else if (score === bestScore) {

      bestMoves.push(index);

    }

  }

  return bestMoves[
    Math.floor(Math.random() * bestMoves.length)
  ];

}


// =====================================
// ROBOT MOVE
// =====================================

function robotMove() {

  const emptyCells = getEmptyCells(board);

  if (emptyCells.length === 0) return;

  let chosenMove;

  if (difficulty === "easy") {

    chosenMove = getRandomMove();

  } else if (difficulty === "medium") {

    chosenMove = getMediumMove();

  } else {

    chosenMove = getBestMove();

  }

  makeMove(chosenMove, ROBOT);

}


// =====================================
// FINISH GAME
// =====================================

function finishIfNeeded() {

  if (checkWinner(board, PLAYER)) {

    endGame("win");

    return true;

  }

  if (checkWinner(board, ROBOT)) {

    endGame("lose");

    return true;

  }

  if (getEmptyCells(board).length === 0) {

    endGame("draw");

    return true;

  }

  return false;

}


// =====================================
// HIGHLIGHT WINNING CELLS
// =====================================

function highlightWinningCells(player) {

  for (let combination of winningCombinations) {

    const won = combination.every(index => {
      return board[index] === player;
    });

    if (won) {

      combination.forEach(index => {
        cells[index].classList.add("winner");
      });

      break;

    }

  }

}


// =====================================
// END GAME
// =====================================

function endGame(result) {

  gameOver = true;

  cells.forEach(cell => {
    cell.disabled = true;
  });

  resultArea.classList.add("show");

  if (result === "win") {

    playerScore++;

    playerScoreText.textContent = playerScore;

    resultEmoji.textContent = "👑";

    resultTitle.textContent = randomMessage(winMessages);

    resultMessage.textContent =
      "You just conquered the arcade. ICONIC!";

    updateRobot("NOOO! THAT WAS UNFAIR! 😭", "😭");

    highlightWinningCells(PLAYER);

    createParticles(["⭐", "💖", "✨", "👑", "🎉"]);

    playWinSound();

  }

  else if (result === "lose") {

    robotScore++;

    robotScoreText.textContent = robotScore;

    resultEmoji.textContent = "🤖";

    resultTitle.textContent = randomMessage(loseMessages);

    resultMessage.textContent =
      "The robot is feeling unstoppable!";

    updateRobot("BEEP BOOP! I AM THE KING! 😎", "😎");

    highlightWinningCells(ROBOT);

    createParticles(["💀", "⚡", "🤖", "✨"]);

    playLoseSound();

  }

  else {

    drawScore++;

    drawScoreText.textContent = drawScore;

    resultEmoji.textContent = "🤝";

    resultTitle.textContent = randomMessage(drawMessages);

    resultMessage.textContent =
      "That was one legendary battle!";

    updateRobot("WAIT... WHAT JUST HAPPENED? 🤨", "🤨");

    createParticles(["🤝", "⭐", "✨", "💫"]);

    playDrawSound();

  }

  // Save scores

  localStorage.setItem("pixelPlayer", playerScore);
  localStorage.setItem("pixelRobot", robotScore);
  localStorage.setItem("pixelDraw", drawScore);

}


// =====================================
// RESTART GAME
// =====================================

function restartGame() {

  board = ["", "", "", "", "", "", "", "", ""];

  gameOver = false;

  robotThinking = false;

  cells.forEach(cell => {

    cell.textContent = "";

    cell.disabled = false;

    cell.className = "cell";

  });

  resultArea.classList.remove("show");

  resetRobot();

  updateRobot("Ready for another round? LET'S GO! 🎮");

  playSound(550);

}

restartBtn.addEventListener("click", restartGame);


// =====================================
// DIFFICULTY SELECTION
// =====================================

difficultyButtons.forEach(button => {

  button.addEventListener("click", () => {

    difficulty = button.dataset.level;

    difficultyButtons.forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    const messages = {

      easy: "Noob mode activated! 🍬",

      medium: "Okay... things are getting serious! ⚡",

      hard: "YOU HAVE CHOSEN DEATH. 👾"

    };

    restartGame();

    updateRobot(messages[difficulty]);

  });

});


// =====================================
// INITIAL MESSAGE
// =====================================

updateRobot("Hey human! Ready to lose? 👾");
