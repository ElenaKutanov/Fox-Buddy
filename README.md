# FoxBuddy MVP (Chrome Extension, Manifest V3)

FoxBuddy shows a small fox overlay in the bottom-right corner. The fox gains XP only when meaningful progress is detected in online learning flows.

## Implemented MVP

- Always-visible bottom-right fox overlay
- Non-blocking overlay (`pointer-events: none`)
- XP gain only after real progress confirmation
  - Next/Continue/Weiter/Finish-like button click signal
  - Meaningful MutationObserver DOM change signal
  - SPA URL change signal (pushState/replaceState/popstate/hashchange)
- XP system
  - +5 XP per successful step
  - Every 20 XP evolves to next stage
- 8 evolution stages (emoji placeholders with future PNG paths already mapped)
- Persistence via `chrome.storage.local`
- Popup with current level, XP, completed steps today, XP to next evolution
- Debug mode (popup toggle) with overlay messages

## Project Structure

- `manifest.json`
- `shared/config.js`
- `content/overlay.js`
- `content/progress-detector.js`
- `content/mutation-detector.js`
- `content/xp-manager.js`
- `content/content-main.js`
- `popup/popup.html`
- `popup/popup.js`
- `assets/` (placeholder for future images)

## Load extension in Chrome

1. Open `chrome://extensions/`
2. Enable Developer mode
3. Click "Load unpacked"
4. Select this folder (`d:/FoxBuddy`)

## Future PNG replacement

The code already points to these paths and falls back to emoji if files are missing:

- `assets/fox_01_egg.png`
- `assets/fox_02_baby.png`
- `assets/fox_03_happy.png`
- `assets/fox_04_scarf.png`
- `assets/fox_05_backpack.png`
- `assets/fox_06_book.png`
- `assets/fox_07_wings.png`
- `assets/fox_08_magic.png`
