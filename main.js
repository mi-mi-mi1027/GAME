// PIXEL QUEST - screen navigation + JEWEL GARDEN merge puzzle
const titleScreen = document.getElementById("titleScreen");
const stageScreen = document.getElementById("stageScreen");
const puzzleScreen = document.getElementById("puzzleScreen");

function showScreen(screen) {
  [titleScreen, stageScreen, puzzleScreen].forEach((item) => {
    if (item) item.hidden = true;
  });
  if (screen) screen.hidden = false;
  window.scrollTo(0, 0);
}

document.getElementById("startButton")?.addEventListener("click", () => {
  showScreen(stageScreen);
});

document.getElementById("stage1Button")?.addEventListener("click", () => {
  showScreen(puzzleScreen);
  startMergeGame();
});

document.getElementById("backButton")?.addEventListener("click", () => {
  showScreen(titleScreen);
});

document.getElementById("homeButton")?.addEventListener("click", () => {
  showScreen(stageScreen);
});

const boardElement = document.getElementById("mergeBoard");
const scoreElement = document.getElementById("mergeScore");
const bestElement = document.getElementById("mergeBest");
const messageElement = document.getElementById("mergeMessage");
const restartButton = document.getElementById("restartMergeButton");

const SIZE = 4;
const MAX_LEVEL = 7; // 0 pebble ... 7 tiara
const itemFiles = [
  "01_pebble.png",
  "02_ore.png",
  "03_crystal_cluster.png",
  "04_diamond.png",
  "05_large_gem.png",
  "06_ring.png",
  "07_necklace.png",
  "08_tiara.png"
];
const itemNames = [
  "小石", "原石", "水晶", "ダイヤ", "大粒の宝石", "指輪", "ネックレス", "ティアラ"
];

let board = [];
let score = 0;
let best = Number(localStorage.getItem("pixelQuestJewelBest") || 0);
let finished = false;

function startMergeGame() {
  if (!boardElement) return;
  board = Array(SIZE * SIZE).fill(null);
  score = 0;
  finished = false;
  addRandomTile();
  addRandomTile();
  updateStatus();
  renderBoard();
  messageElement.textContent = "同じアイテムを合体させて、ティアラを目指そう！";
}

function addRandomTile() {
  const empty = [];
  board.forEach((value, index) => {
    if (value === null) empty.push(index);
  });
  if (!empty.length) return;
  const index = empty[Math.floor(Math.random() * empty.length)];
  board[index] = 0;
}

function updateStatus() {
  scoreElement.textContent = score;
  bestElement.textContent = best;
}

function renderBoard() {
  boardElement.innerHTML = "";
  board.forEach((level) => {
    const cell = document.createElement("div");
    cell.className = "merge-cell" + (level === null ? " empty" : "");
    if (level !== null) {
      const img = document.createElement("img");
      img.src = "items/" + itemFiles[level];
      img.alt = itemNames[level];
      img.draggable = false;
      cell.appendChild(img);
      cell.setAttribute("aria-label", itemNames[level]);
    }
    boardElement.appendChild(cell);
  });
}

function getLines(direction) {
  const lines = [];
  for (let n = 0; n < SIZE; n++) {
    const line = [];
    for (let k = 0; k < SIZE; k++) {
      let row, col;
      if (direction === "left") { row = n; col = k; }
      if (direction === "right") { row = n; col = SIZE - 1 - k; }
      if (direction === "up") { row = k; col = n; }
      if (direction === "down") { row = SIZE - 1 - k; col = n; }
      line.push(row * SIZE + col);
    }
    lines.push(line);
  }
  return lines;
}

function move(direction) {
  if (finished) return;
  const before = board.join(",");
  const next = board.slice();

  getLines(direction).forEach((line) => {
    const values = line.map((index) => board[index]).filter((value) => value !== null);
    const merged = [];
    for (let i = 0; i < values.length; i++) {
      if (values[i] === values[i + 1] && values[i] < MAX_LEVEL) {
        const newLevel = values[i] + 1;
        merged.push(newLevel);
        score += (newLevel + 1) * 10;
        i++;
        if (newLevel === MAX_LEVEL) {
          messageElement.textContent = "TIARA COMPLETE! 보물을 완성했어! 👑";
          finished = true;
        } else {
          messageElement.textContent = itemNames[newLevel] + "に進化したよ！";
        }
      } else {
        merged.push(values[i]);
      }
    }
    while (merged.length < SIZE) merged.push(null);
    line.forEach((index, position) => {
      next[index] = merged[position];
    });
  });

  board = next;
  if (board.join(",") !== before) {
    if (!finished) addRandomTile();
    if (score > best) {
      best = score;
      localStorage.setItem("pixelQuestJewelBest", String(best));
    }
    updateStatus();
    renderBoard();
    if (!finished && !canMove()) {
      messageElement.textContent = "盤面がいっぱい！RESTARTでもう一度遊べるよ。";
      finished = true;
    }
  }
}

function canMove() {
  if (board.some((value) => value === null)) return true;
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const value = board[row * SIZE + col];
      if (col < SIZE - 1 && value === board[row * SIZE + col + 1]) return true;
      if (row < SIZE - 1 && value === board[(row + 1) * SIZE + col]) return true;
    }
  }
  return false;
}

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => move(button.dataset.direction));
});
restartButton?.addEventListener("click", startMergeGame);

// Swipe input for phones and tablets.
let pointerStart = null;
boardElement?.addEventListener("pointerdown", (event) => {
  pointerStart = { x: event.clientX, y: event.clientY };
});
boardElement?.addEventListener("pointerup", (event) => {
  if (!pointerStart) return;
  const dx = event.clientX - pointerStart.x;
  const dy = event.clientY - pointerStart.y;
  pointerStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? "right" : "left");
  } else {
    move(dy > 0 ? "down" : "up");
  }
});
boardElement?.addEventListener("pointercancel", () => { pointerStart = null; });

document.addEventListener("keydown", (event) => {
  const keys = {
    ArrowUp: "up", ArrowDown: "down",
    ArrowLeft: "left", ArrowRight: "right"
  };
  if (keys[event.key] && puzzleScreen && !puzzleScreen.hidden) {
    event.preventDefault();
    move(keys[event.key]);
  }
});
