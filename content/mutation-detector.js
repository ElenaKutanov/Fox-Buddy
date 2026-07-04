(function () {
  class MutationProgressDetector {
    constructor(options) {
      this.onProgress = options.onProgress;
      this.onDebug = options.onDebug;
      this.observer = null;
      this.pendingId = null;
      this.timeoutId = null;
      this.meaningfulMutationCount = 0;
    }

    startWindow(pendingId, timeoutMs) {
      this.stopWindow();

      if (!document.body) {
        return;
      }

      this.pendingId = pendingId;
      this.meaningfulMutationCount = 0;

      this.observer = new MutationObserver((mutations) => {
        if (!this.pendingId) {
          return;
        }

        const meaningful = mutations.some((mutation) => {
          if (mutation.type === "childList") {
            if (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0) {
              return true;
            }
          }

          if (mutation.type === "characterData") {
            const nextValue = (mutation.target && mutation.target.textContent) || "";
            if (nextValue.trim().length >= 12) {
              return true;
            }
          }

          return false;
        });

        if (!meaningful) {
          return;
        }

        this.meaningfulMutationCount += 1;
        this.onDebug("Progress detected: DOM changed");

        if (this.meaningfulMutationCount >= 1) {
          const confirmedPendingId = this.pendingId;
          this.stopWindow();
          this.onProgress({ source: "dom", pendingId: confirmedPendingId });
        }
      });

      this.observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true
      });

      this.timeoutId = setTimeout(() => {
        this.stopWindow();
      }, timeoutMs);
    }

    stopWindow() {
      this.pendingId = null;
      this.meaningfulMutationCount = 0;

      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }

      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }
    }
  }

  window.FoxBuddy = window.FoxBuddy || {};
  window.FoxBuddy.MutationProgressDetector = MutationProgressDetector;
})();
