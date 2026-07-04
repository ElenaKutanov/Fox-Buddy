(function () {
  class ProgressDetector {
    constructor(options) {
      this.onProgress = options.onProgress;
      this.onDebug = options.onDebug;
      this.pending = null;
      this.pendingTimeoutMs = 5000;
      this.lastConfirmedAt = 0;
      this.cooldownMs = 1200;

      this.mutationDetector = new window.FoxBuddy.MutationProgressDetector({
        onProgress: ({ pendingId }) => this.confirmProgress("DOM changed", pendingId),
        onDebug: (message) => this.onDebug(message)
      });
    }

    start() {
      this.bindButtonClicks();
      this.bindUrlChanges();
    }

    bindButtonClicks() {
      document.addEventListener(
        "click",
        (event) => {
          const target = event.target;
          if (!(target instanceof Element)) {
            return;
          }

          const clickable = target.closest("button, [role='button'], a, input[type='submit'], input[type='button']");
          if (!clickable) {
            return;
          }

          if (!this.matchesProgressKeyword(clickable)) {
            return;
          }

          this.onDebug("Progress detected: Next button");
          this.armPending();
        },
        true
      );
    }

    bindUrlChanges() {
      const originalPushState = history.pushState;
      const originalReplaceState = history.replaceState;

      const onUrlChange = () => {
        if (!this.pending) {
          return;
        }
        this.onDebug("Progress detected: URL changed");
        this.confirmProgress("URL changed", this.pending.id);
      };

      history.pushState = (...args) => {
        const result = originalPushState.apply(history, args);
        onUrlChange();
        return result;
      };

      history.replaceState = (...args) => {
        const result = originalReplaceState.apply(history, args);
        onUrlChange();
        return result;
      };

      window.addEventListener("popstate", onUrlChange, true);
      window.addEventListener("hashchange", onUrlChange, true);
    }

    matchesProgressKeyword(element) {
      const text = [
        element.textContent || "",
        element.getAttribute("aria-label") || "",
        element.getAttribute("title") || "",
        element.value || ""
      ]
        .join(" ")
        .trim()
        .toLowerCase();

      return window.FoxBuddyConfig.CLICK_KEYWORDS.some((keyword) => text.includes(keyword));
    }

    armPending() {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      this.pending = {
        id,
        createdAt: Date.now()
      };

      this.mutationDetector.startWindow(id, this.pendingTimeoutMs);

      setTimeout(() => {
        if (this.pending && this.pending.id === id) {
          this.pending = null;
          this.mutationDetector.stopWindow();
        }
      }, this.pendingTimeoutMs + 20);
    }

    async confirmProgress(reason, pendingId) {
      if (!this.pending || this.pending.id !== pendingId) {
        return;
      }

      const now = Date.now();
      if (now - this.lastConfirmedAt < this.cooldownMs) {
        this.pending = null;
        this.mutationDetector.stopWindow();
        return;
      }

      this.pending = null;
      this.lastConfirmedAt = now;
      this.mutationDetector.stopWindow();

      await this.onProgress({ reason });
    }
  }

  window.FoxBuddy = window.FoxBuddy || {};
  window.FoxBuddy.ProgressDetector = ProgressDetector;
})();
