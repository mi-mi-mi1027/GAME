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
const ASSET_PATH = "../../items/deep-sea-assets/";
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

const CREATURE_SPAWN_INTERVAL = 22000;
const CREATURE_OBSERVE_TIME = 1500;

const creatureFiles = [
  "01_glowfish_school.png",
  "02_abyssal_eel.png",
  "03_giant_glow_whale.png",
  "04_lantern_anglerfish.png",
  "05_veil_jellyfish.png",
  "06_armored_crab.png",
  "07_twilight_squid.png",
  "08_spined_angler.png"
];

// 背景を泳ぐ海洋生物
const ambientCreatureFiles = [
  "100_fish.png",
  "101_kumanomi.png",
  "102_angelfish.png",
  "103_harisenbon.png",
  "104_unagi.png",
  "105_manta.png",
  "106_jellyfish.png",
  "107_daiougusokumusi.png",
  "107_hitotumeika.png"
];

const AMBIENT_CREATURE_SPAWN_INTERVAL = 9000;
let ambientCreatureLayer = null;
let ambientCreatureSpawnInterval = null;
let ambientCreatures = [];

const ANOMALY_SPAWN_INTERVAL = 26000;
const ANOMALY_OBSERVE_TIME = 1500;

const anomalyFiles = [
  "00_abandoned_explorer_suit.png",
  "01_mysterious_relic.png",
  "02_ancient_device.png",
  "03_anomaly_capsule.png",
  "04_unknown_bones.png",
  "05_shipwreck.png",
  "06_broken_drone.png",
  "07_unknown_structure.png",
  "08_old_warning_sign.png",
  "09_giant_shadow.png",
  "10_anomaly_glow.png",
  "11_spiral_phenomenon.png"
];

// 生物大量出現イベント
const CREATURE_FEVER_DURATION = 25000; // 25秒
const CREATURE_FEVER_SPAWN_INTERVAL = 500; // 0.5秒ごと
const CREATURE_FEVER_MAX_COUNT = 45;
const CREATURE_FEVER_CHANCE = 0.03; // 3%

let creatureFeverInterval = null;
let creatureFeverTimeout = null;
let isCreatureFever = false;

const CREATURE_FEVER_CHECK_INTERVAL = 10000;
let creatureFeverCheckInterval = null;

// フィーバータイム：トリエステのコメント
const creatureFeverComments = [
  "わあ……！すごい数ですね！こんな光景は初めて見ました。",
  "周囲の生物密度が急上昇しています！記録が追いつきませんね。",
  "ふふ、今日はずいぶん賑やかな海ですね。",
  "あちらにも、こちらにも……！目移りしてしまいます。",
  "これは絶好の観察機会ですね！ボクも頑張って記録します！"
];

// お宝大量出現イベント
const TREASURE_FEVER_DURATION = 25000;
const TREASURE_FEVER_SPAWN_INTERVAL = 500;
const TREASURE_FEVER_MAX_COUNT = 45;
const TREASURE_FEVER_CHANCE = 0.03;

let treasureFeverInterval = null;
let treasureFeverTimeout = null;
let treasureFeverCheckInterval = null;
let isTreasureFever = false;

// お宝フィーバー：トリエステのコメント
const treasureFeverComments = [
  "わあっ！お宝がこんなにたくさん……！",
  "すごいですね！これは記録するだけでも大変そうです！",
  "ふふ、まるで海底に宝物庫が出現したみたいですね。",
  "あちらにもありますよ！見逃さないでくださいね！",
  "これは大発見です！ボクも回収をお手伝いします！"
];

// 巨大生物レア遭遇イベント
const GIANT_CREATURE_SPAWN_INTERVAL = 10000; // 10秒ごとに抽選
const GIANT_CREATURE_CHANCE = 0.005; // 0.5%
const GIANT_CREATURE_DURATION = 45000; // 移動時間45秒

let giantCreatureCheckInterval = null;
let isGiantCreatureEncounter = false;

// 巨大生物遭遇時：トリエステのコメント
const giantCreatureComments = [
  "あっ……！あれは……！こんなに大きな生物がいるなんて……！",
  "すごい……！記録でしか見たことがありませんでした！",
  "まさか、こんな近くで観察できるなんて……！",
  "あの巨体……！いったい全長はどれほどあるのでしょう……。",
  "わあ……！圧巻ですね。ボク、少し見とれてしまいました。",
  "待ってください、記録を……！ああっ、速すぎて追いつきません！",
  "こんな遭遇があるなんて……深海は本当に不思議な場所ですね！"
];

// 巨大ダイオウイカのレア遭遇イベント
const GIANT_SQUID_SPAWN_INTERVAL = 10000;
const GIANT_SQUID_CHANCE = 0.005; // 0.5%
const GIANT_SQUID_DURATION = 45000;

let giantSquidCheckInterval = null;
let isGiantSquidEncounter = false;

// 巨大ダイオウイカ遭遇時：トリエステのコメント
const giantSquidComments = [
  "あっ……！あれは巨大な頭足類……！まさか、こんな大きさの個体が……！",
  "す、すごい……！触腕の長さを測定できますか！？",
  "待ってください……あの吸盤の数は……！記録するだけでも大変そうです。",
  "深海には、まだこんな生物が潜んでいるんですね……！",
  "あの大きな目……こちらを見ているのでしょうか……？",
  "うわあ……！想像以上の迫力ですね。少し圧倒されてしまいました。",
  "これは貴重な観察機会です！できるだけ長く記録しておきましょう！",
  "あの触腕の動き……とても興味深いです。生態を詳しく調べてみたいですね！"
];

let creatureSpawnInterval = null;
let creatureObservationInterval = null;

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
let treasureSpawnInterval = null;

let creatureLayer = null;
let creatures = [];
let discoveredCreatures = [];
let diveDiscoveredCreatures = [];

// ANOMALY SYSTEM
let anomalyLayer = null;
let anomalies = [];
let diveInvestigatedAnomalies = [];
let anomalySpawnInterval = null;
let anomalyObservationInterval = null;
let anomalySpawnTimeouts = [];

// 異常物の累計観測データ
const ANOMALY_COLLECTION_KEY = "deepSeaAnomalyCollection";

function loadAnomalyCollection() {
  try {
    const saved = localStorage.getItem(ANOMALY_COLLECTION_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.error("異常物コレクション読み込みエラー:", error);
    return {};
  }
}

let anomalyCollection = loadAnomalyCollection();

// 異常物の観測回数を保存
function saveAnomalyCollection() {
  try {
    localStorage.setItem(
      ANOMALY_COLLECTION_KEY,
      JSON.stringify(anomalyCollection)
    );
  } catch (error) {
    console.error("異常物コレクション保存エラー:", error);
  }
}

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

  // フィーバー演出用レイヤー
  const feverAnnouncement = document.createElement("div");
  feverAnnouncement.id = "feverAnnouncement";
  feverAnnouncement.className = "fever-announcement is-hidden";

  const feverAnnouncementText = document.createElement("span");
  feverAnnouncementText.id = "feverAnnouncementText";

  feverAnnouncement.appendChild(feverAnnouncementText);
  field.appendChild(feverAnnouncement);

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

  // 深海生物配置用レイヤー
  creatureLayer = document.createElement("div");
  creatureLayer.className = "creature-layer";
  field.appendChild(creatureLayer);

  // 背景海洋生物用レイヤー
  ambientCreatureLayer = document.createElement("div");
  ambientCreatureLayer.className = "ambient-creature-layer";
  field.appendChild(ambientCreatureLayer);

    // 異常現象配置用レイヤー
  anomalyLayer = document.createElement("div");
  anomalyLayer.className = "anomaly-layer";
  field.appendChild(anomalyLayer);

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
  lightPosition.x = x;
  lightPosition.y = y;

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
  diveDiscoveredCreatures = [];
  diveInvestigatedAnomalies = [];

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

    const stratumStatus = document.getElementById("stratumStatus");
if (stratumStatus) {
  stratumStatus.textContent = "ACTIVE";
  stratumStatus.classList.add("is-active");
}

    field.classList.add("is-diving");
    spawnTreasures();
    spawnCreatures();
    spawnAnomalies();
    spawnAmbientCreatures();

    // フィーバー発生抽選
    clearInterval(creatureFeverCheckInterval);

    // 通常のフィーバー発生抽選
    creatureFeverCheckInterval = setInterval(() => {
      if (!isDiving || isCreatureFever) return;

      if (Math.random() < CREATURE_FEVER_CHANCE) {
        startCreatureFever();
      }
    }, CREATURE_FEVER_CHECK_INTERVAL);

    // お宝フィーバー発生抽選
    // 通常のお宝フィーバー発生抽選
    treasureFeverCheckInterval = setInterval(() => {
      if (!isDiving || isTreasureFever) return;

      if (Math.random() < TREASURE_FEVER_CHANCE) {
        startTreasureFever();
      }
    }, 10000);

    // 巨大生物のレア遭遇抽選
    giantCreatureCheckInterval = setInterval(() => {
      if (!isDiving || isGiantCreatureEncounter) return;

      if (Math.random() < GIANT_CREATURE_CHANCE) {
        startGiantCreatureEncounter();
      }
    }, GIANT_CREATURE_SPAWN_INTERVAL);

    // 巨大ダイオウイカのレア遭遇抽選
    giantSquidCheckInterval = setInterval(() => {
      if (
        !isDiving ||
        isGiantCreatureEncounter ||
        isGiantSquidEncounter
      ) return;

      if (Math.random() < GIANT_SQUID_CHANCE) {
        startGiantSquidEncounter();
      }
    }, GIANT_SQUID_SPAWN_INTERVAL);
    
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

  }, 4500);
}

function endDive(message) {
  if (!isDiving) return;

  isDiving = false;

  clearInterval(timerInterval);
timerInterval = null;

clearInterval(treasureSpawnInterval);
treasureSpawnInterval = null;

// 観察対象の生物
clearInterval(creatureSpawnInterval);
creatureSpawnInterval = null;
clearInterval(creatureObservationInterval);
creatureObservationInterval = null;

// 背景生物
clearInterval(ambientCreatureSpawnInterval);
ambientCreatureSpawnInterval = null;

// 背景生物フィーバー
clearInterval(creatureFeverInterval);
creatureFeverInterval = null;
clearTimeout(creatureFeverTimeout);
creatureFeverTimeout = null;
isCreatureFever = false;

// 背景生物フィーバー発生抽選
clearInterval(creatureFeverCheckInterval);
creatureFeverCheckInterval = null;

// お宝フィーバー
clearInterval(treasureFeverInterval);
treasureFeverInterval = null;

clearInterval(treasureFeverCheckInterval);
treasureFeverCheckInterval = null;

isTreasureFever = false;

// お宝フィーバー発生抽選
clearInterval(treasureFeverCheckInterval);
treasureFeverCheckInterval = null;

// 異常現象
clearInterval(anomalySpawnInterval);
anomalySpawnInterval = null;
clearInterval(anomalyObservationInterval);
anomalyObservationInterval = null;

// 巨大生物の遭遇抽選
clearInterval(giantCreatureCheckInterval);
giantCreatureCheckInterval = null;
// 巨大生物の表示を削除
ambientCreatureLayer
  ?.querySelectorAll(".giant-creature")
  .forEach(whale => whale.remove());

isGiantCreatureEncounter = false;

// 巨大ダイオウイカの遭遇抽選
clearInterval(giantSquidCheckInterval);
giantSquidCheckInterval = null;

// 巨大ダイオウイカの表示を削除
ambientCreatureLayer
  ?.querySelectorAll(".giant-squid")
  .forEach(squid => squid.remove());

isGiantSquidEncounter = false;

anomalySpawnTimeouts.forEach(timeout => clearTimeout(timeout));
anomalySpawnTimeouts = [];
  
  field.classList.remove("is-diving");
  startButton.textContent = "START DIVE";
  const stratumStatus = document.getElementById("stratumStatus");
if (stratumStatus) {
  stratumStatus.textContent = "STANDBY";
  stratumStatus.classList.remove("is-active");
}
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

// フィーバー告知を表示
function showFeverAnnouncement(message) {
  const announcement = document.getElementById("feverAnnouncement");
  const announcementText = document.getElementById("feverAnnouncementText");

  console.log("フィーバー関数呼び出し！");
  console.log("告知エリア:", announcement);
  console.log("文字エリア:", announcementText);

  if (!announcement || !announcementText) {
    console.log("フィーバー表示エリアが見つかりません！");
    return;
  }
  // 表示する文字を設定
  announcementText.textContent = message;

  // アニメーションをリセット
  announcement.classList.remove("is-hidden", "is-active");

  // アニメーションを再スタート
  void announcement.offsetWidth;

  announcement.classList.add("is-active");

  // アニメーション終了後に非表示
  announcement.onanimationend = () => {
    announcement.classList.remove("is-active");
    announcement.classList.add("is-hidden");
  };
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
  const filename = treasure.src.split("/").pop();

let treasureCollection = {};

try {
  treasureCollection = JSON.parse(
    localStorage.getItem("deepSeaTreasureCollection")
  ) || {};
} catch (error) {
  console.error("宝物コレクション読み込みエラー:", error);
}

treasureCollection[filename] = (treasureCollection[filename] || 0) + 1;

localStorage.setItem(
  "deepSeaTreasureCollection",
  JSON.stringify(treasureCollection)
);
console.log("宝物保存確認:", treasureCollection);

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
// CREATURE SPAWN
// ========================================

function spawnCreatures() {
  if (!creatureLayer) return;

  clearInterval(creatureSpawnInterval);
  clearInterval(creatureObservationInterval);

  creatureLayer.innerHTML = "";
  creatures = [];

  // 最初の生物
  createCreature();

  // 22秒ごとに新しい生物が出現
  creatureSpawnInterval = setInterval(() => {
    if (!isDiving) return;

    createCreature();
  }, CREATURE_SPAWN_INTERVAL);

  // ライトによる観察判定
  creatureObservationInterval = setInterval(() => {
    if (!isDiving) return;

    updateCreatureObservations();
  }, 100);
}


// ========================================
// CREATE CREATURE
// ========================================

function createCreature() {
  if (!creatureLayer || !isDiving) return;

  const width = field.clientWidth;
  const height = field.clientHeight;

  const filename =
    creatureFiles[
      Math.floor(Math.random() * creatureFiles.length)
    ];

  const creature = document.createElement("img");

  creature.src = ASSET_PATH + "creatures/" + filename;
  creature.alt = filename.replace(/^\d+_/, "").replace(".png", "");
  creature.className = "deep-sea-creature";

  // 右側から左側へ移動
  const startX = width + 120;
  const endX = -120;

  // 少し斜めに泳ぐように上下の位置を変える
  const startY = 60 + Math.random() * Math.max(1, height - 120);
  const endY = Math.max(
    30,
    Math.min(height - 30, startY + (Math.random() * 180 - 90))
  );

  creature.style.left = `${startX}px`;
  creature.style.top = `${startY}px`;

  creature.style.setProperty("--creature-start-x", `${startX}px`);
  creature.style.setProperty("--creature-end-x", `${endX}px`);
  creature.style.setProperty("--creature-start-y", `${startY}px`);
  creature.style.setProperty("--creature-end-y", `${endY}px`);

  creature.dataset.filename = filename;
  creature.dataset.observationStart = "";

  const duration = 16000 + Math.random() * 8000;
  creature.style.animationDuration = `${duration}ms`;

  creature.addEventListener("animationend", event => {
    if (event.animationName !== "creatureSwim") return;

    creature.remove();
    creatures = creatures.filter(item => item !== creature);
  });

  creatureLayer.appendChild(creature);
  creatures.push(creature);
}

// ========================================
// CREATURE OBSERVATION
// ========================================

function updateCreatureObservations() {
  const lightRadius = Math.max(
    100,
    Math.min(field.clientWidth, field.clientHeight) * 0.32
  );

  const now = Date.now();

  creatures.forEach(creature => {
    if (!creature.isConnected) return;
    if (creature.classList.contains("discovered")) return;

    const creatureRect = creature.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();

    const creatureX =
      creatureRect.left - fieldRect.left + creatureRect.width / 2;

    const creatureY =
      creatureRect.top - fieldRect.top + creatureRect.height / 2;

    const dx = creatureX - lightPosition.x;
    const dy = creatureY - lightPosition.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    // ライトの範囲内にいるか
    const isIlluminated = distance < lightRadius * 0.7;

    if (isIlluminated) {
      creature.classList.add("in-light");

      // 観察開始
      if (!creature.dataset.observationStart) {
        creature.dataset.observationStart = now;
      }

      const observationTime =
        now - Number(creature.dataset.observationStart);

      // 1.5秒照らし続けたら発見
      if (observationTime >= CREATURE_OBSERVE_TIME) {
        discoverCreature(creature);
      }

    } else {
      creature.classList.remove("in-light");
      creature.dataset.observationStart = "";
    }
  });
}


// ========================================
// DISCOVER CREATURE
// ========================================

function discoverCreature(creature) {
  if (!creature || creature.classList.contains("discovered")) return;

  creature.classList.add("discovered");

  const filename = creature.dataset.filename;

  // 今回のダイブで観察した生物を記録（重複なし）
  if (!diveDiscoveredCreatures.includes(filename)) {
  diveDiscoveredCreatures.push(filename);
  }

  const isFirstDiscovery =
    !discoveredCreatures.includes(filename);

  if (isFirstDiscovery) {
    discoveredCreatures.push(filename);

    localStorage.setItem(
      "deepSeaDiscoveredCreatures",
      JSON.stringify(discoveredCreatures)
    );

    setSpeech("新種の深海生物を確認！観察記録に登録しました！");
  } else {
    setSpeech("以前確認した生物です。観察を続けましょう。");
  }

}

// ========================================
// CREATURES
// ========================================

// 過去に発見した生物を読み込む
try {
  discoveredCreatures = JSON.parse(
    localStorage.getItem("deepSeaDiscoveredCreatures") || "[]"
  );
} catch (error) {
  discoveredCreatures = [];
}

// ========================================
// ANOMALY SPAWN
// ========================================


function spawnAnomalies() {
  if (!anomalyLayer) return;

  // 前回の予約をクリア
  anomalySpawnTimeouts.forEach(timeout => clearTimeout(timeout));
  anomalySpawnTimeouts = [];

  clearInterval(anomalyObservationInterval);
  anomalyLayer.innerHTML = "";
  anomalies = [];
  diveInvestigatedAnomalies = [];

  // 1プレイにつき2〜3個
  const spawnCount = 2 + Math.floor(Math.random() * 2);

  // 出現時刻をランダムに決める
  const spawnTimes = [];

  for (let i = 0; i < spawnCount; i++) {
    spawnTimes.push(
      12000 + Math.random() * (DIVE_TIME * 1000 - 30000)
    );
  }

  spawnTimes.sort((a, b) => a - b);

  spawnTimes.forEach(time => {
    const timeout = setTimeout(() => {
      if (!isDiving) return;
      createAnomaly();
    }, time);

    anomalySpawnTimeouts.push(timeout);
  });

  // 調査判定
  anomalyObservationInterval = setInterval(() => {
    if (!isDiving) return;
    updateAnomalyObservations();
  }, 100);
}

// ========================================
// CREATE ANOMALY
// ========================================

function createAnomaly() {
  if (!anomalyLayer || !isDiving) return;

  const width = field.clientWidth;
  const height = field.clientHeight;

  const filename =
    anomalyFiles[Math.floor(Math.random() * anomalyFiles.length)];

  const anomaly = document.createElement("img");

  anomaly.src = ASSET_PATH + "anomaly/" + filename;
  anomaly.alt = filename.replace(/^\d+_/, "").replace(".png", "");
  anomaly.className = "deep-sea-anomaly";

  const x = 50 + Math.random() * Math.max(1, width - 100);
  const y = 50 + Math.random() * Math.max(1, height - 100);

  anomaly.style.left = `${x}px`;
  anomaly.style.top = `${y}px`;

  anomaly.dataset.filename = filename;
  anomaly.dataset.observationStart = "";

  anomaly.addEventListener("animationend", event => {
    if (event.animationName !== "anomalyGlitchOut") return;

    anomaly.remove();
    anomalies = anomalies.filter(item => item !== anomaly);
  });

  anomalyLayer.appendChild(anomaly);
  anomalies.push(anomaly);
}


// ========================================
// ANOMALY OBSERVATION
// ========================================

function updateAnomalyObservations() {
  const lightRadius = Math.max(
    100,
    Math.min(field.clientWidth, field.clientHeight) * 0.32
  );

  const now = Date.now();

  anomalies.forEach(anomaly => {
    if (!anomaly.isConnected) return;
    if (anomaly.classList.contains("investigated")) return;

    const rect = anomaly.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();

    const x = rect.left - fieldRect.left + rect.width / 2;
    const y = rect.top - fieldRect.top + rect.height / 2;

    const dx = x - lightPosition.x;
    const dy = y - lightPosition.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const isIlluminated = distance < lightRadius * 0.7;

    if (isIlluminated) {
      anomaly.classList.add("in-light");

      if (!anomaly.dataset.observationStart) {
        anomaly.dataset.observationStart = now;
      }

      const observationTime =
        now - Number(anomaly.dataset.observationStart);

      if (observationTime >= ANOMALY_OBSERVE_TIME) {
        investigateAnomaly(anomaly);
      }

    } else {
      anomaly.classList.remove("in-light");
      anomaly.dataset.observationStart = "";
    }
  });
}


// ========================================
// INVESTIGATE ANOMALY
// ========================================
// 異常物ごとの観測回数別コメント
const anomalyObservationComments = {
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

// 観測回数に応じたコメントを取得
function getAnomalyObservationComment(filename) {
  const count = anomalyCollection[filename] || 1;
  const comments = anomalyObservationComments[filename];

  if (!comments) {
    return "……異常な反応を検出。調査データに記録しました。";
  }

  const thresholds = Object.keys(comments)
    .map(Number)
    .sort((a, b) => a - b);

  const threshold = thresholds
    .filter(value => value <= count)
    .pop();

  return comments[threshold] || "……異常な反応を検出。調査データに記録しました。";
}

function investigateAnomaly(anomaly) {
  if (!anomaly || anomaly.classList.contains("investigated")) return;

  anomaly.classList.add("investigated");

  const filename = anomaly.dataset.filename;

  // 同じダイブ中に同じ異常物を複数回カウントしない
  const alreadyInvestigated =
    diveInvestigatedAnomalies.includes(filename);

  if (!alreadyInvestigated) {
    diveInvestigatedAnomalies.push(filename);

    // 累計観測回数を加算
    anomalyCollection[filename] =
      (anomalyCollection[filename] || 0) + 1;

    saveAnomalyCollection();

    console.log(
      "異常物の累計観測:",
      filename,
      anomalyCollection[filename]
    );
  }

  // 観測回数に応じたコメント
  setSpeech(getAnomalyObservationComment(filename));

  // ノイズとともに消失
  anomaly.classList.add("glitch-out");

  setTimeout(() => {
    anomaly.remove();
    anomalies = anomalies.filter(item => item !== anomaly);
  }, 700);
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

  const creatureNames = {
    "01_glowfish_school.png": "GLOWFISH SCHOOL",
    "02_abyssal_eel.png": "ABYSSAL EEL",
    "03_giant_glow_whale.png": "GIANT GLOW WHALE",
    "04_lantern_anglerfish.png": "LANTERN ANGLERFISH",
    "05_veil_jellyfish.png": "VEIL JELLYFISH",
    "06_armored_crab.png": "ARMORED CRAB",
    "07_twilight_squid.png": "TWILIGHT SQUID",
    "08_spined_angler.png": "SPINED ANGLER"
  };

const creatureHTML = diveDiscoveredCreatures.length
  ? diveDiscoveredCreatures.map(filename => `
      <div class="report-item">
        <img
          src="${ASSET_PATH}creatures/${filename}"
          alt="${creatureNames[filename] || filename}"
        >
        <span>${creatureNames[filename] || filename}</span>
      </div>
    `).join("")
  : `<p class="report-empty">NO SPECIMENS RECORDED</p>`;

  
const anomalyComments = {
  "00_abandoned_explorer_suit.png":
    "誰かの探査服がありました。……持ち主はどこへ行ったのでしょう？",

  "01_mysterious_relic.png":
    "不思議な遺物ですね。何に使われていたのでしょうか？",

  "02_ancient_device.png":
    "古い装置のようです。……待ってください、まだ反応があります。",

  "03_anomaly_capsule.png":
    "カプセルのようなものを確認しました。内部に何か入っているようですが……。",

  "04_unknown_bones.png":
    "骨のようなものが見つかりました。生物の種類は特定できません。",

  "05_shipwreck.png":
    "船の残骸を確認しました。かなり古いもののようですね。",

  "06_broken_drone.png":
    "破損した無人探査機です。……こちらの機体と似ていますね。",

  "07_unknown_structure.png":
    "遺跡のようです。ワクワクしますね。……こんな場所に建造物があるなんて。",

  "08_old_warning_sign.png":
    "古い警告標識を発見しました。文字が読み取れません。",

  "09_giant_shadow.png":
    "今、何かが通り過ぎませんでしたか？ ……ソナーには何も映っていませんね。",

  "10_anomaly_glow.png":
    "海底に奇妙な発光現象を確認しました。自然現象でしょうか？",

  "11_spiral_phenomenon.png":
    "渦状の現象を確認しました。……海流の動きとは少し違うようです。"
};

const anomalyCommentHTML = diveInvestigatedAnomalies.length
  ? diveInvestigatedAnomalies.map(filename => `
      <div class="anomaly-log-entry">
        <span class="anomaly-log-marker">▶</span>
        <p>${anomalyComments[filename] || "記録の解読ができませんでした。引き続き調査しましょう。"}</p>
      </div>
    `).join("")
  : `<p class="report-empty">NO ANOMALIES DETECTED</p>`;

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
       <div class="report-items">
         ${creatureHTML}
        </div>
        <p class="report-empty">
         THIS DIVE: ${diveDiscoveredCreatures.length} SPECIES
        </p>
      </section>

      <section class="report-section anomaly-report">
  <h3>ANOMALY LOG / TRIESTE'S FIELD NOTES</h3>

  <div class="anomaly-log">
    ${anomalyCommentHTML}
  </div>

  <p class="report-empty">
    INVESTIGATED: ${diveInvestigatedAnomalies.length}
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
    window.location.href = "../../";
  });
}

// ========================================
// AMBIENT CREATURES
// 背景を泳ぐ海洋生物
// ========================================

function spawnAmbientCreatures() {
  if (!ambientCreatureLayer) return;

  clearInterval(ambientCreatureSpawnInterval);

  ambientCreatureLayer.innerHTML = "";
  ambientCreatures = [];

  // 最初の1匹
  createAmbientCreature();

  // 9秒ごとに新しい生物を追加
  ambientCreatureSpawnInterval = setInterval(() => {
    if (!isDiving) return;

    createAmbientCreature();
  }, AMBIENT_CREATURE_SPAWN_INTERVAL);
}

function createAmbientCreature() {
  if (!ambientCreatureLayer || !isDiving) return;

  const width = field.clientWidth;
  const height = field.clientHeight;

  const filename =
    ambientCreatureFiles[
      Math.floor(Math.random() * ambientCreatureFiles.length)
    ];

  const creature = document.createElement("img");

  creature.src = ASSET_PATH + "creatures/" + filename;
  creature.alt = "";
  creature.className = "ambient-creature";

  // 右端から左端へ移動
  const startX = width + 100;
  const endX = -100;

  // 泳ぐ高さをランダムに設定
  const startY = 50 + Math.random() * Math.max(1, height - 100);

  // 少し斜めに泳ぐ
  const endY = Math.max(
    30,
    Math.min(height - 30, startY + (Math.random() * 120 - 60))
  );

  creature.style.left = `${startX}px`;
  creature.style.top = `${startY}px`;

  creature.style.setProperty("--ambient-start-x", `${startX}px`);
  creature.style.setProperty("--ambient-end-x", `${endX}px`);
  creature.style.setProperty("--ambient-start-y", `${startY}px`);
  creature.style.setProperty("--ambient-end-y", `${endY}px`);

  // サイズと速度をランダムにする
  const size = 30 + Math.random() * 40;
  const duration = 18000 + Math.random() * 12000;

  creature.style.width = `${size}px`;
  creature.style.animationDuration = `${duration}ms`;

  // 画面外へ出たら削除
  creature.addEventListener("animationend", event => {
    if (event.animationName !== "ambientCreatureSwim") return;

    creature.remove();
    ambientCreatures = ambientCreatures.filter(
      item => item !== creature
    );
  });

  ambientCreatureLayer.appendChild(creature);
  ambientCreatures.push(creature);
}

// ========================================
// 大型生物出現イベント
// ========================================
// 巨大クジラのレア遭遇
function startGiantCreatureEncounter() {
  if (
  !isDiving ||
  isGiantCreatureEncounter ||
  isGiantSquidEncounter
  ) return;

  isGiantCreatureEncounter = true;
  // クジラが少し画面に入ってからトリエステが反応
  setTimeout(() => {
  if (!isDiving || !isGiantCreatureEncounter) return;

  const comment =
    giantCreatureComments[
      Math.floor(Math.random() * giantCreatureComments.length)
    ];

  setSpeech(comment);
  }, 14000);

  const whale = document.createElement("img");

  whale.src = ASSET_PATH + "creatures/200_whale.png";
  whale.alt = "";
  whale.className = "giant-creature";

  // 画面右側から登場
  whale.style.left = "100%";
  whale.style.top = "50%";

  ambientCreatureLayer.appendChild(whale);

  // アニメーション終了後に削除
  whale.addEventListener("animationend", event => {
    if (event.animationName !== "giantCreatureSwim") return;

    whale.remove();
    isGiantCreatureEncounter = false;
  });
}

  // 巨大ダイオウイカのレア遭遇
function startGiantSquidEncounter() {
  if (
    !isDiving ||
    isGiantCreatureEncounter ||
    isGiantSquidEncounter
  ) return;

  if (!ambientCreatureLayer) return;

  isGiantSquidEncounter = true;
  // ダイオウイカが中央付近で停止してからトリエステが反応
  setTimeout(() => {
  if (!isDiving || !isGiantSquidEncounter) return;

  const comment =
    giantSquidComments[
      Math.floor(Math.random() * giantSquidComments.length)
    ];

  setSpeech(comment);
}, 25000);

  const squid = document.createElement("img");

  squid.src = ASSET_PATH + "creatures/201_giant_squid.png";
  squid.alt = "";
  squid.className = "giant-squid";

  // 画面下から登場
  squid.style.left = "50%";
  squid.style.top = "100%";

  ambientCreatureLayer.appendChild(squid);

  // アニメーション終了後に削除
  squid.addEventListener("animationend", event => {
    if (event.animationName !== "giantSquidRise") return;

    squid.remove();
    isGiantSquidEncounter = false;
  });
}

// ========================================
// CREATURE FEVER
// 生物大量出現イベント
// ========================================

function startCreatureFever() {
  if (!isDiving || isCreatureFever) return;

  isCreatureFever = true;

  // フィーバー演出
showFeverAnnouncement("🐟 FISH FEVER!!");

  // トリエステのフィーバー専用コメント
  // 3秒後にトリエステが反応
  setTimeout(() => {
    if (!isDiving || !isCreatureFever) return;

    const comment =
    creatureFeverComments[
      Math.floor(Math.random() * creatureFeverComments.length)
    ];

    setSpeech(comment);
  }, 10000);

  // 通常の背景生物出現を一時停止
  clearInterval(ambientCreatureSpawnInterval);

  // 背景生物を大量出現
  creatureFeverInterval = setInterval(() => {
    if (!isDiving) return;

    if (ambientCreatures.length < CREATURE_FEVER_MAX_COUNT) {
      createAmbientCreature();
    }
  }, CREATURE_FEVER_SPAWN_INTERVAL);

  // 25秒後に終了
  creatureFeverTimeout = setTimeout(() => {
    endCreatureFever();
  }, CREATURE_FEVER_DURATION);
}

function endCreatureFever() {
  clearInterval(creatureFeverInterval);
  clearTimeout(creatureFeverTimeout);

  creatureFeverInterval = null;
  creatureFeverTimeout = null;
  isCreatureFever = false;

  // 通常の背景生物出現に戻す
  if (isDiving) {
    ambientCreatureSpawnInterval = setInterval(() => {
      if (!isDiving) return;

      createAmbientCreature();
    }, AMBIENT_CREATURE_SPAWN_INTERVAL);
  }
}

// ========================================
// TREASURE FEVER
// お宝大量出現イベント
// ========================================

function startTreasureFever() {
  if (!isDiving || isTreasureFever) return;

  isTreasureFever = true;

  // フィーバー演出
  showFeverAnnouncement("💎 TREASURE FEVER!!");

  // 通常のお宝出現を一時停止
  clearInterval(treasureSpawnInterval);

  // お宝を大量出現
  treasureFeverInterval = setInterval(() => {
    if (!isDiving) return;

    if (treasures.length < TREASURE_FEVER_MAX_COUNT) {
      createTreasure();
    }
  }, TREASURE_FEVER_SPAWN_INTERVAL);

  // 25秒後に終了
  treasureFeverTimeout = setTimeout(() => {
    endTreasureFever();
  }, TREASURE_FEVER_DURATION);

  // フィーバー開始から6秒後にトリエステがコメント
  setTimeout(() => {
    if (!isDiving || !isTreasureFever) return;

    const comment =
      treasureFeverComments[
        Math.floor(Math.random() * treasureFeverComments.length)
      ];

    setSpeech(comment);
  }, 6000);
}

function endTreasureFever() {
  clearInterval(treasureFeverInterval);
  clearTimeout(treasureFeverTimeout);

  treasureFeverInterval = null;
  treasureFeverTimeout = null;
  isTreasureFever = false;

  // 通常のお宝出現に戻す
  if (isDiving) {
    treasureSpawnInterval = setInterval(() => {
      if (!isDiving) return;

      createTreasure();
    }, TREASURE_SPAWN_INTERVAL);
  }
}