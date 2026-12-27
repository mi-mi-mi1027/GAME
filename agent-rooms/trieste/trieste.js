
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
