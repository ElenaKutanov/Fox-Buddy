(function () {
  class XPManager {
    constructor() {
      this.storageKey = window.FoxBuddyConfig.STORAGE_KEY;
      this.listeners = [];
      this.state = null;

      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local" || !changes[this.storageKey]) {
          return;
        }
        this.state = this.withDerived(changes[this.storageKey].newValue || this.defaults());
        this.listeners.forEach((listener) => listener(this.getState()));
      });
    }

    defaults() {
      return {
        totalXp: 0,
        stageIndex: 0,
        todayKey: this.getTodayKey(),
        completedStepsToday: 0,
        debugMode: false,
        lastProgressSource: "",
        finalCelebrationPlayed: false
      };
    }

    withDerived(baseState) {
      const state = { ...this.defaults(), ...baseState };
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

    getTodayKey() {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    async init() {
      const result = await chrome.storage.local.get(this.storageKey);
      let nextState = this.withDerived(result[this.storageKey] || this.defaults());

      const todayKey = this.getTodayKey();
      if (nextState.todayKey !== todayKey) {
        nextState.todayKey = todayKey;
        nextState.completedStepsToday = 0;
      }

      this.state = this.withDerived(nextState);
      await this.save();
      return this.getState();
    }

    getState() {
      return this.withDerived(this.state || this.defaults());
    }

    subscribe(listener) {
      this.listeners.push(listener);
      return () => {
        this.listeners = this.listeners.filter((entry) => entry !== listener);
      };
    }

    async setDebugMode(enabled) {
      const state = this.getState();
      state.debugMode = Boolean(enabled);
      this.state = this.withDerived(state);
      await this.save();
      return this.getState();
    }

    async addSuccessfulStep(source) {
      const state = this.getState();
      const todayKey = this.getTodayKey();

      if (state.todayKey !== todayKey) {
        state.todayKey = todayKey;
        state.completedStepsToday = 0;
      }

      state.completedStepsToday += 1;
      state.totalXp += window.FoxBuddyConfig.STEP_XP;
      state.lastProgressSource = source;

      this.state = this.withDerived(state);
      await this.save();

      return {
        gainedXp: window.FoxBuddyConfig.STEP_XP,
        state: this.getState()
      };
    }

    async markFinalCelebrationPlayed() {
      const state = this.getState();
      if (state.finalCelebrationPlayed) {
        return state;
      }

      state.finalCelebrationPlayed = true;
      this.state = this.withDerived(state);
      await this.save();
      return this.getState();
    }

    async save() {
      await chrome.storage.local.set({ [this.storageKey]: this.state });
    }
  }

  window.FoxBuddy = window.FoxBuddy || {};
  window.FoxBuddy.XPManager = XPManager;
})();
