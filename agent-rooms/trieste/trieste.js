document.addEventListener("DOMContentLoaded", () => {
  console.log("Trieste's Room loaded!");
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

// ROOM ITEM SYSTEM

const roomStage = document.querySelector(".room-stage");
const storageItems = document.querySelectorAll(".storage-item");
const decorateItems = document.querySelectorAll(".decorate-item");

let selectedDecorateItem = null;
const roomItemElements = {};

// アイテム設定
const roomItemSettings = {
  stratum: {
    src: "../assets/trieste/stratum_plush.png",
    width: 14,
    zIndex: 6,
    defaultX: 64,
    defaultY: 57
  },
  chair: {
    src: "../assets/trieste/chair.png",
    width: 16,
    zIndex: 5,
    defaultX: 12,
    defaultY: 65
  },
  minitable: {
    src: "../assets/trieste/minitable.png",
    width: 16,
    zIndex: 5,
    defaultX: 72,
    defaultY: 65
  },
  hyohon_sango: {
    src: "../assets/trieste/hyohon_sango.png",
    width: 10,
    zIndex: 7,
    defaultX: 72,
    defaultY: 55
  },
  flower: {
    src: "../assets/trieste/flower.png",
    width: 10,
    zIndex: 7,
    defaultX: 78,
    defaultY: 55
  },
  book_tatekake: {
    src: "../assets/trieste/book_tatekake.png",
    width: 10,
    zIndex: 7,
    defaultX: 68,
    defaultY: 55
  },
  hyohon_jellyfish: {
    src: "../assets/trieste/hyohon_jellyfish.png",
    width: 10,
    zIndex: 7,
    defaultX: 75,
    defaultY: 55
  },
  watch: {
    src: "../assets/trieste/watch.png",
    width: 12,
    zIndex: 4,
    defaultX: 35,
    defaultY: 20
  },
  tapestry: {
    src: "../assets/trieste/tapestry.png",
    width: 20,
    zIndex: 1,
    defaultX: 45,
    defaultY: 15
  },
  lamp: {
    src: "../assets/trieste/lamp.png",
    width: 12,
    zIndex: 7,
    defaultX: 80,
    defaultY: 55
  },
  goldcircle: {
    src: "../assets/trieste/goldcircle.png",
    width: 20,
    zIndex: 4,
    defaultX: 20,
    defaultY: 20
  },
  plant: {
    src: "../assets/trieste/plant.png",
    width: 14,
    zIndex: 5,
    defaultX: 8,
    defaultY: 58
  },
  long_table: {
    src: "../assets/trieste/long_table.png",
    width: 43,
    zIndex: 6,
    defaultX: 55,
    defaultY: 65
  }
};

// 保存データ
let savedRoomItems = {};

try {
  savedRoomItems = JSON.parse(
    localStorage.getItem("triesteRoomItems") || "{}"
  );
} catch (error) {
  savedRoomItems = {};
}

// 以前のストラタム配置データを引き継ぐ
if (!savedRoomItems.stratum) {
  const oldLocation = localStorage.getItem("stratumLocation");
  const oldPlaced = localStorage.getItem("stratumPlaced");

  savedRoomItems.stratum = {
    stored: oldLocation === "stored" || oldPlaced === "false",
    x: 64,
    y: 57
  };
}


// 家具タップ時の収納パネル

const furniturePanel = document.createElement("div");

furniturePanel.style.position = "fixed";
furniturePanel.style.left = "50%";
furniturePanel.style.bottom = "20px";
furniturePanel.style.transform = "translateX(-50%)";
furniturePanel.style.zIndex = "1000";
furniturePanel.style.display = "none";
furniturePanel.style.padding = "12px 20px";
furniturePanel.style.background = "#182b50";
furniturePanel.style.border = "2px solid #8bbcff";
furniturePanel.style.borderRadius = "14px";
furniturePanel.style.boxShadow = "0 4px 15px #0008";

const storeButton = document.createElement("button");
storeButton.textContent = "📦 収納する";

storeButton.style.padding = "10px 22px";
storeButton.style.border = "none";
storeButton.style.borderRadius = "10px";
storeButton.style.background = "#8bbcff";
storeButton.style.color = "#182b50";
storeButton.style.fontWeight = "bold";
storeButton.style.fontSize = "15px";

furniturePanel.appendChild(storeButton);
document.body.appendChild(furniturePanel);

let selectedRoomItemId = null;

// 家具をタップしたらパネルを表示
roomStage.addEventListener("click", (event) => {
  const target = event.target.closest("[data-room-item]");

  if (target && roomStage.contains(target)) {
    selectedRoomItemId = target.dataset.roomItem;
    furniturePanel.style.display = "block";
  } else {
    selectedRoomItemId = null;
    furniturePanel.style.display = "none";
  }
});

// 収納ボタン
storeButton.addEventListener("click", (event) => {
  event.stopPropagation();

  if (!selectedRoomItemId) return;

  storeRoomItem(selectedRoomItemId);

  selectedRoomItemId = null;
  furniturePanel.style.display = "none";
});

// 配置データ保存
function saveRoomItems() {
  localStorage.setItem(
    "triesteRoomItems",
    JSON.stringify(savedRoomItems)
  );
}

// アイテムの画像を用意
Object.entries(roomItemSettings).forEach(([id, settings]) => {
  let element = document.querySelector(
    `.room-stage [data-room-item="${id}"]`
  );

  // 既存のストラタム・テーブル画像も再利用
  if (!element && id === "stratum") {
    element = document.getElementById("stratum-plush");
  }

  if (!element && id === "long_table") {
    element = document.querySelector(".long-table");
  }

  // まだ画像がなければ生成
  if (!element) {
    element = document.createElement("img");
    element.src = settings.src;
    element.alt = id;
    element.classList.add("room-item");
    roomStage.appendChild(element);
  }

  element.dataset.roomItem = id;

  element.style.width = settings.width + "%";
  element.style.zIndex = settings.zIndex;
  element.style.left = "0";
  element.style.top = "0";
  element.style.right = "auto";
  element.style.bottom = "auto";
  element.style.cursor = "grab";
  element.style.touchAction = "none";

  roomItemElements[id] = element;

  const saved = savedRoomItems[id];

  if (!saved) {
    savedRoomItems[id] = {
      stored: true,
      x: settings.defaultX,
      y: settings.defaultY
    };
  }

  updateRoomItem(id);
});

// 部屋への配置・収納
function updateRoomItem(id) {
  const element = roomItemElements[id];
  const saved = savedRoomItems[id];

  if (!element || !saved) return;

  element.style.display = saved.stored ? "none" : "block";
  element.style.left = saved.x + "%";
  element.style.top = saved.y + "%";
}

// 配置する
function placeRoomItem(id) {
  const saved = savedRoomItems[id];

  if (!saved) return;

  saved.stored = false;
  updateRoomItem(id);
  saveRoomItems();
}

// 収納する
function storeRoomItem(id) {
  const saved = savedRoomItems[id];

  if (!saved) return;

  saved.stored = true;
  updateRoomItem(id);
  saveRoomItems();
}

// ドラッグ操作
Object.entries(roomItemElements).forEach(([id, element]) => {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let initialX = 0;
  let initialY = 0;

  element.addEventListener("pointerdown", (event) => {
  // 左クリック以外ではドラッグを開始しない
  if (event.button !== 0) return;

  const saved = savedRoomItems[id];

  if (!saved || saved.stored) return;

    dragging = true;
    element.setPointerCapture(event.pointerId);

    startX = event.clientX;
    startY = event.clientY;
    initialX = saved.x;
    initialY = saved.y;

    element.style.cursor = "grabbing";
    element.style.zIndex = 20;

    event.preventDefault();
  });

  element.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    const rect = roomStage.getBoundingClientRect();

    const moveX =
      ((event.clientX - startX) / rect.width) * 100;

    const moveY =
      ((event.clientY - startY) / rect.height) * 100;

    const maxX =
      100 - (element.offsetWidth / rect.width) * 100;

    const maxY =
    100 - (element.getBoundingClientRect().height / rect.height) * 100;

    savedRoomItems[id].x = Math.max(
      0,
      Math.min(maxX, initialX + moveX)
    );

    savedRoomItems[id].y = Math.max(
      0,
      Math.min(maxY, initialY + moveY)
    );

    element.style.left = savedRoomItems[id].x + "%";
    element.style.top = savedRoomItems[id].y + "%";
  });

  function finishDrag() {
    if (!dragging) return;

    dragging = false;
    element.style.cursor = "grab";
    element.style.zIndex = roomItemSettings[id].zIndex;

    saveRoomItems();
  }

  element.addEventListener("pointerup", finishDrag);
  element.addEventListener("pointercancel", finishDrag);
});

// 倉庫：アイテムの選択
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



// 模様替え：メニューから部屋へドラッグ＆ドロップ

decorateItems.forEach((item) => {
  const id = item.dataset.item;

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let dragImage = null;
  let suppressClick = false;

  item.style.touchAction = "none";

  // 通常クリック：部屋に配置
  item.addEventListener("click", () => {
    if (suppressClick) return;
    if (!roomItemSettings[id]) return;

    decorateItems.forEach((other) => {
      other.classList.remove("selected");
    });

    item.classList.add("selected");
    selectedDecorateItem = item;

    placeRoomItem(id);
  });

  // ドラッグ開始
  item.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (!roomItemSettings[id]) return;

    startX = event.clientX;
    startY = event.clientY;
    dragging = false;

    item.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  // ドラッグ中
  item.addEventListener("pointermove", (event) => {
    if (!item.hasPointerCapture(event.pointerId)) return;

    const distance = Math.hypot(
      event.clientX - startX,
      event.clientY - startY
    );

    // 少し動いただけではドラッグ開始しない
    if (!dragging && distance < 8) return;

    if (!dragging) {
      dragging = true;
      suppressClick = true;

      // メニュー画像のコピーを作成
      dragImage = item.cloneNode(true);

      const rect = item.getBoundingClientRect();

      dragImage.style.position = "fixed";
      dragImage.style.left = "0";
      dragImage.style.top = "0";
      dragImage.style.width = rect.width + "px";
      dragImage.style.height = rect.height + "px";
      dragImage.style.zIndex = "9999";
      dragImage.style.pointerEvents = "none";
      dragImage.style.margin = "0";
      dragImage.style.transform = "translate(-50%, -50%)";

      document.body.appendChild(dragImage);
    }

    // コピー画像をカーソルに追従させる
    dragImage.style.left = event.clientX + "px";
    dragImage.style.top = event.clientY + "px";
  });

  // ドロップ
  item.addEventListener("pointerup", (event) => {
    if (dragging) {
      const rect = roomStage.getBoundingClientRect();

      const insideRoom =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (insideRoom) {
        const element = roomItemElements[id];
        const saved = savedRoomItems[id];

        saved.stored = false;
        element.style.display = "block";

        const widthRatio =
          (element.getBoundingClientRect().width / rect.width) * 100;

        const heightRatio =
          (element.getBoundingClientRect().height / rect.height) * 100;

        saved.x = Math.max(
          0,
          Math.min(
            100 - widthRatio,
            ((event.clientX - rect.left) / rect.width) * 100 -
              widthRatio / 2
          )
        );

        saved.y = Math.max(
          0,
          Math.min(
            100 - heightRatio,
            ((event.clientY - rect.top) / rect.height) * 100 -
              heightRatio / 2
          )
        );

        updateRoomItem(id);
        saveRoomItems();

        decorateItems.forEach((other) => {
          other.classList.remove("selected");
        });

        item.classList.add("selected");
        selectedDecorateItem = item;
      }

      // コピー画像を削除
      if (dragImage) {
        dragImage.remove();
        dragImage = null;
      }

      dragging = false;

      // ドラッグ後のクリック誤作動を防止
      setTimeout(() => {
        suppressClick = false;
      }, 100);
    }
  });

  // ドラッグ中断
  item.addEventListener("pointercancel", () => {
    if (dragImage) {
      dragImage.remove();
      dragImage = null;
    }

    dragging = false;
    suppressClick = false;
  });
});

// PC用：部屋のアイテムを右クリックで収納
Object.entries(roomItemElements).forEach(([id, element]) => {
  element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    storeRoomItem(id);
  });
});


// TRIESTE SKIN SELECT

const skinOptions = document.querySelectorAll(".skin-option");

const triesteSkins = {
  normal: "../../images/agents/trieste.png",
  swim: "../../images/agents/trieste_swim.png",
  china: "../../images/agents/trieste_china.png"
};

const triesteCharacter =
  document.querySelector(".trieste-character");

function applyTriesteSkin(skin) {
  if (!triesteSkins[skin]) {
    skin = "normal";
  }

  if (triesteCharacter) {
    triesteCharacter.src = triesteSkins[skin];
  }

  skinOptions.forEach((option) => {
    option.classList.toggle(
      "selected",
      option.dataset.skin === skin
    );
  });

  localStorage.setItem("triesteSkin", skin);
}

skinOptions.forEach((option) => {
  option.addEventListener("click", () => {
    applyTriesteSkin(option.dataset.skin);
  });
});

// 保存済みスキンを読み込む
const savedSkin =
  localStorage.getItem("triesteSkin") || "normal";

applyTriesteSkin(savedSkin);

// TRIESTE TALK BUBBLE

const triesteTalkBubble =
  document.getElementById("trieste-talk-bubble");

const triesteTalkMessage =
  document.getElementById("trieste-talk-message");

const triesteTalkLines = [
  "こんにちは。今日はどんなお話をしましょうか？",
  "深海には、まだ人類が知らない生き物がたくさんいるんですよ。",
  "ストラタムですか？ ああ、彼ならいつも私のそばにいます。",
  "水圧の変化は興味深いですね。地上ではなかなか体験できませんから。",
  "今日は少し海流が穏やかですね。こういう日は落ち着きます。",
  "ふふ。何かお聞きになりたいことでも？"
];

let triesteTalkIndex = 0;
let talkTimer = null;

const TALK_DISPLAY_TIME = 3600;

if (triesteCharacter && triesteTalkBubble) {

  triesteCharacter.addEventListener("click", () => {

    // 以前の自動消去タイマーを解除
    clearTimeout(talkTimer);

    // 吹き出しが閉じていたら表示
    if (triesteTalkBubble.classList.contains("hidden")) {

      triesteTalkBubble.classList.remove("hidden");

    } else {

      // すでに表示中なら次のセリフへ
      let nextIndex;

      do {
        nextIndex = Math.floor(
          Math.random() * triesteTalkLines.length
        );
      } while (
        triesteTalkLines.length > 1 &&
        nextIndex === triesteTalkIndex
      );

      triesteTalkIndex = nextIndex;
    }

    // セリフを表示
    triesteTalkMessage.textContent =
      triesteTalkLines[triesteTalkIndex];

    // 5秒後に自動で閉じる
    talkTimer = setTimeout(() => {
      triesteTalkBubble.classList.add("hidden");
    }, TALK_DISPLAY_TIME);

  });
}


