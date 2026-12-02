import { useRef, useState, type DragEvent, type PointerEvent } from 'react';
import { Cpu, Ghost, Layers, Link2, PackageCheck, Sparkles, Workflow, X } from 'lucide-react';
import type { CanvasNode, NodeEdge, NodeType, ThemeMode } from '../types/necrospec';

interface FrankenCanvasProps {
  nodes: CanvasNode[];
  edges: NodeEdge[];
  selectedNodeId: string | null;
  linkingFromId: string | null;
  isReanimating: boolean;
  themeMode: ThemeMode;
  onSelectNode: (id: string) => void;
  onMoveNode: (id: string, x: number, y: number) => void;
  onDeleteNode: (id: string) => void;
  onDropNewNode: (type: NodeType, x: number, y: number) => void;
  onPortClick: (nodeId: string, port: 'in' | 'out') => void;
  onDeleteEdge: (edgeId: string) => void;
  onAutoWire: () => void;
}

const NODE_WIDTH = 204;
const NODE_HEIGHT = 112;

const NODE_META: Record<
  NodeType,
  {
    badge: string;
    Icon: typeof Sparkles;
    accentColor: string;
    glowClass: string;
    iconColor: string;
  }
> = {
  spark: {
    badge: 'Spark',
    Icon: Sparkles,
    accentColor: '#10B981',
    glowClass: 'border-emerald-500/60 dark:shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)]',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  splice: {
    badge: 'Splice',
    Icon: Cpu,
    accentColor: '#8B5CF6',
    glowClass: 'border-violet-500/60 dark:shadow-[0_0_24px_-6px_rgba(139,92,246,0.5)]',
    iconColor: 'text-violet-600 dark:text-violet-400',
  },
  flesh: {
    badge: 'Flesh',
    Icon: Layers,
    accentColor: '#F59E0B',
    glowClass: 'border-amber-500/60 dark:shadow-[0_0_24px_-6px_rgba(245,158,11,0.45)]',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  reanimate: {
    badge: 'Reanimate',
    Icon: PackageCheck,
    accentColor: '#38BDF8',
    glowClass: 'border-sky-500/60 dark:shadow-[0_0_24px_-6px_rgba(56,189,248,0.45)]',
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
};

function getNodePreviewLine(node: CanvasNode): string {
  switch (node.type) {
    case 'spark':
      return node.data.title || 'Untitled spark';
    case 'splice':
      return `${node.data.stateVars.length} state vars · ${node.data.dataFlow}`;
    case 'flesh':
      return `${node.data.layout} · ${node.data.accent}`;
    case 'reanimate':
      return `${node.data.target} · ${node.data.exportFileName}`;
  }
}

export function FrankenCanvas({
  nodes,
  edges,
  selectedNodeId,
  linkingFromId,
  isReanimating,
  themeMode,
  onSelectNode,
  onMoveNode,
  onDeleteNode,
  onDropNewNode,
  onPortClick,
  onDeleteEdge,
  onAutoWire,
}: FrankenCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>, node: CanvasNode) => {
    const target = event.target as HTMLElement;
    if (target.closest('button')) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    onSelectNode(node.id);
    setDragState({
      id: node.id,
      offsetX: event.clientX - rect.left - node.x,
      offsetY: event.clientY - rect.top - node.y,
    });
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragState || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nextX = Math.max(12, Math.min(rect.width - NODE_WIDTH - 12, event.clientX - rect.left - dragState.offsetX));
    const nextY = Math.max(12, Math.min(rect.height - NODE_HEIGHT - 12, event.clientY - rect.top - dragState.offsetY));
    onMoveNode(dragState.id, Math.round(nextX), Math.round(nextY));
  };

  const handlePointerUp = () => {
    setDragState(null);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (event.dataTransfer.types.includes('application/necrospec-node')) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      setIsDragOver(true);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const nodeType = event.dataTransfer.getData('application/necrospec-node') as NodeType;
    if (!nodeType || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(16, Math.min(rect.width - NODE_WIDTH - 16, event.clientX - rect.left - NODE_WIDTH / 2));
    const y = Math.max(16, Math.min(rect.height - NODE_HEIGHT - 16, event.clientY - rect.top - NODE_HEIGHT / 2));
    onDropNewNode(nodeType, Math.round(x), Math.round(y));
  };

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const stageMinWidth = Math.max(
    990,
    ...nodes.map((n) => n.x + NODE_WIDTH + 48)
  );
  const stageMinHeight = Math.max(
    310,
    ...nodes.map((n) => n.y + NODE_HEIGHT + 40)
  );

  return (
    <div
      className={`relative flex-1 min-h-[320px] overflow-auto ${
        themeMode === 'franken-lab' ? 'bg-franken-grid' : 'bg-blueprint-grid'
      } ${isDragOver ? 'ring-2 ring-inset ring-emerald-500/60' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ minWidth: `${stageMinWidth}px`, minHeight: `${stageMinHeight}px` }}
        className="relative w-full h-full select-none"
      >
        {/* SVG Nerve Connectors */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id="nerveGradDark" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="nerveGradLight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>

          {edges.map((edge) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const startX = fromNode.x + NODE_WIDTH;
            const startY = fromNode.y + NODE_HEIGHT / 2;
            const endX = toNode.x;
            const endY = toNode.y + NODE_HEIGHT / 2;
            const dx = Math.max(48, Math.abs(endX - startX) * 0.52);

            const pathD = `M ${startX} ${startY} C ${startX + dx} ${startY}, ${endX - dx} ${endY}, ${endX} ${endY}`;
            const gradId = themeMode === 'franken-lab' ? 'url(#nerveGradDark)' : 'url(#nerveGradLight)';

            return (
              <g key={edge.id} className="pointer-events-auto cursor-pointer" onClick={() => onDeleteEdge(edge.id)}>
                {/* Wide invisible hit target to unlink */}
                <path d={pathD} fill="none" stroke="transparent" strokeWidth="14">
                  <title>Click nerve connector to unlink</title>
                </path>
                {/* Base wire */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={themeMode === 'franken-lab' ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.18)'}
                  strokeWidth="2"
                />
                {/* Continuous subtle nerve pulse */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={gradId}
                  strokeWidth="2"
                  strokeOpacity={themeMode === 'franken-lab' ? '0.85' : '0.75'}
                  className="animate-nerve-flow"
                />
                {/* High-voltage surge on Stitch & Reanimate */}
                {isReanimating && (
                  <>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      className="animate-nerve-surge"
                    />
                    <circle r="4" fill="#34D399">
                      <animateMotion dur="0.55s" repeatCount="1" path={pathD} />
                    </circle>
                  </>
                )}
              </g>
            );
          })}
        </svg>

        {/* Empty State */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <Ghost className="w-8 h-8 text-emerald-500/80 mb-2" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No organs on the operating table yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
              Click or drag a Spark, Splice, Flesh, or Reanimate node from the left palette to start stitching.
            </p>
          </div>
        )}

        {/* Disconnected Spine Helper */}
        {nodes.length > 1 && edges.length === 0 && (
          <div className="absolute top-3 left-3 z-20 flex items-center gap-3 px-3.5 py-2 rounded-lg border border-amber-500/40 bg-white/95 dark:bg-[#141826]/95 text-xs shadow-sm">
            <Ghost className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span className="text-slate-700 dark:text-slate-200">
              These nodes have no nerves connected yet.
            </span>
            <button
              type="button"
              onClick={onAutoWire}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold whitespace-nowrap"
            >
              <Workflow className="w-3 h-3" aria-hidden="true" />
              Auto-Wire
            </button>
          </div>
        )}

        {/* Draggable Nodes */}
        {nodes.map((node) => {
          const meta = NODE_META[node.type];
          const Icon = meta.Icon;
          const isSelected = node.id === selectedNodeId;
          const isLinkingSource = node.id === linkingFromId;
          const inCount = edges.filter((e) => e.to === node.id).length;
          const outCount = edges.filter((e) => e.from === node.id).length;

          return (
            <div
              key={node.id}
              role="button"
              tabIndex={0}
              onPointerDown={(e) => handlePointerDown(e, node)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectNode(node.id);
                } else if (e.key === 'Delete' || e.key === 'Backspace') {
                  e.preventDefault();
                  onDeleteNode(node.id);
                }
              }}
              style={{
                transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
                width: `${NODE_WIDTH}px`,
                height: `${NODE_HEIGHT}px`,
              }}
              className={`absolute top-0 left-0 touch-none rounded-xl border p-3.5 flex flex-col justify-between transition-shadow cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isSelected
                  ? `bg-white dark:bg-[#141826] ${meta.glowClass}`
                  : 'bg-white/95 dark:bg-[#11131C]/95 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
              }`}
            >
              {/* Input Port (Left) */}
              <button
                type="button"
                aria-label={`Connect input to ${node.label}`}
                title={linkingFromId ? 'Click to complete nerve link' : 'Input port'}
                onClick={(e) => {
                  e.stopPropagation();
                  onPortClick(node.id, 'in');
                }}
                className={`absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 transition-transform hover:scale-125 ${
                  linkingFromId && linkingFromId !== node.id
                    ? 'bg-emerald-500 border-white dark:border-slate-950 scale-110'
                    : 'bg-white dark:bg-[#11131C] border-slate-300 dark:border-slate-600'
                }`}
              />

              {/* Output Port (Right) */}
              <button
                type="button"
                aria-label={`Start nerve link from ${node.label}`}
                title="Click to link output to another node"
                onClick={(e) => {
                  e.stopPropagation();
                  onPortClick(node.id, 'out');
                }}
                className={`absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-transform hover:scale-125 ${
                  isLinkingSource
                    ? 'bg-violet-500 border-white dark:border-slate-950 scale-125'
                    : 'bg-white dark:bg-[#11131C] border-slate-400 dark:border-slate-500'
                }`}
              >
                <Link2 className="w-2 h-2 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              </button>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Icon className={`w-3.5 h-3.5 ${meta.iconColor}`} aria-hidden="true" />
                  {meta.badge}
                </span>

                <button
                  type="button"
                  aria-label={`Delete ${node.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteNode(node.id);
                  }}
                  className="p-0.5 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {node.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {getNodePreviewLine(node)}
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                <span>
                  x:{node.x} · y:{node.y}
                </span>
                <span className={inCount + outCount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}>
                  {inCount + outCount > 0 ? `${inCount}in·${outCount}out` : 'unwired'}
                </span>
              </div>
            </div>
          );
        })}

        {/* Subtle helper hint */}
        {linkingFromId && (
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-slate-900/90 dark:bg-slate-800 text-white text-xs">
            Click a target node&apos;s left port to attach nerve connector
          </div>
        )}
      </div>
    </div>
  );
}
