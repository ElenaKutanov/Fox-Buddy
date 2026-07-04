(function () {
  class FoxOverlay {
    constructor() {
      this.root = null;
      this.foxDisplay = null;
      this.levelDisplay = null;
      this.debugPanel = null;
      this.debugEnabled = false;
      this.debugMessages = [];
      this.celebration = null;
      this.ensureMounted();

      if (window.FoxBuddy && window.FoxBuddy.CelebrationManager) {
        this.celebration = new window.FoxBuddy.CelebrationManager({
          overlayRoot: this.root,
          foxElement: this.foxDisplay
        });
      }
    }

    ensureMounted() {
      if (this.root) {
        return;
      }

      const root = document.createElement("div");
      root.id = "foxbuddy-overlay";
      root.innerHTML = `
        <div class="foxbuddy-shell" aria-live="polite">
          <div class="foxbuddy-level" id="foxbuddy-level">Level 1</div>
          <div class="foxbuddy-fox" id="foxbuddy-fox">🥚</div>
          <div class="foxbuddy-debug" id="foxbuddy-debug"></div>
        </div>
      `;

      const style = document.createElement("style");
      style.textContent = `
        #foxbuddy-overlay {
          position: fixed;
          bottom: 16px;
          right: 16px;
          z-index: 2147483000;
          pointer-events: none;
          font-family: "Segoe UI Emoji", "Apple Color Emoji", sans-serif;
        }
        #foxbuddy-overlay .foxbuddy-shell {
          min-width: 88px;
          text-align: center;
          position: relative;
        }
        #foxbuddy-overlay .foxbuddy-level {
          background: rgba(16, 24, 40, 0.85);
          color: #ffffff;
          border-radius: 999px;
          font-size: 11px;
          padding: 4px 8px;
          margin-bottom: 6px;
          display: inline-block;
        }
        #foxbuddy-overlay .foxbuddy-fox {
          width: 74px;
          height: 74px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.92);
          box-shadow: 0 10px 24px rgba(2, 6, 23, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 38px;
          transition: transform 200ms ease;
          position: relative;
          z-index: 3;
        }
        #foxbuddy-overlay .foxbuddy-fox.jump {
          animation: foxbuddy-jump 420ms ease;
        }
        #foxbuddy-overlay .foxbuddy-stage-image {
          width: 66px;
          height: 66px;
          object-fit: contain;
          display: none;
        }
        #foxbuddy-overlay .foxbuddy-stage-emoji {
          display: inline-block;
          line-height: 1;
        }
        #foxbuddy-overlay .foxbuddy-float-xp {
          position: absolute;
          right: 10px;
          bottom: 84px;
          font-size: 16px;
          font-weight: 700;
          color: #15803d;
          text-shadow: 0 1px 2px rgba(255, 255, 255, 0.9);
          animation: foxbuddy-float 900ms ease forwards;
        }
        #foxbuddy-overlay .foxbuddy-sparkles {
          position: absolute;
          right: -2px;
          bottom: 72px;
          color: #f59e0b;
          font-size: 18px;
          letter-spacing: 2px;
          animation: foxbuddy-sparkle 700ms ease forwards;
        }
        #foxbuddy-overlay .foxbuddy-debug {
          margin-top: 6px;
          max-width: 200px;
          background: rgba(17, 24, 39, 0.88);
          color: #e5e7eb;
          border-radius: 8px;
          font-family: "Consolas", "Courier New", monospace;
          font-size: 10px;
          line-height: 1.35;
          padding: 6px;
          text-align: left;
          display: none;
          white-space: normal;
        }
        @keyframes foxbuddy-jump {
          0% { transform: translateY(0); }
          35% { transform: translateY(-16px) scale(1.03); }
          100% { transform: translateY(0); }
        }
        @keyframes foxbuddy-float {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-28px); opacity: 0; }
        }
        @keyframes foxbuddy-sparkle {
          0% { opacity: 0; transform: scale(0.75); }
          25% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.25); }
        }
      `;

      document.documentElement.appendChild(style);
      document.body.appendChild(root);

      this.root = root;
      this.foxDisplay = root.querySelector("#foxbuddy-fox");
      this.levelDisplay = root.querySelector("#foxbuddy-level");
      this.debugPanel = root.querySelector("#foxbuddy-debug");
    }

    setDebugEnabled(enabled) {
      this.debugEnabled = Boolean(enabled);
      this.debugPanel.style.display = this.debugEnabled ? "block" : "none";
      this.renderDebugPanel();
    }

    addDebugMessage(message) {
      if (!this.debugEnabled) {
        return;
      }
      const timestamp = new Date().toLocaleTimeString();
      this.debugMessages.unshift(`[${timestamp}] ${message}`);
      this.debugMessages = this.debugMessages.slice(0, 4);
      this.renderDebugPanel();
    }

    renderDebugPanel() {
      if (!this.debugEnabled) {
        this.debugPanel.textContent = "";
        return;
      }
      this.debugPanel.textContent = this.debugMessages.length
        ? this.debugMessages.join("\n")
        : "Debug mode enabled";
    }

    render(state) {
      const stage = window.FoxBuddyConfig.EVOLUTION_STAGES[state.stageIndex] || window.FoxBuddyConfig.EVOLUTION_STAGES[0];
      this.levelDisplay.textContent = `Level ${state.level}`;

      this.foxDisplay.textContent = "";

      const emoji = document.createElement("span");
      emoji.className = "foxbuddy-stage-emoji";
      emoji.textContent = stage.emoji;

      const image = document.createElement("img");
      image.className = "foxbuddy-stage-image";
      image.alt = stage.name;
      image.src = chrome.runtime.getURL(stage.imagePath);

      image.onload = () => {
        emoji.style.display = "none";
        image.style.display = "block";
      };

      image.onerror = () => {
        image.style.display = "none";
        emoji.style.display = "inline-block";
      };

      this.foxDisplay.appendChild(emoji);
      this.foxDisplay.appendChild(image);

      if (this.celebration) {
        this.celebration.updateAnchor(this.root, this.foxDisplay);
      }
    }

    playXpAnimation(amount) {
      this.foxDisplay.classList.remove("jump");
      void this.foxDisplay.offsetWidth;
      this.foxDisplay.classList.add("jump");

      const xp = document.createElement("div");
      xp.className = "foxbuddy-float-xp";
      xp.textContent = `+${amount} XP`;
      this.root.appendChild(xp);

      const sparkle = document.createElement("div");
      sparkle.className = "foxbuddy-sparkles";
      sparkle.textContent = "✨ ✨";
      this.root.appendChild(sparkle);

      setTimeout(() => xp.remove(), 950);
      setTimeout(() => sparkle.remove(), 750);
      setTimeout(() => this.foxDisplay.classList.remove("jump"), 450);
    }

    playFinalCelebration() {
      if (!this.celebration) {
        return;
      }
      this.celebration.playFinalEvolution();
    }
  }

  window.FoxBuddy = window.FoxBuddy || {};
  window.FoxBuddy.FoxOverlay = FoxOverlay;
})();
