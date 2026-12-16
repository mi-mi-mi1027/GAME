"use strict";

// ========================================
// PIXEL QUEST - DEEP SEA EXPLORATION
// Slow Descent & Searchlight
// ========================================

const field = document.getElementById("explorationField");
const startButton = document.getElementById("startDiveButton");
const returnButton = document.getElementById("returnDiveButton");
const headerReturnButton = document.getElementById("returnButton");

const timerDisplay = document.getElementById("timer");
const agentSpeech = document.getElementById("agentSpeech");

const DIVE_TIME = 5 * 60;
const ASSET_PATH = "../items/deep-sea-assets/";
const START_DEPTH = 120;
const DESCENT_SPEED = 2; // 1秒あたりの下降メートル数

const TREASURE_COUNT = 8;
const COLLECT_DISTANCE = 55;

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

// タップした場所にもライトを向ける
field.addEventListener("pointerdown", event => {
  const rect = field.getBoundingClientRect();

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  moveSearchlight(x, y);
});

// ========================================
// DIVE CONTROL
// ========================================

function startDive() {
  if (isDiving) return;

  isDiving = true;
  remainingTime = DIVE_TIME;
  currentDepth = START_DEPTH;

  clearInterval(timerInterval);

  const depthDisplay = document.getElementById("depth");
  if (depthDisplay) {
    depthDisplay.innerHTML = `${currentDepth} <small>m</small>`;
  }

  updateTimerDisplay();

  const sonarIntro = field.querySelector(".sonar-intro");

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

  setSpeech(message);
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

function setSpeech(message) {
  if (agentSpeech) {
    agentSpeech.textContent = message;
  }
}

// ========================================
// BUTTONS
// ========================================

startButton.addEventListener("click", startDive);

returnButton.addEventListener("click", () => {
  endDive("母船への帰還を開始します。");
});

headerReturnButton.addEventListener("click", () => {
  endDive("母船への帰還を開始します。");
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
