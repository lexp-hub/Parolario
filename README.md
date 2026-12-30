<div align="center">
  <img src="public/logo.svg" alt="Parolario Logo" width="110" />
  <h1>Parolario</h1>
  <p align="center">
    <strong>Italian Linguistic Game Suite — Wordle Variants, Parola500, Word Ladders &amp; Letter Snakes with Android Material You (M3 Expressive) UI</strong>
  </p>
  <p align="center">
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

**Parolario** is a self-contained, offline-ready web application featuring **10 Italian word and logic games** inspired by Wordle, its fan-made variants, Mastermind-style deduction (**Parola500**), escalating themed word ladders (**Scaletta Misteriosa**), and Strands-style letter paths (**Serpente di Lettere**).

Designed around an authentic **Android Pixel / Material You (Material 3 Expressive)** dark-first surface language (`#141310` Cacao Notturno default, zero 1px web borders, **Google Sans** typography, Navigation Rail on desktop, Bottom Navigation Bar on mobile, Gboard-style keyboard tray, and M3 switches), everything runs locally in the browser with zero backend and zero tracking.

## Game Modes

| Game | Category | Core Mechanic | Format |
| :--- | :--- | :--- | :--- |
| **Scaletta Misteriosa** | Featured · Infinite | Solve 5 escalating words (`4 → 5 → 6 → 7 → 8` letters) and deduce the secret theme for an Intuition Bonus | `90` curated themes |
| **Serpente di Lettere** | Featured · Infinite | Trace continuous 8-directional paths covering every cell, find the golden *Parola Regina*, and charge hints with bonus words | `60` themes + Free Infinite |
| **Parola500** *(Word500)* | Wordle Spice | Mastermind deduction: shows only *how many* letters are green, yellow, or red — tap tiles to log personal notes | `8` tries · Infinite / Daily |
| **Parola Classica** | Wordle Spice | Classic Italian Wordle with variable lengths, optional Hard Mode, and emoji share export | `4–7` letters · Infinite / Daily |
| **Multi-Parola** | Wordle Spice | Solve `2×` (Dordle), `4×` (Quordle), or `8×` (Octordle) boards simultaneously with a quadrant-colored keyboard | `7 / 9 / 13` tries |
| **Assurdle** *(Absurdle)* | Wordle Spice | Adversarial engine keeping the largest candidate pool alive after every guess | Unlimited tries |
| **Bugiardle** *(Fibble)* | Wordle Spice | Exactly one color clue per row is a lie; free opener + interactive `?` / `✓` tile markers | `8` tries + lie reveal |
| **Contrario** *(Antiwordle)* | Wordle Spice | Survive as long as possible without guessing the hidden word (grays locked, yellows/greens enforced) | Survival score |
| **Cialda** *(Waffle)* | Wordle Spice | Six intersecting 5-letter Italian words scrambled on a 5×5 waffle grid | `15` swaps · 1–5 stars |
| **Calcolando** *(Nerdle)* | Wordle Spice | Guess the valid 8-symbol arithmetic equation respecting operator precedence | `6` tries · Infinite / Daily |

## Highlights

- **Authentic Material You Dark-First UI**: Launches in **Cacao Notturno** (`#141310`) with **Google Sans** & **Google Sans Flex**, 4 switchable 3-wedge dynamic palettes (*Sfondo e Stile* bottom sheet), optional **High Contrast** mode (Orange/Blue), and subtle WebAudio tactile cues.
- **Verified Italian Dictionary (`126,199` words)**: Built by expanding `/usr/share/hunspell/it_IT.dic` & `.aff` via Python (`scripts/generate_italian_data.py`), yielding **2,103** (4-let), **6,428** (5-let), **15,209** (6-let), **35,503** (7-let), and **66,956** (8-let) valid words plus **5,546** curated everyday target lemmas.
- **Rich Curated Theme Databases**:
  - **90 Ladder themes** (`4 → 5 → 6 → 7 → 8` exact lengths, emoji, hint, and flexible free-text aliases).
  - **60 Snake themes** (`6×6` and `5×6` exact cell tiling via backbite Hamiltonian path generation with zero wasted cells).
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
│   ├── components/              # AppShell, HomeHub, Keyboard, M3Shapes, Modal, Toast, Confetti
│   ├── data/
│   │   ├── dictionary.json      # 126,199 expanded Italian words (4–8 letters)
│   │   ├── dictionary.ts        # Normalization & fast Set lookup helpers
│   │   ├── commonWords.ts       # 5,546 filtered everyday Italian target words
│   │   ├── ladderThemes.ts      # 90 curated themes for Scaletta Misteriosa
│   │   └── snakeThemes.ts       # 60 curated themes for Serpente di Lettere
│   ├── games/                   # All 10 playable React game views
│   ├── styles/                  # M3 tonal theme tokens (theme.css) & layout (global.css)
│   ├── types/                   # Shared TypeScript interfaces
│   └── utils/                   # Pure engines (wordle, absurdle, nerdle, waffle, snake, storage, sound)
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
# Expand & validate dictionary, 90 Ladder themes, 60 Snake themes & common words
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
