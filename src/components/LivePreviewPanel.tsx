import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Code2,
  Copy,
  Download,
  FileArchive,
  GitBranch,
  Maximize2,
  Monitor,
  Play,
  RotateCw,
  Smartphone,
  X,
  Zap,
} from 'lucide-react';
import type { CanvasNode, NodeEdge, SynthesizedBundle } from '../types/necrospec';
import { downloadProjectZip, downloadStandaloneHtml } from '../utils/exportProject';

export type PreviewTab = 'sandbox' | 'code' | 'architecture';

interface LivePreviewPanelProps {
  bundle: SynthesizedBundle;
  nodes: CanvasNode[];
  edges: NodeEdge[];
  activeTab: PreviewTab;
  onTabChange: (tab: PreviewTab) => void;
  onReanimate: () => void;
  onFallbackBuiltin: () => void;
  isReanimating: boolean;
  errorMessage: string | null;
}

function highlightCodeLine(line: string): ReactNode {
  const tokenRegex =
    /(\/\/.*$|'[^']*'|"[^"]*"|`[^`]*`|\b(?:import|from|export|function|const|let|type|interface|return|if|else|useState|useEffect|useMemo|true|false|null|undefined)\b|<\/?[A-Za-z0-9-]+|\b\d+(?:\.\d+)?\b)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = 'text-slate-700 dark:text-slate-200';
    if (token.startsWith('//')) {
      cls = 'text-slate-400 dark:text-slate-500 italic';
    } else if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
      cls = 'text-emerald-700 dark:text-emerald-400';
    } else if (token.startsWith('<')) {
      cls = 'text-sky-700 dark:text-sky-400';
    } else if (/^\d/.test(token)) {
      cls = 'text-amber-700 dark:text-amber-400';
    } else {
      cls = 'text-violet-700 dark:text-violet-400 font-medium';
    }
    parts.push(
      <span key={idx++} className={cls}>
        {token}
      </span>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts.length > 0 ? parts : ' ';
}

export function LivePreviewPanel({
  bundle,
  nodes,
  edges,
  activeTab,
  onTabChange,
  onReanimate,
  onFallbackBuiltin,
  isReanimating,
  errorMessage,
}: LivePreviewPanelProps) {
  const [codeFormat, setCodeFormat] = useState<'html' | 'react'>('react');
  const [copied, setCopied] = useState(false);
  const [sandboxKey, setSandboxKey] = useState(0);
  const [zipBusy, setZipBusy] = useState(false);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const displayedCode = codeFormat === 'html' ? bundle.html : bundle.reactCode;
  const codeLines = displayedCode.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadZip = async () => {
    setZipBusy(true);
    try {
      await downloadProjectZip(bundle, nodes, edges);
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <aside
      aria-label="Live Reanimation and Preview"
      className="w-full lg:w-[460px] xl:w-[520px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D0F17] flex flex-col min-h-[420px]"
    >
      {/* Top Panel Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Preview Modes"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#141724]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sandbox'}
            onClick={() => onTabChange('sandbox')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'sandbox'
                ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Play className="w-3 h-3" aria-hidden="true" />
            Live Sandbox
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'code'}
            onClick={() => onTabChange('code')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'code'
                ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Code2 className="w-3 h-3" aria-hidden="true" />
            Generated Code
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'architecture'}
            onClick={() => onTabChange('architecture')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'architecture'
                ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <GitBranch className="w-3 h-3" aria-hidden="true" />
            Architecture
          </button>
        </div>

        <button
          type="button"
          onClick={onReanimate}
          disabled={isReanimating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 transition-colors disabled:opacity-60"
        >
          <Zap className="w-3 h-3" aria-hidden="true" />
          Reanimate
        </button>
      </div>

      {/* Optional Error Banner */}
      {errorMessage && (
        <div className="mx-4 mt-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onFallbackBuiltin}
            className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-semibold whitespace-nowrap shrink-0 hover:bg-amber-400 transition-colors"
          >
            Run Built-in
          </button>
        </div>
      )}

      {/* TAB 1: LIVE SANDBOX */}
      {activeTab === 'sandbox' && (
        <div className="flex-1 flex flex-col p-4 gap-3 min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate max-w-[210px] sm:max-w-[260px]">
              {bundle.recipeTitle} · {bundle.engine === 'gemini' ? 'Gemini AI' : 'Built-in'} ·{' '}
              <span className="font-mono tabular-nums">{bundle.generatedAt}</span>
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <div
                role="group"
                aria-label="Sandbox Viewport Size"
                className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-slate-100 dark:bg-[#141724]"
              >
                <button
                  type="button"
                  onClick={() => setViewportMode('desktop')}
                  aria-label="Desktop preview width"
                  title="Desktop preview"
                  className={`p-1 rounded transition-colors ${
                    viewportMode === 'desktop'
                      ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('mobile')}
                  aria-label="Mobile 375px preview width"
                  title="Mobile (375px) preview"
                  className={`p-1 rounded transition-colors ${
                    viewportMode === 'mobile'
                      ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSandboxKey((k) => k + 1)}
                aria-label="Reload sandbox iframe"
                title="Reload Frame"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
              >
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Reload</span>
              </button>

              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                aria-label="Open fullscreen sandbox"
                title="Expand Fullscreen"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Expand</span>
              </button>
            </div>
          </div>

          <div className="relative flex-1 min-h-[460px] lg:min-h-[360px] rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden bg-slate-100 dark:bg-[#090A0F] flex justify-center">
            {isReanimating && (
              <div className="absolute inset-0 z-10 bg-slate-950/55 backdrop-blur-[1px] flex items-center justify-center">
                <div className="px-4 py-2 rounded-lg bg-slate-900 border border-emerald-500/40 text-xs font-semibold text-emerald-300 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 animate-pulse" aria-hidden="true" />
                  Stitching nodes into live runtime...
                </div>
              </div>
            )}
            <div
              className={`h-full transition-all duration-200 ${
                viewportMode === 'mobile'
                  ? 'w-[375px] max-w-full border-x border-slate-300 dark:border-white/15 shadow-lg'
                  : 'w-full'
              }`}
            >
              <iframe
                key={`${sandboxKey}-${viewportMode}`}
                title="NecroSpec Live Sandbox"
                srcDoc={bundle.html}
                sandbox="allow-scripts"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GENERATED CODE */}
      {activeTab === 'code' && (
        <div className="flex-1 flex flex-col p-4 gap-3 min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#141724]">
              <button
                type="button"
                onClick={() => setCodeFormat('react')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                  codeFormat === 'react'
                    ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                React 19 TSX
              </button>
              <button
                type="button"
                onClick={() => setCodeFormat('html')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                  codeFormat === 'html'
                    ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                HTML Bundle
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy Code'}
              </button>

              <button
                type="button"
                onClick={() => downloadStandaloneHtml(bundle)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                .html
              </button>

              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={zipBusy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-violet-600 hover:bg-violet-500 text-white whitespace-nowrap disabled:opacity-60"
              >
                <FileArchive className="w-3.5 h-3.5" aria-hidden="true" />
                {zipBusy ? 'Packing...' : 'Download .zip'}
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-[340px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0F] overflow-auto p-3 font-mono text-[11.5px] leading-relaxed">
            <table className="w-full border-collapse">
              <tbody>
                {codeLines.map((line, index) => (
                  <tr key={index}>
                    <td className="select-none pr-3 text-right text-slate-400 dark:text-slate-600 tabular-nums align-top w-8">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre text-slate-800 dark:text-slate-200">
                      {highlightCodeLine(line)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ARCHITECTURE GRAPH SUMMARY */}
      {activeTab === 'architecture' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#121521] p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Nodes Fused</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {bundle.summary.totalNodes}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#121521] p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Active Nerves</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {bundle.summary.totalEdges}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#121521] p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">State Keys</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {bundle.summary.stateKeys.length}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Synthesis Pipeline Chain
            </h3>
            {bundle.summary.stages.map((stage, idx) => (
              <div key={stage.nodeId}>
                <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#121521] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      0{idx + 1}. {stage.label}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {stage.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {stage.summary}
                  </p>
                  <div className="mt-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {stage.bindings.join(' · ')}
                  </div>
                </div>
                {idx < bundle.summary.stages.length - 1 && (
                  <div className="flex justify-center py-1 text-slate-400">
                    <ArrowRight className="w-3.5 h-3.5 rotate-90" aria-hidden="true" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-white/10">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Fusion Highlights
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {bundle.highlights.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {fullscreenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Live Sandbox"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs p-4 sm:p-6 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-[#0D0F17] px-4 py-2.5 text-slate-100">
            <div className="min-w-0">
              <div className="text-sm font-bold font-display truncate">{bundle.recipeTitle}</div>
              <div className="text-[11px] text-slate-400">
                Live Fullscreen Runtime · {bundle.engine === 'gemini' ? 'Gemini AI' : 'Built-in Engine'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Exit Fullscreen
            </button>
          </div>
          <div className="flex-1 rounded-xl border border-white/15 overflow-hidden bg-[#090A0F]">
            <iframe
              title="NecroSpec Fullscreen Sandbox"
              srcDoc={bundle.html}
              sandbox="allow-scripts"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </aside>
  );
}
