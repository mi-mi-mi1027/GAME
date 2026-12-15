const ocean = document.getElementById("ocean");
const rov = document.getElementById("rov");
const marker = document.getElementById("targetMarker");
const statusText = document.getElementById("statusText");
const resetButton = document.getElementById("resetButton");

let currentX = 0;
let currentY = 0;
let targetX = 0;
let targetY = 0;
let animationFrame = null;

function setInitialPosition() {
  const area = ocean.getBoundingClientRect();
  currentX = area.width * 0.5;
  currentY = area.height * 0.46;
  targetX = currentX;
  targetY = currentY;
  renderPosition();
}

function renderPosition() {
  rov.style.left = `${currentX}px`;
  rov.style.top = `${currentY}px`;
}

function moveStep() {
  const dx = targetX - currentX;
  const dy = targetY - currentY;
  const distance = Math.hypot(dx, dy);

  if (distance < 1.5) {
    currentX = targetX;
    currentY = targetY;
    renderPosition();
    animationFrame = null;
    statusText.textContent = "目標地点に到着しました";
    return;
  }

  // 1フレームごとに距離の約6%進む。連続タップ時は最新の目標へ向かう。
  const step = Math.max(1.2, distance * 0.06);
  currentX += (dx / distance) * Math.min(step, distance);
  currentY += (dy / distance) * Math.min(step, distance);
  renderPosition();
  animationFrame = requestAnimationFrame(moveStep);
}

function moveTo(clientX, clientY) {
  const rect = ocean.getBoundingClientRect();
  const halfW = rov.offsetWidth / 2;
  const halfH = rov.offsetHeight / 2;

  // 探査機の中心がフィールド外へ出ないように制限
  targetX = Math.max(halfW, Math.min(rect.width - halfW, clientX - rect.left));
  targetY = Math.max(halfH, Math.min(rect.height - halfH, clientY - rect.top));

  marker.style.left = `${targetX}px`;
  marker.style.top = `${targetY}px`;
  marker.classList.remove("visible");
  void marker.offsetWidth;
  marker.classList.add("visible");

  statusText.textContent = "目標地点へ移動中…";

  if (animationFrame === null) {
    animationFrame = requestAnimationFrame(moveStep);
  }
}

ocean.addEventListener("pointerdown", (event) => {
  // マウス・タッチ・ペンを同じ処理で扱う
  if (event.pointerType === "mouse" && event.button !== 0) return;
  moveTo(event.clientX, event.clientY);
});

resetButton.addEventListener("click", () => {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
  setInitialPosition();
  statusText.textContent = "初期位置に戻しました";
});

window.addEventListener("resize", setInitialPosition);
setInitialPosition();
