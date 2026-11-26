# NecroSpec Studio — Architecture & UI Steering Rules

## 1. Codebase Architecture
- **Framework**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React icons.
- **Modular Component Boundaries**:
  - `src/components/TopBar.tsx`: Strict three-zone header (Brand wordmark, single-line section links, primary `Stitch & Reanimate` action).
  - `src/components/NodePalette.tsx`: Left sidebar palette supporting click-to-add and drag-and-drop node creation.
  - `src/components/FrankenCanvas.tsx`: Interactive node workspace with pointer dragging, drop target handling, and animated SVG nerve connectors.
  - `src/components/NodeInspector.tsx`: Contextual parameter editor for Spark, Splice, Flesh, and Reanimate nodes.
  - `src/components/LivePreviewPanel.tsx`: Sandboxed live iframe runner, syntax-highlighted code viewer, ZIP/HTML exporter, and Architecture Graph summary.
- **Synthesis Engine**:
  - `src/engine/synthesizer.ts`: Deterministic node-graph compiler producing both standalone interactive HTML and clean React 19 TypeScript component source.
  - `src/engine/presets.ts`: Pre-wired 4-node demo recipes (*Crypto Pulse Widget*, *Retro Terminal Tasker*, *AI Neural Calculator*).
  - `server.ts`: Express + Vite dev/prod server providing `/api/health` and optional `/api/reanimate` Gemini synthesis without exposing API keys to the browser.

## 2. Visual & Design Conventions
- **Typography**: `Bricolage Grotesque` (display & headings), `Plus Jakarta Sans` (UI controls & prose), `JetBrains Mono` (code & tabular numerals).
- **Dual-Theme Discipline**:
  - Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));` drives `.dark` class toggling on `document.documentElement`.
  - Every surface, border, and text token provides paired light (`Clean Blueprint`) and dark (`Franken-Lab`) classes with zero `!important` hacks.
- **Clean UI Discipline**:
  - Single-line buttons and tabs (`whitespace-nowrap shrink-0`).
  - No static pill clutter, no decorative pulsing dots on headings, and no thick left accent borders.
  - All numeric counters and coordinates use `tabular-nums`.

## 3. Zero-Friction Demo Guarantee
- Initial page load mounts a complete, pre-wired 4-node workflow (*Crypto Pulse Widget*) and immediately compiles its initial live preview so judges can inspect or click **Stitch & Reanimate** within 5 seconds.
