import { X } from 'lucide-react';

interface SpecModalProps {
  open: boolean;
  onClose: () => void;
}

export function SpecModal({ open, onClose }: SpecModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11131C] p-6 text-slate-900 dark:text-slate-100 shadow-xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <h2 id="spec-modal-title" className="font-display text-lg font-bold">
            Kiro Specification &amp; Steering Registry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close specification modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              .kiro/specs/necrospec-core.md
            </h3>
            <p className="mt-1">
              Defines the four-stage Franken-Node workflow (Spark -&gt; Splice -&gt; Flesh -&gt; Reanimate),
              animated SVG nerve connectors, dual-mode synthesis engine (deterministic built-in compiler
              plus optional server-side Gemini synthesis), live sandboxed iframe runner, and ZIP exporter.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              .kiro/steering/architecture-and-ui.md
            </h3>
            <p className="mt-1">
              Enforces modular React 19 + TypeScript component boundaries, Bricolage Grotesque + Plus
              Jakarta Sans + JetBrains Mono typography, Tailwind v4 explicit dark variant pairing for
              Franken-Lab and Clean Blueprint modes, and zero-friction 5-second demo hydration.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              .kiro/hooks/verify-build.json
            </h3>
            <p className="mt-1">
              Watches spec updates, synthesis modules, and UI components to run{' '}
              <code className="font-mono text-emerald-600 dark:text-emerald-400">
                npm run lint &amp;&amp; npm run build
              </code>{' '}
              for continuous build integrity.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-white/10">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Kiroween 2026 Submission · Frankenstein + Costume Contest
            </h3>
            <p className="mt-1">
              Includes root MIT <code className="font-mono">LICENSE</code>, visible{' '}
              <code className="font-mono">.kiro/</code> specification/steering/hook artifacts,
              4 pre-wired live recipes including the Web Audio Tesla Beat Sequencer, dual
              Franken-Lab / Clean Blueprint themes, and standalone ZIP project export.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
