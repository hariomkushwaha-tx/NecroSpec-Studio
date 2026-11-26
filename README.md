# NecroSpec Studio

Visual node-based AI workflow and code synthesis workbench built for **Kiroween 2026** (**Frankenstein** + **Costume Contest**).

## Overview

Instead of a text-only prompt box, **NecroSpec Studio** lets you wire modular architecture nodes on an interactive canvas and reanimate them into live, runnable web components:

1. **Spark Node**: Define component intent or pick from 4 instant recipes (*Crypto Pulse Widget*, *Retro Terminal Tasker*, *AI Neural Calculator*, *Tesla Beat Sequencer*).
2. **Splice Node**: Configure reactive state variables, data flow strategy (`reactive-local`, `simulated-stream`, `persistent-storage`), and interactive rules.
3. **Flesh Node**: Customize layout structure (`split-instrument`, `bento-grid`, `terminal-console`), accent palette, motion profile, and density.
4. **Reanimate Node**: Compile connected nodes into standalone HTML + Tailwind CSS and modular React 19 + TypeScript code.

## Key Features

- **Interactive Franken-Node Canvas**: Click or drag-and-drop nodes from the palette, reposition nodes freely, link ports manually or via **Auto-Wire**, and trigger animated SVG nerve connectors.
- **Dual Synthesis Engine**: Works immediately offline via the built-in deterministic synthesis compiler, with optional server-side **Gemini AI** synthesis (`/api/reanimate`) when `GEMINI_API_KEY` is configured.
- **Live Sandbox & Export**: Test synthesized components inside a sandboxed `iframe`, inspect syntax-highlighted HTML/React code, copy snippets, or export a complete `.zip` project bundle.
- **Dual Theme Mode**: Switch instantaneously between **Franken-Lab** (obsidian `#090A0F` with bio-emerald and spectral violet accents) and **Clean Blueprint** schematic mode.
- **Web Audio Feedback**: Optional synthesized electric spark cue when running **Stitch & Reanimate**.

## Kiro Integration (`.kiro/`)

- `.kiro/specs/necrospec-core.md` — Core functional specification for the node graph, synthesis engine, dual theme system, and exporter.
- `.kiro/steering/architecture-and-ui.md` — Modular React 19 + TypeScript conventions and UI design rules.
- `.kiro/hooks/verify-build.json` — Agent hook running `npm run lint && npm run build` when core files or specs change.

## Local Development

```bash
npm install
npm run dev
```

For production verification:

```bash
npm run lint
npm run build
```

## License

Released under the [MIT License](./LICENSE).
