
/* ========================================
   AGENT SYSTEM
   エージェントのセリフ管理
======================================== */

const agentMessages = {

  // トリエステ
  trieste: [
    "こんにちは、ユーザーさま。",
    "本日はどこへ行きましょうか？",
    "そろそろ深海探索に行きませんか？",
    "本日もよろしくお願いいたします。",
    "お供しますね、ユーザーさま",
    "ストラタムは深海探索の大事な相棒です",
    "ユーザーさま、何かご入用ですか？"
  ],

  // モンターニャ：後から追加
  montanya: [
    "おかえりなさいませ〜！",
    "今日は何をして遊びましょうか？",
    "なんだかいいことがありそうですね！"
  ],

  // ヴィンス：後から追加
  vince: [
    "準備はできている。",
    "今日は何を攻略する？",
    "無駄のない一日にしよう。"
  ]

};


/* ========================================
   エージェント設定
======================================== */

// 現在の担当エージェント
let currentAgent = "trieste";

// 前回表示したセリフ
let previousMessageIndex = -1;


/* ========================================
   セリフ表示
======================================== */

function updateAgentSpeech() {

  const speech = document.getElementById("agentSpeech");

  if (!speech) return;

  const messages = agentMessages[currentAgent];

  if (!messages || messages.length === 0) return;

  let randomIndex;

  // 前回と同じセリフを避ける
  if (messages.length > 1) {
    do {
      randomIndex = Math.floor(Math.random() * messages.length);
    } while (randomIndex === previousMessageIndex);
  } else {
    randomIndex = 0;
  }

  previousMessageIndex = randomIndex;

  // アニメーションを再実行
  speech.style.animation = "none";
  void speech.offsetWidth;
  speech.style.animation = "";

  speech.textContent = messages[randomIndex];
}


/* ========================================
   初期設定
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  const startButton = document.getElementById("startButton");

  // ゲーム選択画面に入るたびにセリフを更新
  if (startButton) {
    startButton.addEventListener("click", () => {
      updateAgentSpeech();
    });
  }

});
