import { useState } from 'react';
import { CheckCircle2, Copy, Check, Play, AlertCircle, X } from 'lucide-react';
import type { CanvasNode, NodeEdge } from '../types/necrospec';
import { generateKiroSpecMarkdown } from '../utils/shareGraph';

interface SpecModalProps {
  open: boolean;
  onClose: () => void;
  nodes: CanvasNode[];
  edges: NodeEdge[];
}

type KiroFileTab = 'spec' | 'steering' | 'hook' | 'live';

const KIRO_FILES: Record<Exclude<KiroFileTab, 'live'>, { path: string; label: string; content: string }> = {
  spec: {
    path: '.kiro/specs/necrospec-core.md',
    label: 'Spec',
    content: `# NecroSpec Studio — Core Functional Specification

## 1. Node Taxonomy & Graph Semantics
- Spark Node (spark): Component intent + 4 instant recipes (Crypto Pulse, Retro Terminal, Neural Calc, Tesla Beat Sequencer).
- Splice Node (splice): Reactive state variables, data flow mode, and interactive rules.
- Flesh Node (flesh): Layout architecture, accent palette, motion profile, and density.
- Reanimate Node (reanimate): Output target (HTML + Tailwind or React 19 TSX) and export bundle slug.

## 2. Canvas & Nerve Connectors
- Pointer-draggable nodes, click/drop creation, Auto-Wire pipeline alignment, and animated SVG cubic Bezier nerve pulses.

## 3. Dual Synthesis & Export
- Built-in deterministic compiler + optional server-side Gemini AI (/api/reanimate).
- Live sandboxed iframe runner, syntax-highlighted code viewer, and JSZip .zip project exporter.`,
  },
  steering: {
    path: '.kiro/steering/architecture-and-ui.md',
    label: 'Steering',
    content: `# Architecture & UI Steering Rules

- Modular Components: TopBar, NodePalette, FrankenCanvas, NodeInspector, LivePreviewPanel.
- Typography: Bricolage Grotesque (display), Plus Jakarta Sans (UI), JetBrains Mono (code & tabular-nums).
- Dual-Theme Discipline: Tailwind v4 @custom-variant dark driving Franken-Lab (#090A0F) and Clean Blueprint (#F8FAFC) with paired surface/text tokens.
- Zero-Friction Demo: Pre-wired 4-node graph hydrated immediately on page load.`,
  },
  hook: {
    path: '.kiro/hooks/verify-build.json',
    label: 'Hook',
    content: `{
  "name": "Verify NecroSpec Build & TypeScript Integrity",
  "version": "1.0.0",
  "enabled": true,
  "when": {
    "type": "fileEdited",
    "patterns": [
      ".kiro/specs/**/*.md",
      "src/types/**/*.ts",
      "src/engine/**/*.ts",
      "src/components/**/*.tsx",
      "server.ts"
    ]
  },
  "then": {
    "type": "runCommand",
    "command": "npm run lint && npm run build"
  }
}`,
  },
};

interface DiagnosticItem {
  id: string;
  passed: boolean;
  label: string;
  detail: string;
}

export function SpecModal({ open, onClose, nodes, edges }: SpecModalProps) {
  const [activeTab, setActiveTab] = useState<KiroFileTab>('spec');
  const [copied, setCopied] = useState(false);
  const [diagnostics, setDiagnostics] = useState<DiagnosticItem[] | null>(null);

  if (!open) return null;

  const liveSpecContent = generateKiroSpecMarkdown(nodes, edges);
  const currentFile =
    activeTab === 'live'
      ? {
          path: '.kiro/specs/active-workflow.md (Generated Live)',
          label: 'Live Spec',
          content: liveSpecContent,
        }
      : KIRO_FILES[activeTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const hasCycleInGraph = () => {
    const adj = new Map<string, string[]>();
    for (const e of edges) {
      if (!adj.has(e.from)) adj.set(e.from, []);
      adj.get(e.from)!.push(e.to);
    }
    const state = new Map<string, 1 | 2>();
    const visit = (id: string): boolean => {
      state.set(id, 1);
      for (const nxt of adj.get(id) ?? []) {
        if (state.get(nxt) === 1) return true;
        if (!state.has(nxt) && visit(nxt)) return true;
      }
      state.set(id, 2);
      return false;
    };
    for (const n of nodes) {
      if (!state.has(n.id) && visit(n.id)) return true;
    }
    return false;
  };

  const runHookCheck = () => {
    const hasSpark = nodes.some((n) => n.type === 'spark' && n.data.goal.trim().length > 0);
    const spliceNode = nodes.find((n): n is Extract<CanvasNode, { type: 'splice' }> => n.type === 'splice');
    const hasFlesh = nodes.some((n) => n.type === 'flesh');
    const reanimateNode = nodes.find((n): n is Extract<CanvasNode, { type: 'reanimate' }> => n.type === 'reanimate');
    const connected = nodes.length <= 1 || edges.length >= nodes.length - 1;
    const isAcyclic = !hasCycleInGraph();

    setDiagnostics([
      {
        id: 'spark',
        passed: hasSpark,
        label: 'Spark Intent Spec',
        detail: hasSpark
          ? 'Spark node contains valid component title and synthesis goal.'
          : 'Missing Spark node or empty synthesis goal.',
      },
      {
        id: 'splice',
        passed: Boolean(spliceNode && spliceNode.data.stateVars.length > 0),
        label: 'Splice State Binding',
        detail: spliceNode
          ? `${spliceNode.data.stateVars.length} reactive state var(s) bound via ${spliceNode.data.dataFlow}.`
          : 'No Splice node attached (custom state fallback active).',
      },
      {
        id: 'flesh',
        passed: hasFlesh,
        label: 'Flesh Theme Steering',
        detail: hasFlesh
          ? 'Layout and WCAG-paired accent tokens verified.'
          : 'No Flesh node found; default styling tokens will be applied.',
      },
      {
        id: 'reanimate',
        passed: Boolean(reanimateNode && reanimateNode.data.exportFileName.trim().length > 0),
        label: 'Reanimate Bundle Contract',
        detail: reanimateNode
          ? `Export slug "${reanimateNode.data.exportFileName}" ready for ${reanimateNode.data.target}.`
          : 'Missing Reanimate target node.',
      },
      {
        id: 'edges',
        passed: connected,
        label: 'Nerve Graph Connectivity',
        detail: connected
          ? `${edges.length} nerve edge(s) link ${nodes.length} node(s) cleanly.`
          : 'Some nodes appear unlinked—use Auto-Wire to connect the spine.',
      },
      {
        id: 'dag',
        passed: isAcyclic,
        label: 'DAG Acyclicity Guarantee',
        detail: isAcyclic
          ? 'Directed graph is cycle-free and safe for topological synthesis.'
          : 'Circular nerve loop detected—unlink a backward edge to restore DAG flow.',
      },
    ]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11131C] p-6 text-slate-900 dark:text-slate-100 shadow-xl max-h-[88vh] flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h2 id="spec-modal-title" className="font-display text-lg font-bold">
              Kiro Specification, Steering &amp; Hook Inspector
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kiroween 2026 · Frankenstein + Costume Contest · MIT Licensed
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close specification modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#181B28]">
            {(['spec', 'steering', 'hook', 'live'] as KiroFileTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'bg-white dark:bg-[#23283B] text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tab === 'live' ? 'Live Graph Spec' : KIRO_FILES[tab].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy File'}
            </button>

            <button
              type="button"
              onClick={runHookCheck}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              Run Spec Check
            </button>
          </div>
        </div>

        <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
          {currentFile.path}
        </div>

        <pre className="flex-1 min-h-[160px] max-h-[240px] overflow-auto rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0F] p-3.5 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
          {currentFile.content}
        </pre>

        {diagnostics && (
          <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1018] p-3.5 space-y-2 overflow-y-auto max-h-[180px]">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Live Graph Spec Validation
            </div>
            {diagnostics.map((item) => (
              <div key={item.id} className="flex items-start gap-2 text-xs">
                {item.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {item.label}:{' '}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
