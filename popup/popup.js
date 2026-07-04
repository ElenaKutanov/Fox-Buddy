(function () {
  const storageKey = window.FoxBuddyConfig.STORAGE_KEY;

  function defaults() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return {
      totalXp: 0,
      stageIndex: 0,
      completedStepsToday: 0,
      debugMode: false,
      todayKey: `${year}-${month}-${day}`,
      lastProgressSource: ""
    };
  }

  function withDerived(raw) {
    const state = { ...defaults(), ...(raw || {}) };
    const maxStage = window.FoxBuddyConfig.MAX_STAGE_INDEX;
    const stageFromXp = Math.floor(state.totalXp / window.FoxBuddyConfig.STAGE_XP);

    state.stageIndex = Math.min(Math.max(stageFromXp, 0), maxStage);
    state.level = state.stageIndex + 1;

    if (state.stageIndex >= maxStage) {
      state.xpToNextEvolution = 0;
    } else {
      const xpIntoStage = state.totalXp % window.FoxBuddyConfig.STAGE_XP;
      state.xpToNextEvolution = window.FoxBuddyConfig.STAGE_XP - xpIntoStage;
    }

    return state;
  }

  function render(state) {
    document.getElementById("level").textContent = String(state.level);
    document.getElementById("xp").textContent = String(state.totalXp);
    document.getElementById("steps").textContent = String(state.completedStepsToday);
    document.getElementById("xpNext").textContent = String(state.xpToNextEvolution);
    document.getElementById("debugMode").checked = Boolean(state.debugMode);
  }

  async function readState() {
    const result = await chrome.storage.local.get(storageKey);
    return withDerived(result[storageKey]);
  }

  async function writeDebugMode(enabled) {
    const result = await chrome.storage.local.get(storageKey);
    const currentRaw = result[storageKey] || defaults();
    const next = withDerived({ ...currentRaw, debugMode: Boolean(enabled) });
    await chrome.storage.local.set({ [storageKey]: next });
  }

  async function boot() {
    render(await readState());

    document.getElementById("debugMode").addEventListener("change", async (event) => {
      await writeDebugMode(event.target.checked);
      render(await readState());
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local" || !changes[storageKey]) {
        return;
      }
      render(withDerived(changes[storageKey].newValue));
    });
  }

  boot();
})();
