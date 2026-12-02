# NecroSpec Studio — Core Functional Specification

## 1. Overview
NecroSpec Studio is a visual, node-based AI workflow and code synthesis workbench built for Kiroween 2026 (Frankenstein + Costume Contest). Users visually stitch together modular architecture nodes on an interactive canvas to synthesize, preview, and export live, runnable web components.

## 2. Node Taxonomy & Graph Semantics
The Franken-Node canvas supports four primary node archetypes wired left-to-right along a directed acyclic workflow:

1. **Spark Node (`spark`) — Idea & Goal**
   - Captures the user's natural-language component intent and title.
   - Provides four instant preset recipes:
     - *Crypto Pulse Widget*: Real-time multi-asset ticker with live simulated orderbook delta & sparkline.
     - *Retro Terminal Tasker*: Command-driven developer task queue with keyboard-first CLI input and completion metrics.
     - *AI Neural Calculator*: Interactive tensor/perceptron weight & activation visualizer with live forward-pass computation.
     - *Tesla Beat Sequencer*: Kiroween 2026 signature Web Audio 8-step haunted synthesizer with adjustable BPM, waveform selector, and live step grid.
2. **Splice Node (`splice`) — Logic & State**
   - Configures reactive state variables, data flow mode (`Reactive Local`, `Simulated Stream`, `Persistent Storage`), and interactive business rules.
3. **Flesh Node (`flesh`) — UI & Styling**
   - Defines layout structure (`Bento Grid`, `Terminal Console`, `Split Instrument`), accent palette (`Bio-Emerald`, `Spectral Violet`, `Amber Volt`, `Slate Minimal`), motion profile, and responsive Tailwind CSS configuration.
4. **Reanimate Node (`reanimate`) — Bundle & Output**
   - Merges upstream Spark, Splice, and Flesh nodes into executable standalone HTML/Tailwind and modular React 19 + TypeScript code.

## 3. Canvas & Nerve Connector Engine
- **Direct Manipulation**: Nodes support pointer-based drag repositioning on the canvas, click-to-select inspection, keyboard `Delete`/`Backspace` removal, click-or-drop creation from `NodePalette`, one-click **Auto-Wire** alignment, **Mutate** skin cycling, **Undo** history, and URL hash **Share** links (`#spec=...`).
- **SVG Nerve Connectors**: Cubic Bezier SVG paths link sequential workflow nodes from output port to input port with live `in · out` port telemetry.
- **Reanimation Pulse & Audio Arc**: Triggering **Stitch & Reanimate** dispatches an animated electrical surge and traveling particle along every active edge (plus optional synthesized Web Audio spark feedback) before updating the live sandbox and generated code artifacts.

## 4. Synthesis Engine (Dual-Mode)
- **Built-in Deterministic Engine**: Instant, zero-dependency compiler that topologically traverses the DAG and fuses **all** connected Spark, Splice, Flesh, and Reanimate nodes (supporting multi-Spark Chimera fusions, merged state variables, `localStorage` persistence, and simulated streams) to generate bespoke interactive HTML + React TypeScript bundles.
- **Optional Server-Side Gemini Engine**: When `GEMINI_API_KEY` is configured in the server environment, `POST /api/reanimate` invokes `@google/genai` (`gemini-4-hydrogen`) to synthesize custom interactive components from the serialized node graph.

## 5. Live Reanimation & Export Panel
- **Live Sandbox Tab**: Renders the stitched interactive application inside a sandboxed `<iframe>` with **Desktop / Mobile (375px)** responsive viewport toggles and a **Fullscreen Expand** modal.
- **Generated Code Tab**: Displays syntax-highlighted source with format toggle (HTML vs React TSX), one-click **Copy Code**, **Download HTML**, and **Download Project (.zip)** producing a complete runnable Vite + React 19 + TypeScript + `.kiro/` specification bundle.
- **Architecture Graph Tab**: Renders a structured node-fusion summary tracing Spark -> Splice -> Flesh -> Reanimate bindings and state dependencies.
- **Kiro Spec & Hook Inspector**: Displays `.kiro/` specs, steering docs, hooks, live generated component spec markdown, and runs a 6-point DAG validation check.

## 6. Dual Theme Switcher
- **Franken-Lab Mode (Default)**: Deep obsidian canvas (`#090A0F`), structural charcoal surfaces (`#11131C`), bio-electric emerald (`#10B981`) and spectral violet (`#8B5CF6`) accents, subtle lab grid, and energized node borders.
- **Clean Blueprint Mode**: High-contrast technical schematic light/slate theme (`#F8FAFC` canvas, `#FFFFFF` panels, `#E2E8F0` grid lines) for rapid visual comparison.
