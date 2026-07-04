(function () {
  const STAGE_XP = 20;
  const STEP_XP = 5;
  const MAX_STAGE_INDEX = 7;

  const EVOLUTION_STAGES = [
    { id: 1, name: "Egg", emoji: "\uD83E\uDD5A", imagePath: "assets/fox_01_egg.png" },
    { id: 2, name: "Baby Fox", emoji: "\uD83E\uDD8A", imagePath: "assets/fox_02_baby.png" },
    { id: 3, name: "Happy Fox", emoji: "\uD83E\uDD8A\uD83D\uDE0A", imagePath: "assets/fox_03_happy.png" },
    { id: 4, name: "Fox with Scarf", emoji: "\uD83E\uDD8A\uD83E\uDDE3", imagePath: "assets/fox_04_scarf.png" },
    { id: 5, name: "Fox with Backpack", emoji: "\uD83E\uDD8A\uD83C\uDF92", imagePath: "assets/fox_05_backpack.png" },
    { id: 6, name: "Fox with Book", emoji: "\uD83E\uDD8A\uD83D\uDCD6", imagePath: "assets/fox_06_book.png" },
    { id: 7, name: "Winged Fox", emoji: "\uD83E\uDD8A\uD83E\uDEBD", imagePath: "assets/fox_07_wings.png" },
    { id: 8, name: "Magical Fox", emoji: "\u2728\uD83E\uDD8A\u2728", imagePath: "assets/fox_08_magic.png" }
  ];

  const KEYWORDS = [
    "next",
    "continue",
    "weiter",
    "finish",
    "done",
    "submit",
    "complete",
    "naechste",
    "next step",
    "continue learning"
  ];

  window.FoxBuddyConfig = {
    STORAGE_KEY: "foxBuddyState",
    STAGE_XP,
    STEP_XP,
    MAX_STAGE_INDEX,
    EVOLUTION_STAGES,
    CLICK_KEYWORDS: KEYWORDS
  };
})();
