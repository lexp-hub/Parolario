<div align="center">
  <img src="public/logo.svg" alt="Parolario Logo" width="110" />
  <h1>Parolario</h1>
  <p align="center">
    <strong>Italian Linguistic Game Suite — 12 Games: 10 Wordle Flavors, 228 Word Ladders &amp; 176 Letter Snakes with Android Material You (M3 Expressive) UI</strong>
  </p>
  <p align="center">
    <a href="https://lexp-hub.github.io/Parolario/">Live App ↗</a>
    &nbsp;·&nbsp;
    <a href="#game-modes">Game Modes</a>
    &nbsp;·&nbsp;
    <a href="#highlights">Highlights</a>
    &nbsp;·&nbsp;
    <a href="#project-structure">Structure</a>
    &nbsp;·&nbsp;
    <a href="#quick-start">Quick Start</a>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/React-18-235027?style=flat-square&logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-Strict_Mode-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Design-Material_You_M3-A1D4A3?style=flat-square" alt="Material You M3" />
    <img src="https://img.shields.io/badge/Dictionary-126k%2B_IT_Words-E7C285?style=flat-square" alt="126k+ Italian Words" />
    <img src="https://img.shields.io/badge/Telemetry-Zero_Tracking-2D6F5B?style=flat-square" alt="Zero Tracking" />
    <img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="MIT License" />
  </p>
</div>

---

**Parolario** is a self-contained, offline-ready web application featuring **12 Italian word and logic games** organized into clean top-level categories in the sidebar (**Home**, **Parole**, **Scaletta**, **Serpente**). Inside **Parole**, a scrollable flavor strip lets you jump across all **10 Italian Wordle variants** — including **Parola500**, **Catena** (*Weaver*), **Lampo** (timed speed mode), and **Sedecordle (`16×`)**.

Designed around an authentic **Android Pixel / Material You (Material 3 Expressive)** dark-first surface language (**Nord** `#242933` default with Frost Cyan &amp; Aurora Amber accents, plus **Catppuccin Macchiato** &amp; **Catppuccin Frappé**, zero 1px web borders, **Google Sans** typography, Navigation Rail on desktop, Bottom Navigation Bar on mobile, Gboard-style keyboard tray, and M3 switches), everything runs locally in the browser with zero backend and zero tracking.

## Game Modes

| Game | Section | Core Mechanic | Format |
| :--- | :--- | :--- | :--- |
| **Scaletta Misteriosa** | Scaletta | Solve 5 escalating words (`4 → 5 → 6 → 7 → 8` letters) and deduce the secret theme, or switch to random endless mode | `228` curated themes + Infinite |
| **Serpente di Lettere** | Serpente | Trace continuous 8-directional paths covering every cell, find the golden *Parola Regina*, and charge hints with bonus words | `176` themes + Free Infinite |
| **Classico** | Parole | Classic Italian Wordle with variable lengths, optional Hard Mode, and emoji share export | `4–7` letters · Infinite / Daily |
| **Parola500** *(Word500)* | Parole | Deduction puzzle: shows only *how many* letters are green, yellow, or red — tap tiles to log personal notes | `8` tries · Infinite / Daily |
| **Multi-Parola** | Parole | Solve `2×` (Dordle), `4×` (Quordle), `8×` (Octordle), or `16×` (Sedecordle) boards simultaneously with quadrant keys | `7 / 9 / 13 / 21` tries |
| **Assurdle** *(Absurdle)* | Parole | Adversarial engine keeping the largest candidate pool alive after every guess | Unlimited tries |
| **Bugiardle** *(Fibble)* | Parole | Exactly one color clue per row is a lie; free opener + interactive `?` / `✓` tile markers | `8` tries + lie reveal |
| **Contrario** *(Antiwordle)* | Parole | Survive as long as possible without guessing the hidden word (grays locked, yellows/greens enforced) | Survival score |
| **Catena** *(Weaver)* | Parole | Transform a 4-letter word into another changing one letter per step (BFS-guaranteed optimal path & hints) | `3–5` optimal steps · Infinite |
| **Lampo** *(Speedle)* | Parole | Race the clock: start with `90s` and earn `+20s` for every solved 5-letter word | Timed combo score |
| **Cialda** *(Waffle)* | Parole | Six intersecting 5-letter Italian words scrambled on a 5×5 waffle grid | `15` swaps · 1–5 stars |
| **Calcolando** *(Nerdle)* | Parole | Guess the valid 8-symbol arithmetic equation respecting operator precedence | `6` tries · Infinite / Daily |

## Highlights

- **Category Sidebar + 10-Flavor Strip**: Clean 4-category navigation (**Home**, **Parole**, **Scaletta**, **Serpente**) with a scrollable horizontal chip bar inside **Parole** for instant switching between all 10 Italian variants.
- **Authentic Material You Dark-First UI**: Launches in **Nord** (`#242933`) with **Google Sans** & **Google Sans Flex**, 6 switchable 3-wedge dynamic palettes (**Nord**, **Catppuccin Macchiato**, **Catppuccin Frappé**, **Catppuccin Latte**, *Pesca & Lavanda*, *Cielo & Miele*), optional **High Contrast** mode (Orange/Blue), and subtle WebAudio tactile cues.
- **Massive Verified Italian Database**:
  - **126,199** valid Italian words expanded from `/usr/share/hunspell/it_IT.dic` & `.aff` (**2,103** 4-let, **6,428** 5-let, **15,209** 6-let, **35,503** 7-let, **66,956** 8-let).
  - **18,000** filtered everyday target words (`1,450` 4-let, `4,550` 5-let, `6,000` 6-let, `6,000` 7-let).
  - **228 Ladder themes** (`4 → 5 → 6 → 7 → 8` exact lengths + endless random generator).
  - **176 Snake themes** (`6×6` and `5×6` exact cell tiling via backbite Hamiltonian paths + free infinite generator).
- **Responsive Android Shell**: Desktop **Navigation Rail** with squircle FAB + Mobile **Bottom Navigation Bar**, **Gboard-style** keyboard tray, and full physical keyboard support.
- **Privacy First**: All settings, stats, streaks, and completed themes live exclusively in `localStorage`.

## Project Structure

```text
Parolario/
├── public/
│   └── logo.svg                 # Material You Expressive emblem
├── scripts/
│   ├── generate_italian_data.py # Hunspell it_IT expander & dataset validator (--verify)
│   └── verify_engines.ts        # Automated tests for all game engines & datasets
├── src/
│   ├── components/              # AppShell, HomeHub, ParoleFlavorBar, Keyboard, M3Shapes, Modal, Toast
│   ├── data/
│   │   ├── dictionary.json      # 126,199 expanded Italian words (4–8 letters)
│   │   ├── dictionary.ts        # Normalization & fast Set lookup helpers
│   │   ├── commonWords.ts       # 18,000 filtered everyday Italian target words
│   │   ├── ladderThemes.ts      # 228 curated themes for Scaletta Misteriosa
│   │   └── snakeThemes.ts       # 176 curated themes for Serpente di Lettere
│   ├── games/                   # All 12 playable React game views
│   ├── styles/                  # M3 tonal theme tokens (theme.css) & layout (global.css)
│   ├── types/                   # Shared TypeScript interfaces
│   └── utils/                   # Pure engines (wordle, absurdle, nerdle, waffle, snake, weaver, storage, sound)
├── index.html
├── LICENSE
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to play locally.

## Verification & Build

```bash
# Expand & validate dictionary, 228 Ladder themes, 176 Snake themes & 18k common words
python3 scripts/generate_italian_data.py --verify

# Run automated engine & dataset test suite
./node_modules/.bin/esbuild scripts/verify_engines.ts --bundle --platform=node --format=esm --outfile=/tmp/verify_engines.mjs && node /tmp/verify_engines.mjs

# Strict TypeScript check & production build
npx tsc --noEmit && npm run build
```

---

## Credits

- **Creator & Maintainer**: [lexproj](https://github.com/lexp-hub)
- **Italian Dictionary Source**: LibreItalia `it_IT` Hunspell Dictionary (GPL-3.0)
- **Typography**: Google Sans & Google Sans Flex / JetBrains Mono
- **Iconography**: Lucide React

## License

[MIT](LICENSE)
