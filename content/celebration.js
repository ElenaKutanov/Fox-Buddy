(function () {
  class CelebrationManager {
    constructor(options) {
      this.overlayRoot = options.overlayRoot;
      this.foxElement = options.foxElement;
      this.isPlaying = false;
      this.styleId = "foxbuddy-celebration-style";
      this.messages = [
        "🎉 Great job!",
        "⭐ Amazing!",
        "🦊 I'm proud of you!",
        "💛 Well done!",
        "✨ Fantastic!"
      ];
      this.ensureStyle();
    }

    ensureStyle() {
      if (document.getElementById(this.styleId)) {
        return;
      }

      const style = document.createElement("style");
      style.id = this.styleId;
      style.textContent = `
        #foxbuddy-overlay .foxbuddy-celebration-layer {
          position: absolute;
          inset: -90px -80px -40px -80px;
          pointer-events: none;
          overflow: visible;
          z-index: 2;
        }
        #foxbuddy-overlay .foxbuddy-celebration-glow {
          position: absolute;
          right: 5px;
          bottom: 8px;
          width: 92px;
          height: 92px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 225, 120, 0.58) 0%, rgba(255, 225, 120, 0.18) 45%, rgba(255, 225, 120, 0) 75%);
          animation: foxbuddy-celebrate-glow 2200ms ease-out forwards;
          filter: blur(0.4px);
        }
        #foxbuddy-overlay .foxbuddy-celebration-sparkle {
          position: absolute;
          font-size: 14px;
          color: #facc15;
          opacity: 0;
          animation: foxbuddy-celebrate-sparkle 1800ms ease-out forwards;
          animation-delay: var(--delay, 0ms);
          right: var(--x, 10px);
          bottom: var(--y, 70px);
        }
        #foxbuddy-overlay .foxbuddy-celebration-confetti {
          position: absolute;
          width: 7px;
          height: 11px;
          border-radius: 2px;
          right: 34px;
          bottom: 62px;
          background: linear-gradient(180deg, #fde68a, #f59e0b);
          opacity: 0;
          transform: translate(0, 0) rotate(0deg);
          animation: foxbuddy-celebrate-confetti 1100ms cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
          animation-delay: var(--delay, 0ms);
        }
        #foxbuddy-overlay .foxbuddy-celebration-bubble {
          position: absolute;
          right: 0;
          bottom: 98px;
          max-width: 170px;
          background: rgba(255, 255, 255, 0.96);
          color: #7c2d12;
          border: 1px solid rgba(245, 158, 11, 0.35);
          border-radius: 14px;
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.25;
          box-shadow: 0 8px 18px rgba(120, 53, 15, 0.18);
          opacity: 0;
          transform: translateY(6px) scale(0.97);
          transform-origin: bottom right;
          animation: foxbuddy-celebrate-bubble 2100ms ease forwards;
          white-space: nowrap;
        }
        #foxbuddy-overlay .foxbuddy-celebration-bubble::after {
          content: "";
          position: absolute;
          right: 20px;
          bottom: -7px;
          width: 12px;
          height: 12px;
          background: rgba(255, 255, 255, 0.96);
          border-right: 1px solid rgba(245, 158, 11, 0.35);
          border-bottom: 1px solid rgba(245, 158, 11, 0.35);
          transform: rotate(45deg);
        }
        #foxbuddy-overlay .foxbuddy-fox.celebrate-jump {
          animation: foxbuddy-celebrate-jump 560ms ease;
        }
        @keyframes foxbuddy-celebrate-jump {
          0% { transform: translateY(0) scale(1); }
          36% { transform: translateY(-18px) scale(1.05); }
          100% { transform: translateY(0) scale(1); }
        }
        @keyframes foxbuddy-celebrate-glow {
          0% { opacity: 0; transform: scale(0.78); }
          22% { opacity: 1; transform: scale(1.05); }
          100% { opacity: 0; transform: scale(1.18); }
        }
        @keyframes foxbuddy-celebrate-sparkle {
          0% { opacity: 0; transform: translateY(6px) scale(0.7); }
          25% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-18px) scale(1.1); }
        }
        @keyframes foxbuddy-celebrate-confetti {
          0% {
            opacity: 0;
            transform: translate(0, 0) rotate(0deg);
          }
          18% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx, 0px), var(--dy, -56px)) rotate(var(--rot, 180deg));
          }
        }
        @keyframes foxbuddy-celebrate-bubble {
          0% { opacity: 0; transform: translateY(8px) scale(0.96); }
          16% { opacity: 1; transform: translateY(0) scale(1); }
          80% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-6px) scale(0.97); }
        }
        @media (prefers-reduced-motion: reduce) {
          #foxbuddy-overlay .foxbuddy-celebration-glow,
          #foxbuddy-overlay .foxbuddy-celebration-sparkle,
          #foxbuddy-overlay .foxbuddy-celebration-confetti,
          #foxbuddy-overlay .foxbuddy-celebration-bubble,
          #foxbuddy-overlay .foxbuddy-fox.celebrate-jump {
            animation-duration: 1ms !important;
            animation-iteration-count: 1 !important;
          }
        }
      `;

      document.documentElement.appendChild(style);
    }

    updateAnchor(overlayRoot, foxElement) {
      this.overlayRoot = overlayRoot;
      this.foxElement = foxElement;
    }

    randomMessage() {
      const idx = Math.floor(Math.random() * this.messages.length);
      return this.messages[idx];
    }

    isReducedMotion() {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    playFinalEvolution() {
      if (this.isPlaying || !this.overlayRoot || !this.foxElement) {
        return;
      }

      this.isPlaying = true;

      const layer = document.createElement("div");
      layer.className = "foxbuddy-celebration-layer";

      const glow = document.createElement("div");
      glow.className = "foxbuddy-celebration-glow";
      layer.appendChild(glow);

      const bubble = document.createElement("div");
      bubble.className = "foxbuddy-celebration-bubble";
      bubble.textContent = this.randomMessage();
      layer.appendChild(bubble);

      const reduced = this.isReducedMotion();

      const sparkleCount = reduced ? 4 : 10;
      for (let i = 0; i < sparkleCount; i += 1) {
        const sparkle = document.createElement("div");
        sparkle.className = "foxbuddy-celebration-sparkle";
        sparkle.textContent = i % 2 === 0 ? "✨" : "⭐";
        sparkle.style.setProperty("--x", `${8 + Math.floor(Math.random() * 70)}px`);
        sparkle.style.setProperty("--y", `${58 + Math.floor(Math.random() * 65)}px`);
        sparkle.style.setProperty("--delay", `${Math.floor(Math.random() * 360)}ms`);
        layer.appendChild(sparkle);
      }

      if (!reduced) {
        for (let i = 0; i < 14; i += 1) {
          const piece = document.createElement("div");
          piece.className = "foxbuddy-celebration-confetti";
          const spreadX = Math.floor(Math.random() * 90) - 45;
          const spreadY = -30 - Math.floor(Math.random() * 75);
          const rotation = Math.floor(Math.random() * 360) + 90;
          piece.style.setProperty("--dx", `${spreadX}px`);
          piece.style.setProperty("--dy", `${spreadY}px`);
          piece.style.setProperty("--rot", `${rotation}deg`);
          piece.style.setProperty("--delay", `${Math.floor(Math.random() * 210)}ms`);
          if (i % 3 === 0) {
            piece.style.background = "linear-gradient(180deg, #ffffff, #fde68a)";
          }
          layer.appendChild(piece);
        }
      }

      this.overlayRoot.appendChild(layer);

      this.foxElement.classList.remove("celebrate-jump");
      void this.foxElement.offsetWidth;
      this.foxElement.classList.add("celebrate-jump");

      const duration = reduced ? 1000 : 2600;
      setTimeout(() => {
        this.foxElement.classList.remove("celebrate-jump");
        layer.remove();
        this.isPlaying = false;
      }, duration);
    }
  }

  window.FoxBuddy = window.FoxBuddy || {};
  window.FoxBuddy.CelebrationManager = CelebrationManager;
})();
