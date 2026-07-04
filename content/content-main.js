(function () {
  async function boot() {
    if (!window.FoxBuddy || !window.FoxBuddy.XPManager || !window.FoxBuddy.FoxOverlay || !window.FoxBuddy.ProgressDetector) {
      return;
    }

    const xpManager = new window.FoxBuddy.XPManager();
    const state = await xpManager.init();
    const finalStageIndex = window.FoxBuddyConfig.MAX_STAGE_INDEX;

    const overlay = new window.FoxBuddy.FoxOverlay();
    overlay.render(state);
    overlay.setDebugEnabled(state.debugMode);

    if (state.stageIndex >= finalStageIndex && !state.finalCelebrationPlayed) {
      overlay.playFinalCelebration();
      await xpManager.markFinalCelebrationPlayed();
    }

    xpManager.subscribe((nextState) => {
      overlay.render(nextState);
      overlay.setDebugEnabled(nextState.debugMode);
    });

    const detector = new window.FoxBuddy.ProgressDetector({
      onDebug: (message) => {
        if (xpManager.getState().debugMode) {
          overlay.addDebugMessage(message);
          console.debug("[FoxBuddy]", message);
        }
      },
      onProgress: async ({ reason }) => {
        const beforeState = xpManager.getState();
        const result = await xpManager.addSuccessfulStep(reason);
        overlay.render(result.state);
        overlay.playXpAnimation(result.gainedXp);

        const reachedFinalNow =
          beforeState.stageIndex < finalStageIndex &&
          result.state.stageIndex >= finalStageIndex &&
          !result.state.finalCelebrationPlayed;

        if (reachedFinalNow) {
          overlay.playFinalCelebration();
          await xpManager.markFinalCelebrationPlayed();

          if (result.state.debugMode) {
            overlay.addDebugMessage("Final stage reached: celebration played");
          }
        }

        if (result.state.debugMode) {
          overlay.addDebugMessage(`XP +${result.gainedXp} (${reason})`);
        }
      }
    });

    detector.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
