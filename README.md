# UNO Web

A fully playable UNO game that runs in the browser: **1 human vs 1–3 AI players**, official deck composition (108 cards), turn + action resolution, UNO call + penalty, and Wild Draw Four legality checks.

## Run locally

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Publish on GitHub

### 1. Create a new repository on GitHub

- Go to [github.com/new](https://github.com/new).
- Name the repo **UNO-Web** (or any name; if you use a different name, update `VITE_BASE_PATH` in `.github/workflows/deploy-pages.yml` to match, e.g. `/your-repo-name/`).
- Leave it empty (no README, .gitignore, or license).
- Click **Create repository**.

### 2. Push this project to GitHub

From the project folder, run:

```bash
git init
git add .
git commit -m "Initial commit: UNO Web game"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/UNO-Web.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

### 3. Enable GitHub Pages

- In the repo, go to **Settings → Pages**.
- Under **Build and deployment**, set **Source** to **Deploy from a branch**.
- Choose branch **gh-pages** and folder **/ (root)**. Save.
- The workflow runs on every push to `main`, builds the site, and pushes it to the `gh-pages` branch; GitHub Pages serves from that branch.

Your game will be live at:

**`https://YOUR_USERNAME.github.io/UNO-Web/`**

(If you used a different repo name, use that instead of `UNO-Web` in the URL.)

## How to play

- **Match** the top discard by **color** or **value/symbol**.
- If you have no playable cards, click **Deck** to draw.
  - If the drawn card is playable, you may **Play drawn card** or **Keep it**.
- **Wild / Wild Draw Four** require choosing a color.
- **Wild Draw Four legality**: can only be played if you have **no card matching the current color**.
- **UNO rule**: when you end a turn with **1 card**, you must press **UNO** before the next player acts.
  - If you miss it, you draw **2 penalty cards**.
- **Win**: first player to reach **0 cards**.

## Features

### Learning & Tutorial System
- **Built-in rules explanation** with visual card examples
- **"How to Play UNO" button** on home screen and pause menu
- **Guided first-game experience** (Coach Mode) with contextual tooltips
- **Real-time rule clarifications** via toast notifications
- **Post-game summary** with stats and tips

### Error Prevention & Feedback
- **Shake animation** when clicking invalid cards
- **Clear error messages** explaining why actions are invalid
- **Disabled impossible actions** instead of allowing errors
- **Confirmation prompts** before skipping turn when playable cards exist

### Game State Visibility
- **Clear indicators** for current player, play direction, active color
- **Card count** displayed for all players
- **Highlighted playable cards** with glowing borders
- **Visual feedback** for last played card effects

### Accessibility
- **Keyboard shortcuts**: `Esc` (pause), `U` (call UNO), `D` (draw), `R` (rules)
- **Color-blind mode** with pattern overlays on cards
- **Screen-reader friendly** ARIA labels and announcements
- **Reduce motion** option for animations
- **Adjustable settings** for comfort

### Pause & Recovery
- **Pause menu** with Resume, Rules, Restart, Exit options
- **Auto-save** game state to localStorage
- **Resume interrupted games** on refresh
- **Warning** before abandoning active game

### Polish & Micro-interactions
- **Toast notifications** for rule explanations and feedback
- **Smooth animations** for card plays and draws
- **Visual highlights** for coach mode guidance
- **Post-game celebration** with winner announcement

## Architecture (high level)

- **Pure game engine** in `src/game/`
  - `types.ts`: core types (including UX state: toasts, coach mode, stats)
  - `deck.ts`: 108-card deck creation + draw/reshuffle
  - `rules.ts`: validation helpers (playable cards, wild4 legality)
  - `reducer.ts`: authoritative turn/action resolution + toast notifications
  - `ai.ts`: AI move selection (easy/medium/hard)
  - `state.ts`: initial state creation + first-game detection
- **React UI** in `src/components/`
  - `GameBoard`: main game view with keyboard shortcuts
  - `PlayerHand`, `CardView`: hand display with highlighting
  - `GameStatusBar`: turn indicator, UNO button, pause/rules buttons
  - `ColorPickerModal`: wild card color selection
  - `AIController`: AI turn automation
  - `ToastContainer`: notification system
  - `RulesModal`: interactive rules explanation
  - `PauseMenu`: pause/resume/restart/exit
  - `PostGameSummary`: stats and rematch
  - `SetupScreen`: game configuration
- **State** via Context + reducer in `src/state/GameContext.tsx`
  - Optional localStorage persistence (`Save game` toggle)
  - Theme management (dark mode, color-blind mode)

## Keyboard Shortcuts

- `Esc`: Pause game
- `U`: Call UNO
- `D`: Draw from deck
- `R`: Show rules (when available)

## Settings

- **Dark mode**: Toggle light/dark theme
- **Color-blind mode**: Add pattern overlays to cards
- **Reduce motion**: Disable animations
- **Save game**: Persist game state to localStorage
- **Coach mode**: Enable guided hints (auto-enabled for first game)

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
