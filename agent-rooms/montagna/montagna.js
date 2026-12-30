// 関数宣言
let selectedDecorateItem = null;

document.addEventListener("DOMContentLoaded", () => {
  console.log("montagna's Room loaded!");
});

// ROOM MENU TABS

const roomTabs = document.querySelectorAll(".room-tab");
const tabPanels = document.querySelectorAll(".tab-panel");

roomTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tab;

    roomTabs.forEach((item) => {
      item.classList.remove("active");
    });

    tabPanels.forEach((panel) => {
      panel.classList.remove("active");
    });

    tab.classList.add("active");

    const targetPanel = document.getElementById(target);

    if (targetPanel) {
      targetPanel.classList.add("active");
    }
  });
});

// STRATUM PLUSH CUSTOMIZE

const stratum = document.getElementById("stratum-plush");
const storageItems = document.querySelectorAll(".storage-item");

const itemPopup = document.getElementById("item-popup");
const popupClose = document.getElementById("popup-close");
const itemStore = document.getElementById("item-store");
const placementOptions = document.querySelectorAll(".placement-option");

// 配置場所の保存・読み込み
let stratumLocation = localStorage.getItem("stratumLocation");

// 以前の保存データを引き継ぐ
if (stratumLocation === null) {
  const oldPlaced = localStorage.getItem("stratumPlaced");

  if (oldPlaced === "false") {
    stratumLocation = "stored";
  } else {
    stratumLocation = "sofa-right";
  }
}

// 配置場所の座標
const placementPositions = {
  "sofa-right": {
    right: "13%",
    bottom: "29%"
  },

  "sofa-left": {
    right: "25%",
    bottom: "29%"
  },

  "floor": {
    right: "20%",
    bottom: "7%"
  }
};

// 部屋への配置を更新
function updateStratum() {
  if (!stratum) return;

  if (stratumLocation === "stored") {
    stratum.style.display = "none";
  } else {
    const position = placementPositions[stratumLocation];

    if (position) {
      stratum.style.display = "block";
      stratum.style.right = position.right;
      stratum.style.bottom = position.bottom;
      stratum.style.left = "auto";
    }
  }

  localStorage.setItem("stratumLocation", stratumLocation);
}

// ポップアップの表示
function openItemPopup() {
  if (!itemPopup || !selectedDecorateItem) return;

  itemPopup.classList.remove("hidden");

  const popupWindow =
    itemPopup.querySelector(".item-popup-window");

  const itemRect = selectedDecorateItem.getBoundingClientRect();

  // サムネイルの中央を基準にする
  const centerX = itemRect.left + itemRect.width / 2;
  const topY = itemRect.top - 105;

  // 画面からはみ出さないように調整
  const popupWidth = 300;
  const safeX = Math.max(
    popupWidth / 2 + 8,
    Math.min(centerX, window.innerWidth - popupWidth / 2 - 8)
  );

  popupWindow.style.left = `${safeX}px`;
  popupWindow.style.top = `${Math.max(8, topY)}px`;
  popupWindow.style.transform = "translateX(-50%)";

  if (itemStore) {
    itemStore.style.display =
      stratumLocation === "stored" ? "none" : "block";
  }

  // 配置場所を選択
  placementOptions.forEach((option) => {
  option.addEventListener("click", () => {
    const place = option.dataset.place;

    if (!placementPositions[place]) return;

    stratumLocation = place;

    // しまう
    if (itemStore) {
    itemStore.addEventListener("click", () => {
    stratumLocation = "stored";

    // 部屋から非表示にする
    updateStratum();

    // 配置メニューを閉じる
    closeItemPopup();

    // 模様替え側の選択状態を解除
    decorateItems.forEach((item) => {
      item.classList.remove("selected");
    });

    selectedDecorateItem = null;
  });
}

    // 部屋のぬいぐるみを移動
    updateStratum();

    // 吹き出しのチェック表示を更新
    openItemPopup();
    });
  });
}

// ポップアップを閉じる
function closeItemPopup() {
  if (itemPopup) {
    itemPopup.classList.add("hidden");
  }
}

// 倉庫：アイテムの説明だけ表示
const inventoryDescription =
  document.getElementById("inventory-description");

storageItems.forEach((item) => {
  item.addEventListener("click", () => {
    storageItems.forEach((other) => {
      other.classList.remove("selected");
    });

    item.classList.add("selected");

    if (item.dataset.item === "stratum" && inventoryDescription) {
      inventoryDescription.innerHTML =
        "<strong>ストラタムのぬいぐるみ</strong><br>" +
        "トリエステ「深海の仲間……というより、相棒ですね。ストラタムはいつも一緒です。」";
    }
  });
});

// 模様替え：アイテム選択で配置メニューを開く
const decorateItems = document.querySelectorAll(".decorate-item");

// 模様替え：アイテム選択で配置メニューを開閉
decorateItems.forEach((item) => {
  item.addEventListener("click", () => {

    // すでに選択中のアイテムを再クリックした場合
    if (
      selectedDecorateItem === item &&
      !itemPopup.classList.contains("hidden")
    ) {
      closeItemPopup();

      item.classList.remove("selected");
      selectedDecorateItem = null;

      return;
    }

    // ほかのアイテムを選択した場合
    decorateItems.forEach((other) => {
      other.classList.remove("selected");
    });

    item.classList.add("selected");
    selectedDecorateItem = item;

    if (item.dataset.item === "stratum") {
      openItemPopup();
    }
  });
});

// montagna SKIN SELECT

const skinOptions = document.querySelectorAll(".skin-option");

const montagnaSkins = {
  normal: "../../images/agents/montagna.png",
  swim: "../../images/agents/montagna_swim.png",
  china: "../../images/agents/montagna_china.png"
};

const montagnaCharacter =
  document.querySelector(".montagna-character");

function applymontagnaSkin(skin) {
  if (!montagnaSkins[skin]) {
    skin = "normal";
  }

  if (montagnaCharacter) {
    montagnaCharacter.src = montagnaSkins[skin];
  }

  skinOptions.forEach((option) => {
    option.classList.toggle(
      "selected",
      option.dataset.skin === skin
    );
  });

  localStorage.setItem("montagnaSkin", skin);
}

skinOptions.forEach((option) => {
  option.addEventListener("click", () => {
    applymontagnaSkin(option.dataset.skin);
  });
});

// 保存済みスキンを読み込む
const savedSkin =
  localStorage.getItem("montagnaSkin") || "normal";

applymontagnaSkin(savedSkin);

// MONTAGNA TALK BUBBLE

const montagnaTalkBubble =
  document.getElementById("montagna-talk-bubble");

const montagnaTalkMessage =
  document.getElementById("montagna-talk-message");

const montagnaTalkLines = [
  "ダーリン、ごきげんよう♡",
  "植物には不思議な力がありますわね～",
  "ダーリンが取ってきてくれた宝物で研究が捗りますわ～♡",
  "今日は何をしましょうか？",
  "モンターニャは猫派ですの♡ダーリンはいかが？",
  "ん～～～～まっ♡ダーリン、いつでもいらしてくださいね♡"
];

let montagnaTalkIndex = 0;
let talkTimer = null;

const TALK_DISPLAY_TIME = 3600;

if (montagnaCharacter && montagnaTalkBubble) {

  montagnaCharacter.addEventListener("click", () => {

    // 以前の自動消去タイマーを解除
    clearTimeout(talkTimer);

    // 吹き出しが閉じていたら表示
    if (montagnaTalkBubble.classList.contains("hidden")) {

      montagnaTalkBubble.classList.remove("hidden");

    } else {

      // すでに表示中なら次のセリフへ
      let nextIndex;

        do {
        nextIndex = Math.floor(
            Math.random() * montagnaTalkLines.length
        );
        } while (
        montagnaTalkLines.length > 1 &&
        nextIndex === montagnaTalkIndex
        );

        montagnaTalkIndex = nextIndex;
    }

    // セリフを表示
    montagnaTalkMessage.textContent =
      montagnaTalkLines[montagnaTalkIndex];

    // 5秒後に自動で閉じる
    talkTimer = setTimeout(() => {
      montagnaTalkBubble.classList.add("hidden");
    }, TALK_DISPLAY_TIME);

  });
}
