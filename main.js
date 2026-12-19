
/* =========================
   PIXEL QUEST - JEWEL GARDEN
========================= */

// 画面切り替え

const titleScreen = document.getElementById("titleScreen");
const stageScreen = document.getElementById("stageScreen");
const puzzleScreen = document.getElementById("puzzleScreen");
const collectionScreen = document.getElementById("collectionScreen");

function showScreen(screen) {
  [
    titleScreen,
    stageScreen,
    puzzleScreen,
    collectionScreen
  ].forEach(item => {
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
let isAnimating = false;
let moveAnimationId = 0;
let comboCount = 0;

// コレクション保存用データ
const COLLECTION_KEY = "pixelQuestJewelCollection";

const COLLECTION_COLORS = [
  "normal",
  "green",
  "blue",
  "pink",
  "purple",
  "gold"
];

// レベル0〜7の8段階を保存
function createEmptyCollection() {
  const collection = {};

  COLLECTION_COLORS.forEach(color => {
    collection[color] = Array(8).fill(false);
  });

  return collection;
}

// 保存済みデータを読み込む
function loadCollection() {
  try {
    const saved = localStorage.getItem(COLLECTION_KEY);

    if (!saved) {
      return createEmptyCollection();
    }

    const parsed = JSON.parse(saved);
    const collection = createEmptyCollection();

    COLLECTION_COLORS.forEach(color => {
      if (Array.isArray(parsed[color])) {
        collection[color] = Array(8).fill(false);

        parsed[color].slice(0, 8).forEach((value, index) => {
          collection[color][index] = value === true;
        });
      }
    });

    return collection;

  } catch (error) {
    console.error("コレクション読み込みエラー:", error);
    return createEmptyCollection();
  }
}

// 現在のコレクション
let collectionData = loadCollection();

// コレクションを保存する
function saveCollection() {
  try {
    localStorage.setItem(
      COLLECTION_KEY,
      JSON.stringify(collectionData)
    );
  } catch (error) {
    console.error("コレクション保存エラー:", error);
  }
}

// アイテムをコレクションに登録する
function registerCollectionItem(level, color = "normal") {
  if (!COLLECTION_COLORS.includes(color)) return;
  if (level < 0 || level > 7) return;

  if (!collectionData[color][level]) {
    collectionData[color][level] = true;
    saveCollection();

    console.log(
      "コレクション登録:",
      color,
      level
    );
  }
}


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
isAnimating = false;
comboCount = 0;

// 前の移動アニメーションが残っていたら解除
moveAnimationId++;
document.querySelectorAll(".tile-move-overlay").forEach(item => {
  item.remove();
});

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

function renderBoard(movingDestinations = []) {
  boardElement.innerHTML = "";

  const movingSet = new Set(movingDestinations);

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

      if (movingSet.has(index)) {
        cell.classList.add("tile-arrival-hidden");
      }
    }

    boardElement.appendChild(cell);
  });
}

// マージ演出を表示
function showMergeEffects(mergeEffects) {
  mergeEffects.forEach(effect => {
    const cell = boardElement.children[effect.index];
    if (!cell) return;

    if (effect.level >= 2) {
      cell.classList.add("merge-shine");
    }

    const scorePop = document.createElement("span");
    scorePop.className = "merge-score-pop";
    scorePop.textContent = "+" + effect.points;

    cell.appendChild(scorePop);
  });
}

// コンボ・同時マージのボーナス表示
function showBonusText(text, className) {
  const bonus = document.createElement("div");

  bonus.className = "merge-bonus-text " + className;
  bonus.textContent = text;

  boardElement.appendChild(bonus);

  setTimeout(() => {
    bonus.remove();
  }, 1300);
}

// ティアラ完成時の特別演出
function playTiaraAnimation() {
  const tiaraIndex = board.indexOf(MAX_LEVEL);
  if (tiaraIndex === -1) return;

  const cell = boardElement.children[tiaraIndex];
  if (!cell) return;

  cell.classList.add("tiara-complete");

  return new Promise(resolve => {
    setTimeout(resolve, 1300);
  });
}

// 移動前のアイテムの位置を記録
function captureTilePositions() {
  const snapshots = new Map();

  boardElement.querySelectorAll(".merge-cell").forEach(
    (cell, index) => {
      const img = cell.querySelector("img");
      if (!img) return;

      snapshots.set(index, {
        src: img.src,
        alt: img.alt,
        rect: img.getBoundingClientRect()
      });
    }
  );

  return snapshots;
}

// アイテムを実際の移動先までアニメーションさせる
function animateTileMoves(moves, snapshots, animationId) {
  const animations = [];
  const destinations = new Set(
    moves.map(move => move.to)
  );

  moves.forEach(move => {
    const source = snapshots.get(move.from);
    const destinationCell =
      boardElement.children[move.to];

    const destinationImg =
      destinationCell?.querySelector("img");

    if (!source || !destinationImg) return;

    // 移動前の画像を一時的なアニメーション用画像にする
    const overlay = document.createElement("img");

    overlay.src = source.src;
    overlay.alt = source.alt;
    overlay.draggable = false;
    overlay.className = "tile-move-overlay";

    const from = source.rect;
    const to = destinationImg.getBoundingClientRect();

    Object.assign(overlay.style, {
      position: "fixed",
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
      objectFit: "contain",
      pointerEvents: "none",
      zIndex: "999",
      margin: "0",
      transformOrigin: "top left"
    });

    document.body.appendChild(overlay);

    const dx = to.left - from.left;
    const dy = to.top - from.top;
    const scaleX = to.width / from.width;
    const scaleY = to.height / from.height;

    const animation = overlay.animate(
      [
        {
          transform: "translate(0, 0) scale(1)"
        },
        {
          transform:
            `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`
        }
      ],
      {
        duration: 340,
        easing: "cubic-bezier(.22, .61, .36, 1)",
        fill: "forwards"
      }
    );

    animations.push(
      animation.finished.catch(() => {}).then(() => {
        overlay.remove();
      })
    );
  });

  return Promise.all(animations).then(() => {
    // 新しいゲームが始まっていたら、古い処理は行わない
    if (animationId !== moveAnimationId) return;

   destinations.forEach(index => {
  const cell = boardElement.children[index];
  if (!cell) return;

  cell.classList.remove("tile-arrival-hidden");
});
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

  setTimeout(() => {
    layer.remove();
  }, 2300);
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
  if (finished || isAnimating) return;

  const before = board.join(",");
  const next = board.slice();

  // 移動前の画像位置を保存
  const sourceSnapshots = captureTilePositions();

  let cleared = false;
  const mergeEffects = [];
  const tileMoves = [];

  getLines(direction).forEach(line => {
    // アイテムのレベルだけでなく、元のマス番号も保持する
    const values = line
      .map(index => ({
        level: board[index],
        from: index
      }))
      .filter(tile => tile.level !== null);

    const merged = [];

    for (let i = 0; i < values.length; i++) {
      const current = values[i];
      const following = values[i + 1];

      if (
        following &&
        current.level === following.level &&
        current.level < MAX_LEVEL
      ) {
        const newLevel = current.level + 1;


         // マージで生まれたアイテムをコレクションに登録
CollectionItem(newLevel, "normal");
         
        const points = (newLevel + 1) * 10;
        const destination = line[merged.length];

        // マージ後の位置とスコアを記録
        mergeEffects.push({
          index: registerdestination,
          points: points,
          level: newLevel
        });

        // 2つのアイテムが同じ場所へ合流する
        tileMoves.push({
          from: current.from,
          to: destination,
          merge: true
        });

        tileMoves.push({
          from: following.from,
          to: destination,
          merge: true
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
        const destination = line[merged.length];

        merged.push(current.level);

        // 移動するアイテムだけ記録
        if (current.from !== destination) {
          tileMoves.push({
            from: current.from,
            to: destination,
            merge: false
          });
        }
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
     
      // マージ回数に応じたボーナス
    if (mergeEffects.length > 0) {
      comboCount++;

      // 同時マージボーナス
      const simultaneousBonus =
        Math.max(0, mergeEffects.length - 1) * 50;

      // 連続マージボーナス
      const comboBonus =
        comboCount >= 2 ? comboCount * 100 : 0;

      const totalBonus =
        simultaneousBonus + comboBonus;

      score += totalBonus;

    } else {
      comboCount = 0;
    }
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

    // 移動先のマスを指定
    const movingDestinations = [
      ...new Set(tileMoves.map(move => move.to))
    ];

    isAnimating = true;
    const animationId = ++moveAnimationId;

renderBoard(movingDestinations);

// ボーナス表示
if (mergeEffects.length >= 2) {
  showBonusText(
    "×" + mergeEffects.length + " MERGE! +" +
    (mergeEffects.length - 1) * 50,
    "simultaneous-bonus"
  );
}

if (comboCount >= 2) {
  showBonusText(
    comboCount + " COMBO! +" + comboCount * 100,
    "combo-bonus"
  );
}

// 実際の移動アニメーションを開始

animateTileMoves(
  tileMoves,
  sourceSnapshots,
  animationId
).then(async () => {
  if (animationId !== moveAnimationId) return;

  showMergeEffects(mergeEffects);

  if (cleared) {
    await playTiaraAnimation();

    if (animationId !== moveAnimationId) return;

    finished = false;
    finishGame("clear");
    return;
  }

  if (!canMove()) {
    finishGame("over");
  }

}).catch(error => {
  console.error("移動アニメーションエラー:", error);

}).finally(() => {
  if (animationId === moveAnimationId) {
    isAnimating = false;
  }
});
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

// ---------- タイトル画面の追加メニュー ----------

document.querySelectorAll(".menu-link").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;
    const message = document.getElementById("comingSoonMessage");

    if (page === "collection") {
      message.hidden = true;
      showScreen(collectionScreen);
      return;
    }

    message.textContent = "COMING SOON...";
    message.hidden = false;
  });
});

// COLLECTIONからタイトルに戻る
document.getElementById("collectionBackButton")?.addEventListener("click", () => {
  showCollectionSelect();
  showScreen(titleScreen);
});

document.getElementById("deepSeaButton")?.addEventListener("click", () => {
  window.location.href = "games/index.html";
});

// ---------- COLLECTION ARCHIVE SWITCH ----------

const collectionSelect = document.getElementById("collectionSelect");
const tiaraCollection = document.getElementById("tiaraCollection");
const deepSeaCollection = document.getElementById("deepSeaCollection");

// 最初の2択画面を表示
function showCollectionSelect() {
  collectionSelect.hidden = false;
  tiaraCollection.hidden = true;
  deepSeaCollection.hidden = true;

  window.scrollTo(0, 0);
}

// ========================================
// DEEP SEA TREASURE COLLECTION
// ========================================

const treasureItems = [
  {
    filename: "01_blue_crystal.png",
    name: "BLUE CRYSTAL",
    rarity: "COMMON"
  },
  {
    filename: "02_amethyst_cluster.png",
    name: "AMETHYST",
    rarity: "COMMON"
  },
  {
    filename: "03_deep_sea_core.png",
    name: "ABYSS CORE",
    rarity: "LEGENDARY"
  },
  {
    filename: "04_ancient_coin.png",
    name: "LOST COIN",
    rarity: "RARE"
  },
  {
    filename: "05_seabed_gear.png",
    name: "OLD GEAR",
    rarity: "COMMON"
  },
  {
    filename: "06_abyssal_relic.png",
    name: "ABYSS RELIC",
    rarity: "RARE"
  },
  {
    filename: "07_sakura_shell.png",
    name: "SAKURA SHELL",
    rarity: "RARE"
  },
  {
    filename: "08_blue_pearl.png",
    name: "BLUE PEARL",
    rarity: "RARE"
  },
  {
    filename: "09_conch_shell.png",
    name: "CONCH",
    rarity: "COMMON"
  },
  {
    filename: "10_glowing_jellyfish.png",
    name: "GLOW JELLY",
    rarity: "RARE"
  },
  {
    filename: "11_star_fragment_starfish.png",
    name: "STAR FRAGMENT",
    rarity: "LEGENDARY"
  },
  {
    filename: "12_moonlight_scale.png",
    name: "MOON SCALE",
    rarity: "LEGENDARY"
  }
];

const creatureItems = [
  { filename: "01_glowfish_school.png" },
  { filename: "02_abyssal_eel.png" },
  { filename: "03_giant_glow_whale.png" },
  { filename: "04_lantern_anglerfish.png" },
  { filename: "05_veil_jellyfish.png" },
  { filename: "06_armored_crab.png" },
  { filename: "07_twilight_squid.png" },
  { filename: "08_spined_angler.png" }
];

const anomalyItems = [
  { filename: "00_abandoned_explorer_suit.png" },
  { filename: "01_mysterious_relic.png" },
  { filename: "02_ancient_device.png" },
  { filename: "03_anomaly_capsule.png" },
  { filename: "04_unknown_bones.png" },
  { filename: "05_shipwreck.png" },
  { filename: "06_broken_drone.png" },
  { filename: "07_unknown_structure.png" },
  { filename: "08_old_warning_sign.png" },
  { filename: "09_giant_shadow.png" },
  { filename: "10_anomaly_glow.png" },
  { filename: "11_spiral_phenomenon.png" }
];

const anomalyArchiveComments = {
  "00_abandoned_explorer_suit.png": {
    1: "誰かの探査服がありました。……持ち主はどこへ行ったのでしょう？",
    2: "また探査服ですね。持ち主の記録は残っていないのでしょうか？",
    3: "妙ですね。この探査服、まだ新しいものに見えます。",
    5: "……この海域で、何人の探査員が行方不明になったのでしょう。"
  },
  "01_mysterious_relic.png": {
    1: "興味深い遺物ですね。どのような文明が残したのでしょう？",
    2: "再び同じ遺物ですね。前回の記録と照合してみましょう。",
    3: "……少し気になることがあります。この遺物、以前と同じ場所にありましたか？",
    5: "何度見ても不思議ですね。ボクたちが知らない歴史が眠っているのかもしれません。"
  },
  "02_ancient_device.png": {
    1: "古代の装置でしょうか？内部構造が気になります。",
    2: "再び確認できました。まだ作動する可能性はあるのでしょうか？",
    3: "……微弱な反応を検出しました。前回も記録されていましたか？",
    5: "この装置について、ボクたちは何も理解できていないのかもしれません。"
  }
};

function renderTreasureArchive() {
  const archive = document.getElementById("treasureArchive");
  if (!archive) return;

  let collection = {};

  try {
    collection = JSON.parse(
      localStorage.getItem("deepSeaTreasureCollection")
    ) || {};
  } catch (error) {
    console.error("宝物コレクション読み込みエラー:", error);
  }

  archive.innerHTML = treasureItems.map(item => {
    const count = collection[item.filename] || 0;
    const imagePath = `items/deep-sea-assets/treasures/${item.filename}`;

    return `
      <div class="collection-item ${count > 0 ? "collected" : "locked"}">

      <small class="treasure-rarity ${count > 0 ? item.rarity.toLowerCase() : ""}">
      ${count > 0 ? (
        item.rarity === "COMMON" ? "★" :
        item.rarity === "RARE" ? "★★" :
        item.rarity === "LEGENDARY" ? "★★★" : ""
      ) : "?"}
      </small>

      <img src="${imagePath}" alt="${item.name}">

      <p>${count > 0 ? item.name : "??????"}</p>

      <span class="treasure-count">
      ${count > 0 ? `× ${count}` : "NOT DISCOVERED"}
      </span>

      </div>
    `;
     
  }).join("");
}

function renderCreatureArchive() {
  const archive = document.getElementById("creatureArchive");
  if (!archive) return;

  let discovered = [];

  try {
    discovered = JSON.parse(
      localStorage.getItem("deepSeaDiscoveredCreatures")
    ) || [];
  } catch (error) {
    console.error("生物図鑑読み込みエラー:", error);
  }

  archive.innerHTML = creatureItems.map(item => {
    const isDiscovered = discovered.includes(item.filename);
    const imagePath = `items/deep-sea-assets/creatures/${item.filename}`;

    const name = item.filename
      .replace(/^\d+_/, "")
      .replace(".png", "")
      .replace(/_/g, " ")
      .toUpperCase();

    return `
      <div class="collection-item ${isDiscovered ? "collected" : "locked"}">
        <img src="${imagePath}" alt="${isDiscovered ? name : "UNKNOWN"}">

        <p>${isDiscovered ? name : "??????"}</p>

        <span class="treasure-count">
          ${isDiscovered ? "DISCOVERED" : "NOT DISCOVERED"}
        </span>
      </div>
    `;
  }).join("");
}

function renderAnomalyArchive() {
  const archive = document.getElementById("anomalyArchive");
  if (!archive) return;

  let collection = {};

  try {
    collection = JSON.parse(
      localStorage.getItem("deepSeaAnomalyCollection")
    ) || {};
  } catch (error) {
    console.error("異常物図鑑読み込みエラー:", error);
  }

  archive.innerHTML = anomalyItems.map(item => {
    const count = collection[item.filename] || 0;
    const isDiscovered = count > 0;

    const imagePath =
      `items/deep-sea-assets/anomaly/${item.filename}`;

    const name = item.filename
      .replace(/^\d+_/, "")
      .replace(".png", "")
      .replace(/_/g, " ")
      .toUpperCase();

    return `
      <button
        class="collection-item ${isDiscovered ? "collected" : "locked"} anomaly-card"
        data-filename="${item.filename}"
        ${isDiscovered ? "" : "disabled"}
      >
        <img src="${imagePath}" alt="${isDiscovered ? name : "UNKNOWN"}">

        <p>${isDiscovered ? name : "??????"}</p>

        <span class="treasure-count">
          ${isDiscovered ? `INVESTIGATED × ${count}` : "UNKNOWN"}
        </span>
      </button>
    `;
  }).join("");
}
/* 異常現象の詳細画面を表示 */
document.getElementById("anomalyArchive")?.addEventListener("click", event => {
  const card = event.target.closest(".anomaly-card");

  if (!card || card.disabled) return;

  renderAnomalyDetail(card.dataset.filename);
});
/* 異常現象の詳細画面から戻る */
document.getElementById("anomalyDetailBack")?.addEventListener("click", () => {
  document.getElementById("anomalyDetail").hidden = true;
  document.getElementById("anomalyArchive").hidden = false;

  window.scrollTo(0, 0);
});

function renderAnomalyDetail(filename) {
  let collection = {};

  try {
    collection = JSON.parse(
      localStorage.getItem("deepSeaAnomalyCollection")
    ) || {};
  } catch (error) {
    console.error("異常物図鑑読み込みエラー:", error);
  }

  const count = collection[filename] || 0;
  const item = anomalyItems.find(item => item.filename === filename);

  if (!item || count === 0) return;

  const name = filename
    .replace(/^\d+_/, "")
    .replace(".png", "")
    .replace(/_/g, " ")
    .toUpperCase();

  const comments = anomalyArchiveComments[filename];

  let records = "";

  if (comments) {
    const thresholds = Object.keys(comments)
      .map(Number)
      .sort((a, b) => a - b);

    records = thresholds
      .filter(threshold => threshold <= count)
      .map(threshold => `
        <div class="anomaly-record">
          <small>RECORD / ${threshold}</small>
          <p>${comments[threshold]}</p>
        </div>
      `)
      .join("");
  } else {
    records = `
      <div class="anomaly-record">
        <p>異常現象として解析中です。</p>
      </div>
    `;
  }

  const overlay = document.getElementById("anomalyReportOverlay");

  overlay.innerHTML = `
    <div class="anomaly-report-panel">

      <header>
        <p>PIXEL QUEST / DEEP SEA DIVISION</p>
        <h2>ANOMALY REPORT</h2>
      </header>

      <section>
        <h3>${name}</h3>
        <p>INVESTIGATION COUNT : ${count}</p>
      </section>

      <section class="anomaly-log">
        <h4>TRIESTE'S OBSERVATION LOG</h4>
        ${records}
      </section>

      <button class="report-return-button" id="closeAnomalyReport">
        CLOSE REPORT
      </button>

    </div>
  `;

  overlay.classList.add("is-visible");

  document.getElementById("closeAnomalyReport")
    .addEventListener("click", () => {
      overlay.classList.remove("is-visible");
    });
}

// コレクション画面に移動する
document.querySelectorAll(".collection-select-card").forEach(button => {
  button.addEventListener("click", () => {
    const archive = button.dataset.archive;

    if (archive === "deepsea") {
      renderTreasureArchive();
      renderCreatureArchive();
      renderAnomalyArchive();
    }

    collectionSelect.hidden = true;
    tiaraCollection.hidden = archive !== "tiara";
    deepSeaCollection.hidden = archive !== "deepsea";

    window.scrollTo(0, 0);
  });
});

// コレクションから2択画面に戻る
document.querySelectorAll(".collection-return-button").forEach(button => {
  button.addEventListener("click", showCollectionSelect);
});
