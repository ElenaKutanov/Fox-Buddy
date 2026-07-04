(() => {
  const ROOT_ID = "foxbuddy-bookmarklet-root";
  const STYLE_ID = "foxbuddy-bookmarklet-style";
  const STAGES = ["🥚", "🦊", "🦊😊", "🦊🧣", "🦊🎒", "🦊📖", "🦊🪽", "✨🦊✨"];
  const STEPS_PER_STAGE = 4;
  const MAX_STAGE_INDEX = STAGES.length - 1;
  const KEYWORDS = ["next", "continue", "weiter", "finish", "done", "submit", "complete"];
  const STORAGE_KEY = "foxbuddy_bookmarklet_steps_v1";

  function readStoredSteps() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = Number.parseInt(raw || "0", 10);
      if (Number.isNaN(parsed) || parsed < 0) {
        return 0;
      }
      return parsed;
    } catch (_) {
      return 0;
    }
  }

  function writeStoredSteps(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(value));
    } catch (_) {
      // Ignore storage errors in restricted contexts.
    }
  }

  const existing = document.getElementById(ROOT_ID);
  if (existing) {
    existing.remove();
  }

  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      #${ROOT_ID} {
        position: fixed;
        left: 16px;
        bottom: 16px;
        z-index: 2147483647;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }

      #${ROOT_ID} .foxbuddy-progress {
        background: rgba(24, 24, 27, 0.88);
        color: #ffffff;
        border-radius: 12px;
        font: 600 12px/1.1 "Segoe UI", sans-serif;
        padding: 8px 10px;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2);
        user-select: none;
        width: 168px;
        box-sizing: border-box;
      }

      #${ROOT_ID} .foxbuddy-progress-line {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
      }

      #${ROOT_ID} .foxbuddy-progress-track {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.22);
        overflow: hidden;
      }

      #${ROOT_ID} .foxbuddy-progress-fill {
        width: 0%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #34d399, #22c55e);
        transition: width 160ms ease;
      }

      #${ROOT_ID} .foxbuddy-fox {
        width: 60px;
        height: 60px;
        border: none;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.95);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
        font-size: 34px;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        pointer-events: auto;
      }

      #${ROOT_ID} .foxbuddy-fox.foxbuddy-jump {
        animation: foxbuddy-jump 420ms ease;
      }

      #${ROOT_ID} .foxbuddy-plus {
        position: absolute;
        left: 8px;
        bottom: 82px;
        color: #166534;
        font: 700 15px/1 "Segoe UI", sans-serif;
        text-shadow: 0 1px 2px rgba(255, 255, 255, 0.9);
        animation: foxbuddy-plus 700ms ease forwards;
        pointer-events: none;
      }

      @keyframes foxbuddy-jump {
        0% { transform: translateY(0); }
        35% { transform: translateY(-14px) scale(1.05); }
        100% { transform: translateY(0); }
      }

      @keyframes foxbuddy-plus {
        0% { opacity: 0; transform: translateY(0); }
        20% { opacity: 1; }
        100% { opacity: 0; transform: translateY(-18px); }
      }
    `;

    document.documentElement.appendChild(style);
  }

  const root = document.createElement("div");
  root.id = ROOT_ID;

  const progress = document.createElement("div");
  progress.className = "foxbuddy-progress";
  progress.innerHTML = `
    <div class="foxbuddy-progress-line">
      <span id="foxbuddy-steps">Steps: 0</span>
      <span id="foxbuddy-stage">Stage 1</span>
    </div>
    <div class="foxbuddy-progress-track">
      <div id="foxbuddy-progress-fill" class="foxbuddy-progress-fill"></div>
    </div>
  `;

  const stepsLabel = progress.querySelector("#foxbuddy-steps");
  const stageLabel = progress.querySelector("#foxbuddy-stage");
  const progressFill = progress.querySelector("#foxbuddy-progress-fill");

  const fox = document.createElement("button");
  fox.type = "button";
  fox.className = "foxbuddy-fox";
  fox.textContent = "🦊";
  fox.setAttribute("aria-label", "Fox");
  fox.setAttribute("title", "Fox");
  fox.textContent = STAGES[0];

  let steps = readStoredSteps();

  function isLikelyProgressTrigger(target) {
    if (!(target instanceof Element)) {
      return false;
    }

    const candidate = target.closest("button, a, [role='button'], input[type='submit'], input[type='button'], img");
    if (!candidate) {
      return false;
    }

    const text = [
      candidate.textContent || "",
      candidate.getAttribute("aria-label") || "",
      candidate.getAttribute("title") || "",
      candidate.value || ""
    ]
      .join(" ")
      .trim()
      .toLowerCase();

    if (KEYWORDS.some((keyword) => text.includes(keyword))) {
      return true;
    }

    if (candidate.tagName === "IMG") {
      const src = (candidate.getAttribute("src") || "").toLowerCase();
      const inlineStyle = (candidate.getAttribute("style") || "").toLowerCase();
      const computed = window.getComputedStyle(candidate);

      const isFixed = inlineStyle.includes("position: fixed") || computed.position === "fixed";
      const isPointer = inlineStyle.includes("cursor: pointer") || computed.cursor === "pointer";
      const hasBottomRightHint =
        (inlineStyle.includes("bottom:") && inlineStyle.includes("right:")) ||
        (computed.bottom !== "auto" && computed.right !== "auto");
      const isSvgDataImage = src.startsWith("data:image/svg+xml");

      return isFixed && isPointer && (hasBottomRightHint || isSvgDataImage);
    }

    return false;
  }

  function applyProgressStep() {
    steps += 1;
    writeStoredSteps(steps);
    updateVisuals();

    fox.classList.remove("foxbuddy-jump");
    void fox.offsetWidth;
    fox.classList.add("foxbuddy-jump");

    const plus = document.createElement("div");
    plus.className = "foxbuddy-plus";
    plus.textContent = "+1";
    root.appendChild(plus);
    setTimeout(() => plus.remove(), 740);
  }

  function updateVisuals() {
    const stageIndex = Math.min(Math.floor(steps / STEPS_PER_STAGE), MAX_STAGE_INDEX);
    const stepsIntoStage = stageIndex >= MAX_STAGE_INDEX ? STEPS_PER_STAGE : steps % STEPS_PER_STAGE;
    const progressPercent = stageIndex >= MAX_STAGE_INDEX ? 100 : Math.round((stepsIntoStage / STEPS_PER_STAGE) * 100);

    stepsLabel.textContent = `Steps: ${steps}`;
    stageLabel.textContent = `Stage ${stageIndex + 1}`;
    progressFill.style.width = `${progressPercent}%`;
    fox.textContent = STAGES[stageIndex];
  }

  fox.addEventListener("click", applyProgressStep);

  document.addEventListener(
    "click",
    (event) => {
      if (!isLikelyProgressTrigger(event.target)) {
        return;
      }
      applyProgressStep();
    },
    true
  );

  root.appendChild(progress);
  root.appendChild(fox);
  (document.body || document.documentElement).appendChild(root);
  updateVisuals();
})();
