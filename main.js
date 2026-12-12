
/* =========================
   PIXEL QUEST - JEWEL GARDEN
========================= */

// 画面切り替え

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
  if (clearResultTimeout !== null) {
    clearTimeout(clearResultTimeout);
    clearResultTimeout = null;
  }

  stopTimer();
  closeResult();
  showScreen(stageScreen);
});


// ゲーム設定

const SIZE = 4;
const MAX_LEVEL = 7;
const CLEAR_BONUS = 10000;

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
const timeElement = document.getElementById("mergeTime");
const messageElement = document.getElementById("mergeMessage");

const restartButton = document.getElementById("restartMergeButton");

const resultModal = document.getElementById("resultModal");
const resultTitle = document.getElementById("resultTitle");
const resultDescription = document.getElementById("resultDescription");
const resultScore = document.getElementById("resultScore");
const resultTime = document.getElementById("resultTime");

const retryButton = document.getElementById("retryButton");
const titleButton = document.getElementById("titleButton");

let board = [];
let score = 0;
let best = Number(localStorage.getItem("pixelQuestJewelBest") || 0);

let finished = false;

let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let clearResultTimeout = null;


// 時間表示

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(remainingSeconds).padStart(2, "0")
  );
}

function updateTimer() {
  elapsedTime = Math.floor(
    (Date.now() - startTime) / 1000
  );

  timeElement.textContent = formatTime(elapsedTime);
}

function startTimer() {
  stopTimer();

  startTime = Date.now();
  elapsedTime = 0;

  updateTimer();

  timerInterval = setInterval(updateTimer, 1000);
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}


// ゲーム開始

function startMergeGame() {
  closeResult();
   if (clearResultTimeout !== null) {
  clearTimeout(clearResultTimeout);
  clearResultTimeout = null;
}

  board = Array(SIZE * SIZE).fill(null);
  score = 0;
  finished = false;

  addRandomTile();
  addRandomTile();

  updateStatus();
  renderBoard();

  messageElement.textContent =
    "同じアイテムを合体させて、ティアラを目指そう！";

  startTimer();
}


// 空きマスに小石を追加

function addRandomTile() {
  const empty = [];

  board.forEach((value, index) => {
    if (value === null) {
      empty.push(index);
    }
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

function renderBoard(mergeEffects = []) {
  boardElement.innerHTML = "";

  board.forEach((level, index) => {
    const cell = document.createElement("div");

    cell.className =
      "merge-cell" + (level === null ? " empty" : "");

    if (level !== null) {
      const img = document.createElement("img");

      img.src = "./items/" + itemFiles[level];
      img.alt = itemNames[level];
      img.draggable = false;

      img.onerror = () => {
        img.style.display = "none";
        cell.textContent = "画像なし";
        cell.style.fontSize = "11px";

        messageElement.textContent =
          "画像を読み込めないよ：" + itemFiles[level];
      };

      cell.appendChild(img);
      cell.setAttribute("aria-label", itemNames[level]);
    }

    // マージ演出
    const effect = mergeEffects.find(
      item => item.index === index
    );

    if (effect) {
      // クリスタル以上ならキラッと光る
      if (effect.level >= 2) {
        cell.classList.add("merge-shine");
      }

      // スコアを浮かび上がらせる
      const scorePop = document.createElement("span");
      scorePop.className = "merge-score-pop";
      scorePop.textContent = "+" + effect.points;

      cell.appendChild(scorePop);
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

// ゲーム終了処理

function finishGame(type) {
  if (finished) return;

  finished = true;
  stopTimer();
  updateTimer();

  // ティアラ完成ボーナス
  if (type === "clear") {
    score += CLEAR_BONUS;
     
// クリア時のクラッカー演出
function launchConfetti() {
  const oldLayer = resultModal.querySelector(".confetti-layer");
  oldLayer?.remove();

  const layer = document.createElement("div");
  layer.className = "confetti-layer";

  const colors = [
    "#8ed8f5",
    "#b7a7ff",
    "#ffadd6",
    "#ffe28a",
    "#a5e8d1",
    "#ffffff"
  ];

  for (let i = 0; i < 32; i++) {
    const ribbon = document.createElement("span");
    ribbon.className = "confetti-ribbon";

    const angle = (Math.PI * 2 * i) / 32;
    const distance = 100 + Math.random() * 230;

    ribbon.style.background =
      colors[Math.floor(Math.random() * colors.length)];

    ribbon.style.setProperty(
      "--drift-x",
      `${Math.cos(angle) * distance}px`
    );

    ribbon.style.setProperty(
      "--drift-y",
      `${Math.sin(angle) * distance - 50}px`
    );

    ribbon.style.setProperty(
      "--spin",
      `${Math.random() * 900 - 450}deg`
    );

    ribbon.style.setProperty(
      "--delay",
      `${Math.random() * 0.18}s`
    );

    layer.appendChild(ribbon);
  }

  resultModal.appendChild(layer);

  // 演出が終わったら片付ける
  setTimeout(() => {
    layer.remove();
  }, 2300);
}

  }

  // クリアボーナス込みでベストスコアを更新
  if (score > best) {
    best = score;

    try {
      localStorage.setItem(
        "pixelQuestJewelBest",
        String(best)
      );
    } catch (error) {
      console.warn("ベストスコアを保存できませんでした。");
    }
  }

  updateStatus();

  resultScore.textContent = score.toLocaleString();
  resultTime.textContent = formatTime(elapsedTime);

  resultModal.classList.toggle("is-clear", type === "clear");

  if (type === "clear") {
    resultTitle.textContent = "JEWEL COMPLETE!";
    resultDescription.textContent =
      "ティアラが完成したよ！おめでとう！";

    // ティアラの演出を作成
    const panel =
      resultModal.querySelector(".result-panel") ||
      resultModal.querySelector(".result-modal-content");

    if (panel) {
      panel.querySelector(".clear-visual")?.remove();

      const visual = document.createElement("div");
      visual.className = "clear-visual";

      const tiara = document.createElement("img");
      tiara.className = "clear-tiara";
      tiara.src = "./items/08_tiara.png";
      tiara.alt = "完成したティアラ";

      visual.appendChild(tiara);

      for (let i = 0; i < 5; i++) {
        const sparkle = document.createElement("span");
        sparkle.className = "clear-sparkle";
        sparkle.textContent = "✦";
        visual.appendChild(sparkle);
      }

      panel.insertBefore(visual, resultTitle);
    }

    resultDescription.textContent =
      "ティアラが完成！ +10,000 BONUS!";
  } else {
    resultTitle.textContent = "GAME OVER";
    resultDescription.textContent =
      "盤面がいっぱいになっちゃった！";

    resultModal
      .querySelector(".clear-visual")
      ?.remove();
  }
if (type === "clear") {
  launchConfetti();
}
  resultModal.hidden = false;
}



// ポップアップを閉じる

function closeResult() {
  resultModal.hidden = true;
}


// スワイプ方向へ移動・合体

function move(direction) {
  if (finished) return;

  const before = board.join(",");
  const next = board.slice();

  let cleared = false;
   const mergeEffects = [];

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
const points = (newLevel + 1) * 10;

// 合成後のマス位置と獲得スコアを記録
mergeEffects.push({
  index: line[merged.length],
  points: points,
  level: newLevel
});

merged.push(newLevel);
score += points;

        messageElement.textContent =
          itemNames[newLevel] + "に進化したよ！";

        i++;

        if (newLevel === MAX_LEVEL) {
          cleared = true;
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

  // 盤面に変化があった場合だけ処理する

  if (board.join(",") !== before) {

    if (score > best) {
      best = score;

      localStorage.setItem(
        "pixelQuestJewelBest",
        String(best)
      );
    }

    updateStatus();

    if (!cleared) {
      addRandomTile();
    }

    renderBoard(mergeEffects);

    if (cleared) {
  // ティアラが完成した時点で操作とタイマーを停止
  finished = true;
  stopTimer();
  updateTimer();

  messageElement.textContent =
    "ティアラが完成したよ！おめでとう！";

  // 1.2秒間、完成した盤面を見せてからリザルトへ
  clearResultTimeout = setTimeout(() => {
    finished = false;
    clearResultTimeout = null;
    finishGame("clear");
  }, 1200);

  return;
}

    if (!canMove()) {
      finishGame("over");
    }
  }
}


// 移動可能か確認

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
      ) {
        return true;
      }

      if (
        row < SIZE - 1 &&
        value === board[(row + 1) * SIZE + col]
      ) {
        return true;
      }
    }
  }

  return false;
}


// スマホのスワイプ操作

let startX = 0;
let startY = 0;
let pointerActive = false;

boardElement.addEventListener("pointerdown", event => {
  if (finished) return;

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
  ) {
    return;
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? "right" : "left");
  } else {
    move(dy > 0 ? "down" : "up");
  }
});

boardElement.addEventListener("pointercancel", () => {
  pointerActive = false;
});


// リスタート・タイトルに戻る

restartButton?.addEventListener("click", startMergeGame);

retryButton?.addEventListener("click", startMergeGame);

titleButton?.addEventListener("click", () => {
  if (clearResultTimeout !== null) {
    clearTimeout(clearResultTimeout);
    clearResultTimeout = null;
  }

  stopTimer();
  closeResult();
  showScreen(titleScreen);
});


// PCの矢印キー操作にも対応

document.addEventListener("keydown", event => {
  const keys = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };

  if (
    keys[event.key] &&
    puzzleScreen &&
    !puzzleScreen.hidden
  ) {
    event.preventDefault();
    move(keys[event.key]);
  }
});

/* クリスタル以上のマージ時の光 */
.merge-cell.merge-shine::after {
  content: "";
  position: absolute;
  z-index: 5;
  inset: -15%;
  border-radius: 15px;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    transparent 30%,
    rgba(255, 255, 255, .1) 40%,
    rgba(255, 255, 255, .95) 50%,
    rgba(180, 235, 255, .65) 56%,
    transparent 70%
  );
  transform: translateX(-120%) rotate(10deg);
  animation: itemShine .75s ease-out forwards;
}

@keyframes itemShine {
  0% {
    transform: translateX(-120%) rotate(10deg);
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
  100% {
    transform: translateX(120%) rotate(10deg);
    opacity: 0;
  }
}
