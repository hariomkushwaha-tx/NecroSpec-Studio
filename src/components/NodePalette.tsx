import type { DragEvent } from 'react';
import { Cpu, Layers, PackageCheck, Plus, Sparkles } from 'lucide-react';
import type { NodeType } from '../types/necrospec';

interface NodePaletteProps {
  onAddNode: (type: NodeType) => void;
  nodeCount: number;
  edgeCount: number;
}

const NODE_ARCHETYPES: Array<{
  type: NodeType;
  title: string;
  role: string;
  accentText: string;
  accentBorder: string;
  Icon: typeof Sparkles;
}> = [
  {
    type: 'spark',
    title: 'Spark Node',
    role: 'Idea, prompt & recipe seed',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBorder: 'hover:border-emerald-500/50',
    Icon: Sparkles,
  },
  {
    type: 'splice',
    title: 'Splice Node',
    role: 'State variables & data flow',
    accentText: 'text-violet-600 dark:text-violet-400',
    accentBorder: 'hover:border-violet-500/50',
    Icon: Cpu,
  },
  {
    type: 'flesh',
    title: 'Flesh Node',
    role: 'Layout, palette & motion',
    accentText: 'text-amber-600 dark:text-amber-400',
    accentBorder: 'hover:border-amber-500/50',
    Icon: Layers,
  },
  {
    type: 'reanimate',
    title: 'Reanimate Node',
    role: 'Bundle target & export rules',
    accentText: 'text-sky-600 dark:text-sky-400',
    accentBorder: 'hover:border-sky-500/50',
    Icon: PackageCheck,
  },
];

export function NodePalette({ onAddNode, nodeCount, edgeCount }: NodePaletteProps) {
  const handleDragStart = (event: DragEvent<HTMLButtonElement>, type: NodeType) => {
    event.dataTransfer.setData('application/necrospec-node', type);
    event.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside
      aria-label="Node Palette"
      className="w-full lg:w-[232px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D0F17] p-4 flex flex-col justify-between gap-4"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100 tracking-wide">
            Node Palette
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Click or drag
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          {NODE_ARCHETYPES.map(({ type, title, role, accentText, accentBorder, Icon }) => (
            <button
              key={type}
              type="button"
              draggable
              onDragStart={(e) => handleDragStart(e, type)}
              onClick={() => onAddNode(type)}
              className={`group w-full text-left rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#121521] px-3 py-2.5 transition-colors ${accentBorder} hover:bg-slate-100 dark:hover:bg-[#161A29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-grab active:cursor-grabbing`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${accentText}`} aria-hidden="true" />
                  {title}
                </span>
                <Plus
                  className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {role}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span className="tabular-nums">{nodeCount} nodes</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{edgeCount} nerves</span>
      </div>
    </aside>
  );
}
