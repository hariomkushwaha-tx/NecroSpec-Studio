import { ArrowRight, Ghost, X } from 'lucide-react';

interface LabGuidePopoverProps {
  open: boolean;
  onClose: () => void;
  onQuickReanimate: () => void;
  onOpenSpecs: () => void;
}

export function LabGuidePopover({
  open,
  onClose,
  onQuickReanimate,
  onOpenSpecs,
}: LabGuidePopoverProps) {
  if (!open) return null;

  return (
    <div
      role="region"
      aria-label="Interactive Lab Guide"
      className="fixed bottom-4 right-4 z-40 w-[340px] max-w-[calc(100vw-2rem)] rounded-xl border border-emerald-500/40 bg-white dark:bg-[#11131C] p-4 shadow-xl text-slate-900 dark:text-slate-100"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Ghost className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xs font-bold font-display">Lab Ghost Guide</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              3-step quick tour
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Lab Guide"
          className="p-1 rounded-md text-slate-400 hover:text-slate-800 dark:hover:text-slate-100"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <ol className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
        <li>
          <span className="font-semibold text-slate-900 dark:text-slate-100">1. Edit or pick a recipe:</span>{' '}
          Click any node on the canvas to tweak its idea, state, or visual skin.
        </li>
        <li>
          <span className="font-semibold text-slate-900 dark:text-slate-100">2. Stitch &amp; Reanimate:</span>{' '}
          Send an electric pulse down the nerve wires to compile the live sandbox.
        </li>
        <li>
          <span className="font-semibold text-slate-900 dark:text-slate-100">3. Inspect Specs &amp; Export:</span>{' '}
          Check <code className="font-mono text-emerald-600 dark:text-emerald-400">.kiro/</code> hook checks or download a standalone <code className="font-mono">.zip</code>.
        </li>
      </ol>

      <div className="mt-3.5 pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            onOpenSpecs();
            onClose();
          }}
          className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap"
        >
          Inspect .kiro Specs
        </button>
        <button
          type="button"
          onClick={() => {
            onQuickReanimate();
            onClose();
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white whitespace-nowrap"
        >
          Pulse Now
          <ArrowRight className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
