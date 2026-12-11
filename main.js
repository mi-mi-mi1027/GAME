
// PIXEL QUEST - JEWEL GARDEN

const titleScreen = document.getElementById("titleScreen");
const stageScreen = document.getElementById("stageScreen");
const puzzleScreen = document.getElementById("puzzleScreen");

function showScreen(screen) {
  [titleScreen, stageScreen, puzzleScreen].forEach(item => {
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

// ゲーム設定
const SIZE = 4;
const MAX_LEVEL = 7;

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
  "小石",
  "原石",
  "水晶",
  "ダイヤ",
  "大粒の宝石",
  "指輪",
  "ネックレス",
  "ティアラ"
];

const boardElement = document.getElementById("mergeBoard");
const scoreElement = document.getElementById("mergeScore");
const bestElement = document.getElementById("mergeBest");
const messageElement = document.getElementById("mergeMessage");
const restartButton = document.getElementById("restartMergeButton");

let board = [];
let score = 0;
let finished = false;

let best = Number(
  localStorage.getItem("pixelQuestJewelBest") || 0
);

// ゲーム開始
function startMergeGame() {
  board = Array(SIZE * SIZE).fill(null);
  score = 0;
  finished = false;

  addRandomTile();
  addRandomTile();

  updateStatus();
  renderBoard();

  messageElement.textContent =
    "同じアイテムを合体させて、ティアラを目指そう！";
}

// 空いているマスに小石を追加
function addRandomTile() {
  const empty = [];

  board.forEach((value, index) => {
    if (value === null) empty.push(index);
  });

  if (empty.length === 0) return;

  const index = empty[
    Math.floor(Math.random() * empty.length)
  ];

  board[index] = 0;
}

// スコア表示
function updateStatus() {
  scoreElement.textContent = score;
  bestElement.textContent = best;
}

// 盤面描画
function renderBoard() {
  boardElement.innerHTML = "";

  board.forEach(level => {
    const cell = document.createElement("div");

    cell.className =
      "merge-cell" + (level === null ? " empty" : "");

    if (level !== null) {
      const img = document.createElement("img");

      img.src = "./items/" + itemFiles[level];
      img.alt = itemNames[level];
      img.draggable = false;

      // 画像が見つからない場合
      img.onerror = () => {
        img.style.display = "none";
        cell.textContent = "画像なし";
        cell.style.fontSize = "11px";
        cell.style.color = "#8b4560";

        messageElement.textContent =
          "画像を読み込めないよ：" + itemFiles[level];
      };

      cell.appendChild(img);
      cell.setAttribute("aria-label", itemNames[level]);
    }

    boardElement.appendChild(cell);
  });
}

// 移動するマスの順番
function getLines(direction) {
  const lines = [];

  for (let n = 0; n < SIZE; n++) {
    const line = [];

    for (let k = 0; k < SIZE; k++) {
      let row, col;

      if (direction === "left") {
        row = n;
        col = k;
      }

      if (direction === "right") {
        row = n;
        col = SIZE - 1 - k;
      }

      if (direction === "up") {
        row = k;
        col = n;
      }

      if (direction === "down") {
        row = SIZE - 1 - k;
        col = n;
      }

      line.push(row * SIZE + col);
    }

    lines.push(line);
  }

  return lines;
}

// スワイプ方向へ移動・合体
function move(direction) {
  if (finished) return;

  const before = board.join(",");
  const next = board.slice();

  getLines(direction).forEach(line => {
    const values = line
      .map(index => board[index])
      .filter(value => value !== null);

    const merged = [];

    for (let i = 0; i < values.length; i++) {
      if (
        values[i] === values[i + 1] &&
        values[i] < MAX_LEVEL
      ) {
        const newLevel = values[i] + 1;

        merged.push(newLevel);

        score += (newLevel + 1) * 10;

        messageElement.textContent =
          itemNames[newLevel] + "に進化したよ！";

        i++;

        if (newLevel === MAX_LEVEL) {
          messageElement.textContent =
            "TIARA COMPLETE! 宝物を完成させたよ！ 👑";

          finished = true;
        }
      } else {
        merged.push(values[i]);
      }
    }

    while (merged.length < SIZE) {
      merged.push(null);
    }

    line.forEach((index, position) => {
      next[index] = merged[position];
    });
  });

  board = next;

  // 動きがあった場合だけ新しい小石を追加
  if (board.join(",") !== before) {
    if (!finished) addRandomTile();

    if (score > best) {
      best = score;
      localStorage.setItem(
        "pixelQuestJewelBest",
        String(best)
      );
    }

    updateStatus();
    renderBoard();

    if (!finished && !canMove()) {
      messageElement.textContent =
        "盤面がいっぱい！RESTARTでもう一度遊ぼう！";

      finished = true;
    }
  }
}

// まだ移動できるか確認
function canMove() {
  if (board.some(value => value === null)) {
    return true;
  }

  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const value = board[row * SIZE + col];

      if (
        col < SIZE - 1 &&
        value === board[row * SIZE + col + 1]
      ) return true;

      if (
        row < SIZE - 1 &&
        value === board[(row + 1) * SIZE + col]
      ) return true;
    }
  }

  return false;
}

// スマホのスワイプ操作
let startX = 0;
let startY = 0;
let pointerActive = false;

boardElement.addEventListener("pointerdown", event => {
  if (event.pointerType === "mouse" && event.button !== 0) {
    return;
  }

  startX = event.clientX;
  startY = event.clientY;
  pointerActive = true;

  boardElement.setPointerCapture(event.pointerId);
});

boardElement.addEventListener("pointerup", event => {
  if (!pointerActive) return;

  pointerActive = false;

  const dx = event.clientX - startX;
  const dy = event.clientY - startY;

  const threshold = 25;

  if (
    Math.max(Math.abs(dx), Math.abs(dy)) < threshold
  ) return;

  if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? "right" : "left");
  } else {
    move(dy > 0 ? "down" : "up");
  }
});

boardElement.addEventListener("pointercancel", () => {
  pointerActive = false;
});

// リスタート
restartButton?.addEventListener("click", startMergeGame);
