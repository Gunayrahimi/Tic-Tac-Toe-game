
// ======================================
// TIC TAC TOE AI - CUTE EDITION
// ======================================

// HTML Elements
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const difficulty = document.getElementById("difficulty");

const resultPanel = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const resultEmoji = document.getElementById("resultEmoji");
const playAgain = document.getElementById("playAgain");

const humanScoreText = document.getElementById("humanScore");
const computerScoreText = document.getElementById("computerScore");
const drawScoreText = document.getElementById("drawScore");

const humanPlayer = document.getElementById("humanPlayer");
const computerPlayer = document.getElementById("computerPlayer");

// Players
const HUMAN = "X";
const COMPUTER = "O";

// Winning combinations
const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

// Funny messages
const messages = {
  win: [
    "WAIT... YOU ACTUALLY WON?!",
    "OKAY, YOU GOT LUCKY!",
    "IMPOSSIBLE. I'M REPORTING THIS. 🚨",
    "FINE. YOU'RE NOT THAT BAD.",
    "ENJOY YOUR 5 SECONDS OF GLORY!",
    "I LET YOU WIN. OBVIOUSLY.",
    "NOOO! MY PERFECT RECORD!",
    "HACKER DETECTED! 💀"
  ],

  lose: [
    "YOU LOSE, IDIOT! 💀",
    "HAHAHA! SKILL ISSUE!",
    "BRO, ARE YOU EVEN TRYING?",
    "I'M LITERALLY JUST A COMPUTER!",
    "THAT WAS EMBARRASSING...",
    "GO TOUCH SOME GRASS. 🌱",
    "MY GRANDMA PLAYS BETTER!",
    "DON'T CRY. IT'S JUST A GAME!"
  ],

  draw: [
    "BORING! NOBODY WON!",
    "WE BOTH SUCK. 💀",
    "WHAT A WASTE OF MY PROCESSING POWER!",
    "ARE WE PLAYING OR JUST DECORATING THE BOARD?",
    "TRUCE, HUMAN?",
    "NOT BAD... FOR A HUMAN.",
    "THIS IS AWKWARD."
  ]
};

// Game variables
let board = ["", "", "", "", "", "", "", "", ""];
let gameOver = false;

let humanScore = 0;
let computerScore = 0;
let drawScore = 0;

// Random funny message
function randomMessage(type) {
  const options = messages[type];

  const randomIndex = Math.floor(
    Math.random() * options.length
  );

  return options[randomIndex];
}

// Highlight current player
function setTurn(isHumanTurn) {
  humanPlayer.classList.toggle("active", isHumanTurn);
  computerPlayer.classList.toggle("active", !isHumanTurn);
}

// Check winner
function getWinner(currentBoard) {
  for (const line of winningLines) {
    const [a, b, c] = line;

    if (
      currentBoard[a] &&
      currentBoard[a] === currentBoard[b] &&
      currentBoard[a] === currentBoard[c]
    ) {
      return {
        winner: currentBoard[a],
        line: line
      };
    }
  }

  return null;
}

// Finish game
function finishGame(type, winningLine = []) {
  gameOver = true;

  cells.forEach(cell => {
    cell.disabled = true;
  });

  // Highlight winning cells
  winningLine.forEach(index => {
    cells[index].classList.add("winning");
  });

  if (type === "win") {
    humanScore++;

    resultTitle.textContent = "YOU WIN!";
    resultEmoji.textContent = "🏆";
    statusText.textContent = "Well, look at you! ✨";

  } else if (type === "lose") {
    computerScore++;

    resultTitle.textContent = "YOU LOSE!";
    resultEmoji.textContent = "🤖";
    statusText.textContent = "The bot is feeling VERY smug.";

  } else {
    drawScore++;

    resultTitle.textContent = "IT'S A DRAW!";
    resultEmoji.textContent = "🤝";
    statusText.textContent = "Nobody gets bragging rights.";
  }

  resultMessage.textContent = randomMessage(type);

  humanScoreText.textContent = humanScore;
  computerScoreText.textContent = computerScore;
  drawScoreText.textContent = drawScore;

  resultPanel.classList.remove("hidden");

  setTurn(false);
}

// Check game result
function checkGameEnd() {
  const result = getWinner(board);

  if (result) {
    if (result.winner === HUMAN) {
      finishGame("win", result.line);
    } else {
      finishGame("lose", result.line);
    }

    return true;
  }

  if (board.every(cell => cell !== "")) {
    finishGame("draw");
    return true;
  }

  return false;
}

// Make a move
function makeMove(index, player) {
  if (board[index] !== "" || gameOver) {
    return;
  }

  board[index] = player;

  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());

  // Cute pop animation
  cells[index].classList.remove("pop-in");

  void cells[index].offsetWidth;

  cells[index].classList.add("pop-in");

  cells[index].disabled = true;
}

// Find empty cells
function availableMoves(currentBoard) {
  return currentBoard
    .map((value, index) => value === "" ? index : -1)
    .filter(index => index !== -1);
}

// Find winning move
function findWinningMove(player) {
  for (const index of availableMoves(board)) {
    const copy = [...board];

    copy[index] = player;

    if (getWinner(copy)) {
      return index;
    }
  }

  return -1;
}

// Easy difficulty
function easyMove() {
  const moves = availableMoves(board);

  const randomIndex = Math.floor(
    Math.random() * moves.length
  );

  return moves[randomIndex];
}

// Medium difficulty
function mediumMove() {
  let move = findWinningMove(COMPUTER);

  if (move !== -1) {
    return move;
  }

  move = findWinningMove(HUMAN);

  if (move !== -1) {
    return move;
  }

  if (board[4] === "") {
    return 4;
  }

  const corners = [0, 2, 6, 8].filter(
    index => board[index] === ""
  );

  if (corners.length > 0) {
    return corners[
      Math.floor(Math.random() * corners.length)
    ];
  }

  return easyMove();
}

// Hard difficulty - Minimax
function minimax(currentBoard, isMaximizing) {
  const result = getWinner(currentBoard);

  if (result?.winner === COMPUTER) {
    return { score: 10 };
  }

  if (result?.winner === HUMAN) {
    return { score: -10 };
  }

  if (currentBoard.every(cell => cell !== "")) {
    return { score: 0 };
  }

  const moves = [];

  for (const index of availableMoves(currentBoard)) {
    currentBoard[index] = isMaximizing
      ? COMPUTER
      : HUMAN;

    const outcome = minimax(
      currentBoard,
      !isMaximizing
    );

    moves.push({
      index: index,
      score: outcome.score
    });

    currentBoard[index] = "";
  }

  if (isMaximizing) {
    return moves.reduce((best, move) =>
      move.score > best.score ? move : best,
      { score: -Infinity }
    );
  }

  return moves.reduce((best, move) =>
    move.score < best.score ? move : best,
    { score: Infinity }
  );
}

// Get hard move
function hardMove() {
  return minimax([...board], true).index;
}

// Choose computer move
function chooseComputerMove() {
  if (difficulty.value === "easy") {
    return easyMove();
  }

  if (difficulty.value === "medium") {
    return mediumMove();
  }

  return hardMove();
}

// Human makes a move
function handleHumanMove(event) {
  const index = Number(event.currentTarget.dataset.index);

  if (gameOver || board[index] !== "") {
    return;
  }

  makeMove(index, HUMAN);

  if (checkGameEnd()) {
    return;
  }

  setTurn(false);

  statusText.textContent = "The bot is plotting... 🤔";

  cells.forEach(cell => {
    cell.disabled = true;
  });

  // Computer thinks before moving
  window.setTimeout(() => {
    if (gameOver) {
      return;
    }

    const move = chooseComputerMove();

    if (move !== -1) {
      makeMove(move, COMPUTER);
    }

    if (!checkGameEnd()) {
      cells.forEach((cell, i) => {
        cell.disabled = board[i] !== "";
      });

      statusText.textContent = "Your turn, superstar! ✨";

      setTurn(true);
    }

  }, 450);
}

// Reset board
function resetBoard() {
  board = ["", "", "", "", "", "", "", "", ""];
  gameOver = false;

  cells.forEach(cell => {
    cell.textContent = "";
    cell.disabled = false;

    cell.classList.remove(
      "x",
      "o",
      "winning",
      "pop-in"
    );
  });

  resultPanel.classList.add("hidden");

  statusText.textContent = "Your move, superstar! ✨";

  setTurn(true);
}

// Event listeners
cells.forEach(cell => {
  cell.addEventListener("click", handleHumanMove);
});

playAgain.addEventListener("click", resetBoard);

// Start game
resetBoard();

