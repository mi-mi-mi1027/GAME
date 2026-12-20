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
        <div
        class="collection-item ${isDiscovered ? "collected" : "locked"} creature-card"
        data-filename="${item.filename}"
        ${isDiscovered ? 'tabindex="0"' : ""}
        >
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

// トリエステのコメント吹き出し
let activeCommentCard = null;

function closeTriesteComment() {
  document.querySelector(".trieste-comment-bubble")?.remove();
  activeCommentCard = null;
}

function showTriesteComment(card, comments) {
  // 同じカードをもう一度押したら閉じる
  if (activeCommentCard === card) {
    closeTriesteComment();
    return;
  }

  closeTriesteComment();

  if (!comments || comments.length === 0) return;

  // コメントをランダムに選ぶ
  const comment = comments[
    Math.floor(Math.random() * comments.length)
  ];

  const bubble = document.createElement("div");
  bubble.className = "trieste-comment-bubble";
  bubble.textContent = comment;

  document.body.appendChild(bubble);

  // カードの近くに吹き出しを配置
  const rect = card.getBoundingClientRect();

  const bubbleWidth = bubble.offsetWidth;
  const bubbleHeight = bubble.offsetHeight;

  let left = rect.left + rect.width / 2 - bubbleWidth / 2;
  let top = rect.bottom + 8;

  // 画面の外にはみ出さないように調整
  left = Math.max(
    8,
    Math.min(left, window.innerWidth - bubbleWidth - 8)
  );

  if (top + bubbleHeight > window.innerHeight - 8) {
    top = rect.top - bubbleHeight - 8;
  }

  bubble.style.left = `${left}px`;
  bubble.style.top = `${Math.max(8, top)}px`;

  activeCommentCard = card;
}

// 生物・異常現象の両方で共通のクリック処理
document.addEventListener("click", event => {
    console.log("図鑑クリック検出:", event.target);
  const card = event.target.closest(
    "#creatureArchive .creature-card, #anomalyArchive .anomaly-card"
  );

  if (!card) {
    closeTriesteComment();
    return;
  }

  console.log("カード取得:", card);
  console.log("カードのクラス:", card.className);
  console.log("ファイル名:", card.dataset.filename);

  // 未発見のカードには反応しない
  if (!card.classList.contains("collected")) {
  console.log("未発見カードと判定されました");
  return;
}

  console.log("発見済みカードと判定されました");

  const filename = card.dataset.filename;

  let comments = [];

if (card.classList.contains("creature-card")) {
  comments = creatureComments[filename] || [];
} else {
  const collection = JSON.parse(
    localStorage.getItem("deepSeaAnomalyCollection")
  ) || {};

  const count = collection[filename] || 0;
  const commentData = anomalyArchiveComments[filename];

  if (commentData) {
    // 調査回数以下で、最も大きい数字のコメントを選ぶ
    const availableCounts = Object.keys(commentData)
      .map(Number)
      .filter(number => number <= count)
      .sort((a, b) => b - a);

    if (availableCounts.length > 0) {
      comments = [commentData[availableCounts[0]]];
    }
  }
}

showTriesteComment(card, comments);
 
});