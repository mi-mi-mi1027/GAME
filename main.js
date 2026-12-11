
const titleScreen = document.getElementById("titleScreen");
const stageScreen = document.getElementById("stageScreen");
const puzzleScreen = document.getElementById("puzzleScreen");

// 画面を切り替える
function showScreen(screen) {
  titleScreen.hidden = true;
  stageScreen.hidden = true;
  puzzleScreen.hidden = true;

  screen.hidden = false;

  window.scrollTo(0, 0);
}

// START GAME
document.getElementById("startButton").addEventListener("click", () => {
  showScreen(stageScreen);
});

// STAGE 01
document.getElementById("stage1Button").addEventListener("click", () => {
  showScreen(puzzleScreen);
});

// BACK
document.getElementById("backButton").addEventListener("click", () => {
  showScreen(titleScreen);
});

// BACK TO STAGES
document.getElementById("homeButton").addEventListener("click", () => {
  showScreen(stageScreen);
});
