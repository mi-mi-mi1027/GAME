"use strict";

// ========================================
// PIXEL QUEST - DEEP SEA EXPLORATION
// Slow Descent & Searchlight
// ========================================

const field = document.getElementById("explorationField");
const startButton = document.getElementById("startDiveButton");
const headerReturnButton = document.getElementById("returnButton");

const timerDisplay = document.getElementById("timer");
const agentSpeech = document.getElementById("agentSpeech");

const DIVE_TIME = 3 * 60;
const ASSET_PATH = "../items/deep-sea-assets/";
const START_DEPTH = 120;
const DESCENT_SPEED = 2; // 1秒あたりの下降メートル数

const COLLECT_DISTANCE = 55;
const TREASURE_SPAWN_INTERVAL = 6000;

const treasureFiles = [
  "01_blue_crystal.png",
  "02_amethyst_cluster.png",
  "03_deep_sea_core.png",
  "04_ancient_coin.png",
  "05_seabed_gear.png",
  "06_abyssal_relic.png",
  "07_sakura_shell.png",
  "08_blue_pearl.png",
  "09_conch_shell.png",
  "10_glowing_jellyfish.png",
  "11_star_fragment_starfish.png",
  "12_moonlight_scale.png"
];

let isDiving = false;
let remainingTime = DIVE_TIME;
let timerInterval = null;

let rov = null;
let currentLayer = null;
let darkness = null;

let currentDepth = START_DEPTH;
let particleLayer = null;

let collectedCount = 0;
let treasureLayer = null;
let treasures = [];
let lightPosition = { x: 0, y: 0 };

// MISSION REPORT
let missionCompleteOverlay = null;
let missionReportOverlay = null;
let diveStartTime = null;
let recoveredItems = [];

// ========================================
// INITIALIZE
// ========================================

function initializeGame() {
  field.innerHTML = "";

  // 海中の背景レイヤー
  currentLayer = document.createElement("div");
  currentLayer.className = "deep-sea-current";
  field.appendChild(currentLayer);

  // 浮遊粒子レイヤー
  particleLayer = document.createElement("div");
  particleLayer.className = "marine-snow";
  field.appendChild(particleLayer);

  // お宝配置用レイヤー
　treasureLayer = document.createElement("div");
　treasureLayer.className = "treasure-layer";
　field.appendChild(treasureLayer);

createMarineSnow();

  // 暗闇とサーチライト
  darkness = document.createElement("div");
  darkness.className = "deep-sea-darkness";
  field.appendChild(darkness);

  // 景色のレイヤー
    const scenery = document.createElement("div");
    scenery.className = "deep-sea-scenery";
    field.appendChild(scenery);

    // 命綱
    const tether = document.createElement("div");
    tether.className = "rov-tether";
    field.appendChild(tether);

    // 探索機
    rov = document.createElement("img");
    rov.src = ASSET_PATH + "vehicles/rov_standard.png";
    rov.alt = "ROV";
    rov.className = "rov-player";
    field.appendChild(rov);

  // ライトの初期位置
  moveSearchlight(
    field.clientWidth / 2,
    field.clientHeight / 2
  );

  // ソナー演出用レイヤー
const sonarIntro = document.createElement("div");
sonarIntro.className = "sonar-intro";
sonarIntro.innerHTML = `
  <div class="sonar-grid"></div>

  <div class="sonar-content">
    <div class="sonar-label">DEEP SEA SCANNER</div>

    <div class="sonar-screen">
      <div class="sonar-circle sonar-circle-1"></div>
      <div class="sonar-circle sonar-circle-2"></div>
      <div class="sonar-circle sonar-circle-3"></div>

      <div class="sonar-crosshair"></div>
      <div class="sonar-sweep"></div>
      <div class="sonar-blip sonar-blip-1"></div>
      <div class="sonar-blip sonar-blip-2"></div>
      <div class="sonar-blip sonar-blip-3"></div>
    </div>

    <div class="sonar-status">
      <span class="sonar-status-text">INITIALIZING SONAR...</span>
      <span class="sonar-progress"></span>
    </div>

    <div class="sonar-complete">SONAR SCAN COMPLETE</div>
    <div class="sonar-start">DIVING START</div>
  </div>
`;

field.appendChild(sonarIntro);
  updateTimerDisplay();
  setSpeech("潜水準備が整いました。周囲を照らして探索しましょう！");
  createMissionScreens();
}

// ========================================
// MARINE SNOW
// ========================================

function createMarineSnow() {
  particleLayer.innerHTML = "";

  for (let i = 0; i < 35; i++) {
    const particle = document.createElement("span");
    particle.className = "marine-particle";

    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${5 + Math.random() * 12}s`;
    particle.style.animationDelay = `${-Math.random() * 12}s`;
    particle.style.setProperty(
      "--drift",
      `${-30 + Math.random() * 60}px`
    );

    particleLayer.appendChild(particle);
  }
}

// ========================================
// SEARCHLIGHT
// ========================================

function moveSearchlight(x, y) {
  if (!darkness) return;

  const lightRadius = Math.max(
    100,
    Math.min(field.clientWidth, field.clientHeight) * 0.32
  );

  darkness.style.background = `
    radial-gradient(
      circle ${lightRadius}px at ${x}px ${y}px,
      rgba(0, 0, 0, 0) 0%,
      rgba(0, 0, 0, 0.08) 45%,
      rgba(0, 0, 0, 0.48) 72%,
      rgba(0, 2, 14, 0.94) 100%
    )
  `;

  darkness.style.setProperty("--light-x", `${x}px`);
  darkness.style.setProperty("--light-y", `${y}px`);
}

// マウス・指の動きにライトを追従させる
field.addEventListener("pointermove", event => {
  const rect = field.getBoundingClientRect();

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  moveSearchlight(x, y);
});

field.addEventListener("pointerdown", event => {
  const rect = field.getBoundingClientRect();

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  lightPosition.x = x;
  lightPosition.y = y;

  moveSearchlight(x, y);

  // タップした対象がお宝なら回収
  const treasure = event.target.closest(".deep-sea-treasure");

  if (treasure && isDiving) {
    collectTreasure(treasure);
  }
});

// ========================================
// DIVE CONTROL
// ========================================

function startDive() {
  if (isDiving) return;

  isDiving = true;
  remainingTime = DIVE_TIME;
  currentDepth = START_DEPTH;
  diveStartTime = Date.now();
　collectedCount = 0;
　recoveredItems = [];
　updateTreasureDisplay();

  updateTreasureDisplay();

  clearInterval(timerInterval);

  const depthDisplay = document.getElementById("depth");
  if (depthDisplay) {
    depthDisplay.innerHTML = `${currentDepth} <small>m</small>`;
  }

  updateTimerDisplay();

  const sonarIntro = field.querySelector(".sonar-intro");
　// ソナー演出中はボタンを一時停止
　startButton.disabled = true;
  // ソナー演出開始
  if (sonarIntro) {
    sonarIntro.classList.remove("sonar-active");
    void sonarIntro.offsetWidth;
    sonarIntro.classList.add("sonar-active");
  }

  setSpeech("ソナーを起動しています。周囲の状況を確認します……");

  // 演出終了後に潜航開始
  setTimeout(() => {
    if (!isDiving) return;

    if (sonarIntro) {
      sonarIntro.classList.remove("sonar-active");
    }

    field.classList.add("is-diving");
    spawnTreasures();
    
    startButton.textContent = "RETURN TO BASE";
　　　startButton.disabled = false;

    setSpeech("ソナースキャン完了。潜航を開始します！");

    timerInterval = setInterval(() => {
      remainingTime--;
      currentDepth += DESCENT_SPEED;

      updateTimerDisplay();

      if (depthDisplay) {
        depthDisplay.innerHTML = `${currentDepth} <small>m</small>`;
      }

      if (remainingTime <= 0) {
        endDive("潜水時間が終了しました。母船へ帰還します！");
      }
    }, 1000);

  }, 2800);
}

function endDive(message) {
  if (!isDiving) return;

  isDiving = false;

  clearInterval(timerInterval);
  timerInterval = null;

  field.classList.remove("is-diving");
  startButton.textContent = "START DIVE";
　startButton.disabled = false;

  setSpeech(message);

  // MISSION COMPLETE演出
  showMissionComplete();
}

// ========================================
// DISPLAY
// ========================================

function updateTimerDisplay() {
  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  timerDisplay.textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

let speechTimeout = null;

function setSpeech(message) {
  if (!agentSpeech) return;

  // 前の消去タイマーを解除
  clearTimeout(speechTimeout);

  // セリフを表示
  agentSpeech.textContent = message;
  agentSpeech.classList.remove("is-hidden");

  // 3秒後にフェードアウト
  speechTimeout = setTimeout(() => {
    agentSpeech.classList.add("is-hidden");
  }, 3000);
}

// ========================================
// BUTTONS
// ========================================

startButton.addEventListener("click", () => {
  if (isDiving) {
    endDive("母船への帰還を開始します。");
  } else {
    startDive();
  }
});

headerReturnButton.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  isDiving = false;

  window.location.href = "../index.html";
});

// ========================================
// RESIZE
// ========================================

window.addEventListener("resize", () => {
  moveSearchlight(
    field.clientWidth / 2,
    field.clientHeight / 2
  );
});

initializeGame();

// ========================================
// TREASURE SYSTEM
// ========================================

function spawnTreasures() {
  if (!treasureLayer) return;

  treasureLayer.innerHTML = "";
  treasures = [];

  // 前回の出現タイマーを停止
  clearInterval(treasureSpawnInterval);

  // 最初の1個を出現
  createTreasure();

  // 6秒ごとに追加
  treasureSpawnInterval = setInterval(() => {
    if (!isDiving) return;

    createTreasure();
  }, TREASURE_SPAWN_INTERVAL);
}

function createTreasure() {
  if (!treasureLayer || !isDiving) return;

  const width = field.clientWidth;
  const height = field.clientHeight;

  const filename =
    treasureFiles[Math.floor(Math.random() * treasureFiles.length)];

  const treasure = document.createElement("img");

  treasure.src = ASSET_PATH + "treasures/" + filename;
  treasure.alt = "Deep sea treasure";
  treasure.className = "deep-sea-treasure";

  // 左右の端を避けてランダム配置
  const margin = 45;
  const x = margin + Math.random() * Math.max(1, width - margin * 2);

  // 画面下端から少し下で出現
  const startY = height + 30;

  treasure.style.left = `${x}px`;
  treasure.style.top = `${startY}px`;
  treasure.style.setProperty("--start-y", `${startY}px`);

  treasure.dataset.x = x;
  treasure.dataset.y = startY;

  // 画面外に出たら削除
  treasure.addEventListener("animationend", event => {
    if (event.animationName !== "treasureRise") return;

    treasure.remove();
    treasures = treasures.filter(item => item !== treasure);
  });

  treasureLayer.appendChild(treasure);
  treasures.push(treasure);
}

function collectTreasure(treasure) {
  if (!treasure || treasure.classList.contains("collected")) return;

  treasure.classList.add("collected");

  collectedCount++;
  updateTreasureDisplay();
  recoveredItems.push({
  src: treasure.src,
  name: treasure.alt
　});

  setSpeech("お宝を回収しました！引き続き周囲を探索しましょう。");

  treasure.addEventListener("transitionend", () => {
    treasure.remove();
  }, { once: true });

  // 念のため、アニメーションが終わらなくても削除
  setTimeout(() => treasure.remove(), 500);

  treasures = treasures.filter(item => item !== treasure);

}

function updateTreasureDisplay() {
  const display = document.getElementById("treasureCount");

  if (display) {
    display.textContent = collectedCount;
  }
}


// ========================================
// MISSION COMPLETE & REPORT
// ========================================

function createMissionScreens() {
  // MISSION COMPLETE POPUP
  missionCompleteOverlay = document.createElement("div");
  missionCompleteOverlay.className = "mission-complete-overlay";

  missionCompleteOverlay.innerHTML = `
    <div class="mission-complete-panel">
      <div class="mission-complete-line"></div>
      <p class="mission-complete-label">DEEP SEA DIVISION</p>
      <h2>MISSION<br>COMPLETE!!</h2>
      <p class="mission-complete-sub">DIVE DATA RECEIVED</p>
      <button class="mission-report-button">
        VIEW MISSION REPORT
      </button>
    </div>
  `;

  document.body.appendChild(missionCompleteOverlay);

  // MISSION REPORT
  missionReportOverlay = document.createElement("div");
  missionReportOverlay.className = "mission-report-overlay";

  document.body.appendChild(missionReportOverlay);

  missionCompleteOverlay
    .querySelector(".mission-report-button")
    .addEventListener("click", showMissionReport);
}

function showMissionComplete() {
  if (!missionCompleteOverlay) return;

  missionCompleteOverlay.classList.add("is-visible");
}

function showMissionReport() {
  if (!missionReportOverlay) return;

  const diveDuration = DIVE_TIME - remainingTime;
  const minutes = Math.floor(diveDuration / 60);
  const seconds = diveDuration % 60;

  const durationText =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const itemHTML = recoveredItems.length
    ? recoveredItems.map(item => `
        <div class="report-item">
          <img src="${item.src}" alt="${item.name}">
          <span>${item.name}</span>
        </div>
      `).join("")
    : `<p class="report-empty">NO ITEMS RECOVERED</p>`;

  missionReportOverlay.innerHTML = `
    <div class="mission-report-panel">

      <header class="report-header">
        <p>PIXEL QUEST / DEEP SEA DIVISION</p>
        <h2>MISSION REPORT</h2>
        <span class="report-status">● MISSION COMPLETED</span>
      </header>

      <section class="report-section">
        <h3>MISSION DATA</h3>
        <div class="report-data-grid">
          <div>
            <span>DIVE DURATION</span>
            <strong>${durationText}</strong>
          </div>
          <div>
            <span>MAXIMUM DEPTH</span>
            <strong>${currentDepth} m</strong>
          </div>
          <div>
            <span>RECOVERED ITEMS</span>
            <strong>${collectedCount}</strong>
          </div>
        </div>
      </section>

      <section class="report-section">
        <h3>RECOVERED ITEMS</h3>
        <div class="report-items">
          ${itemHTML}
        </div>
      </section>

      <section class="report-section">
        <h3>BIOLOGICAL OBSERVATIONS</h3>
        <p class="report-empty">
          NO SPECIMENS RECORDED
        </p>
      </section>

      <section class="report-section operator-note">
        <h3>OPERATOR'S NOTE / TRIESTE</h3>
        <p id="reportTriesteComment">
  今回の調査結果を母船に送信しました。お疲れさまでした！
</p>
      </section>

      <footer class="report-footer">
        <span>REPORT STATUS: ARCHIVED</span>
        <span>END OF REPORT</span>
      </footer>

      <div class="report-navigation">
  <button class="report-retry-button">
    REPEAT DIVE
  </button>
  <button class="report-return-button">
    RETURN TO TITLE
  </button>
</div>

    </div>
  `;

  missionCompleteOverlay.classList.remove("is-visible");
  missionReportOverlay.classList.add("is-visible");

  // もう一度探索する
missionReportOverlay
  .querySelector(".report-retry-button")
  .addEventListener("click", () => {
    window.location.reload();
  });

// トップページへ戻る
missionReportOverlay
  .querySelector(".report-return-button")
  .addEventListener("click", () => {
    window.location.href = "../index.html";
  });
}
