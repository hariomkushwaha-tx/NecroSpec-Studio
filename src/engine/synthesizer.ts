import type {
  ArchitectureSummary,
  CanvasNode,
  DataFlowMode,
  FleshAccent,
  FleshLayout,
  FleshMotion,
  NodeEdge,
  RecipeId,
  StateVarDefinition,
  SynthesizedBundle,
  ThemeMode,
} from '../types/necrospec';

interface AccentPalette {
  name: string;
  primaryHex: string;
  secondaryHex: string;
  btnClass: string;
  ringClass: string;
  textAccentClass: string;
  borderAccentClass: string;
  softBgClass: string;
}

const ACCENT_PALETTES: Record<FleshAccent, AccentPalette> = {
  'bio-emerald': {
    name: 'Bio-Emerald',
    primaryHex: '#10B981',
    secondaryHex: '#059669',
    btnClass: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950',
    ringClass: 'focus:ring-emerald-500/40',
    textAccentClass: 'text-emerald-400',
    borderAccentClass: 'border-emerald-500/35',
    softBgClass: 'bg-emerald-500/10',
  },
  'spectral-violet': {
    name: 'Spectral Violet',
    primaryHex: '#8B5CF6',
    secondaryHex: '#7C3AED',
    btnClass: 'bg-violet-500 hover:bg-violet-400 text-white',
    ringClass: 'focus:ring-violet-500/40',
    textAccentClass: 'text-violet-400',
    borderAccentClass: 'border-violet-500/35',
    softBgClass: 'bg-violet-500/10',
  },
  'amber-volt': {
    name: 'Amber Volt',
    primaryHex: '#F59E0B',
    secondaryHex: '#D97706',
    btnClass: 'bg-amber-400 hover:bg-amber-300 text-slate-950',
    ringClass: 'focus:ring-amber-400/40',
    textAccentClass: 'text-amber-400',
    borderAccentClass: 'border-amber-400/35',
    softBgClass: 'bg-amber-400/10',
  },
  'slate-minimal': {
    name: 'Slate Minimal',
    primaryHex: '#38BDF8',
    secondaryHex: '#0284C7',
    btnClass: 'bg-sky-400 hover:bg-sky-300 text-slate-950',
    ringClass: 'focus:ring-sky-400/40',
    textAccentClass: 'text-sky-400',
    borderAccentClass: 'border-sky-400/35',
    softBgClass: 'bg-sky-400/10',
  },
};

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function toPascalCase(raw: string): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
  return cleaned || 'ReanimatedWidget';
}

export function buildArchitectureSummary(
  nodes: CanvasNode[],
  edges: NodeEdge[]
): ArchitectureSummary {
  const spliceNode = nodes.find((n): n is Extract<CanvasNode, { type: 'splice' }> => n.type === 'splice');
  const fleshNode = nodes.find((n): n is Extract<CanvasNode, { type: 'flesh' }> => n.type === 'flesh');

  const stages = nodes.map((node) => {
    switch (node.type) {
      case 'spark':
        return {
          nodeId: node.id,
          type: node.type,
          label: node.data.title || node.label,
          summary: node.data.goal.slice(0, 90) + (node.data.goal.length > 90 ? '...' : ''),
          bindings: [`Recipe: ${node.data.recipeId}`],
        };
      case 'splice':
        return {
          nodeId: node.id,
          type: node.type,
          label: node.label,
          summary: node.data.interactiveRule,
          bindings: [
            `Flow: ${node.data.dataFlow}`,
            ...node.data.stateVars.map((v) => `${v.key}: ${v.type}`),
          ],
        };
      case 'flesh':
        return {
          nodeId: node.id,
          type: node.type,
          label: node.label,
          summary: `${node.data.layout} layout with ${node.data.accent} tokens`,
          bindings: [
            `Motion: ${node.data.motion}`,
            node.data.compactDensity ? 'Compact density' : 'Standard spacing',
          ],
        };
      case 'reanimate':
        return {
          nodeId: node.id,
          type: node.type,
          label: node.label,
          summary: `Compiles to ${node.data.target} (${node.data.exportFileName})`,
          bindings: [
            node.data.includeSampleData ? 'Seeded sample data' : 'Blank state init',
            node.data.strictA11y ? 'WCAG AA focus rules' : 'Standard markup',
          ],
        };
    }
  });

  return {
    stages,
    totalNodes: nodes.length,
    totalEdges: edges.length,
    stateKeys: spliceNode ? spliceNode.data.stateVars.map((s) => s.key) : [],
    accentToken: fleshNode ? fleshNode.data.accent : 'bio-emerald',
    layoutModel: fleshNode ? fleshNode.data.layout : 'split-instrument',
    dataFlow: spliceNode ? spliceNode.data.dataFlow : 'reactive-local',
  };
}

interface ExtractedSpec {
  title: string;
  goal: string;
  recipeId: RecipeId | 'timer-pad' | 'note-pad';
  dataFlow: DataFlowMode;
  stateVars: StateVarDefinition[];
  interactiveRule: string;
  layout: FleshLayout;
  accent: FleshAccent;
  motion: FleshMotion;
  compactDensity: boolean;
  showGridBackdrop: boolean;
  exportFileName: string;
  includeSampleData: boolean;
  strictA11y: boolean;
}

function orderNodesByGraph(nodes: CanvasNode[], edges: NodeEdge[]): CanvasNode[] {
  if (edges.length === 0) return nodes;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const n of nodes) {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  }
  for (const e of edges) {
    if (nodeMap.has(e.from) && nodeMap.has(e.to)) {
      adj.get(e.from)!.push(e.to);
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
    }
  }
  const queue = nodes.filter((n) => (inDegree.get(n.id) ?? 0) === 0).map((n) => n.id);
  const ordered: CanvasNode[] = [];
  const visited = new Set<string>();
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    const node = nodeMap.get(curr);
    if (node) ordered.push(node);
    for (const next of adj.get(curr) ?? []) {
      inDegree.set(next, (inDegree.get(next) ?? 0) - 1);
      if ((inDegree.get(next) ?? 0) <= 0 && !visited.has(next)) {
        queue.push(next);
      }
    }
  }
  for (const n of nodes) {
    if (!visited.has(n.id)) ordered.push(n);
  }
  return ordered;
}

function extractSpec(nodes: CanvasNode[], edges: NodeEdge[] = []): ExtractedSpec {
  const ordered = orderNodesByGraph(nodes, edges);
  const sparks = ordered.filter((n): n is Extract<CanvasNode, { type: 'spark' }> => n.type === 'spark');
  const splices = ordered.filter((n): n is Extract<CanvasNode, { type: 'splice' }> => n.type === 'splice');
  const fleshes = ordered.filter((n): n is Extract<CanvasNode, { type: 'flesh' }> => n.type === 'flesh');
  const reanimates = ordered.filter(
    (n): n is Extract<CanvasNode, { type: 'reanimate' }> => n.type === 'reanimate'
  );

  const title =
    sparks.length > 1
      ? sparks
          .map((s) => s.data.title?.trim())
          .filter(Boolean)
          .join(' × ') || 'Chimera Fusion Workbench'
      : sparks[0]?.data.title?.trim() || 'Synthesized Micro-App';

  const goal =
    sparks.length > 0
      ? sparks
          .map((s) => s.data.goal?.trim())
          .filter(Boolean)
          .join(' + ')
      : 'Interactive reactive widget synthesized from NecroSpec Studio workflow nodes.';

  const rawRecipe = sparks.length > 1 ? 'custom' : (sparks[0]?.data.recipeId ?? 'custom');

  // Detect recipe automatically if custom goal closely matches one or keep custom
  let recipeId: RecipeId | 'timer-pad' | 'note-pad' = rawRecipe;
  if (rawRecipe === 'custom' && sparks.length <= 1) {
    const lower = `${title} ${goal}`.toLowerCase();
    if (lower.includes('crypto') || lower.includes('ticker') || lower.includes('price')) {
      recipeId = 'crypto-pulse';
    } else if (lower.includes('terminal') || lower.includes('task') || lower.includes('cli')) {
      recipeId = 'retro-terminal';
    } else if (lower.includes('neural') || lower.includes('calc') || lower.includes('perceptron')) {
      recipeId = 'neural-calc';
    } else if (lower.includes('tesla') || lower.includes('synth') || lower.includes('sequencer') || lower.includes('beat') || lower.includes('audio')) {
      recipeId = 'tesla-sequencer';
    } else if (lower.includes('timer') || lower.includes('pomodoro') || lower.includes('countdown') || lower.includes('clock')) {
      recipeId = 'timer-pad';
    } else if (lower.includes('note') || lower.includes('markdown') || lower.includes('journal') || lower.includes('writer')) {
      recipeId = 'note-pad';
    }
  }

  // Merge all connected Splice state variables (deduplicated by key)
  const mergedStateMap = new Map<string, StateVarDefinition>();
  for (const sp of splices) {
    for (const sv of sp.data.stateVars) {
      if (sv.key.trim()) {
        mergedStateMap.set(sv.key.trim(), sv);
      }
    }
  }
  const mergedStateVars =
    mergedStateMap.size > 0
      ? Array.from(mergedStateMap.values())
      : [
          { id: 'default-1', key: 'activeMode', type: 'string' as const, initialValue: 'nominal' },
          { id: 'default-2', key: 'counter', type: 'number' as const, initialValue: '1' },
        ];

  const dataFlows = splices.map((s) => s.data.dataFlow);
  const dataFlow: DataFlowMode = dataFlows.includes('persistent-storage')
    ? 'persistent-storage'
    : dataFlows.includes('simulated-stream')
    ? 'simulated-stream'
    : splices[0]?.data.dataFlow ?? 'reactive-local';

  const interactiveRule =
    splices
      .map((s) => s.data.interactiveRule?.trim())
      .filter(Boolean)
      .join(' | ') || 'Update reactive state immediately on user input.';

  const flesh = fleshes[fleshes.length - 1];
  const reanimate = reanimates[reanimates.length - 1];

  return {
    title,
    goal,
    recipeId,
    dataFlow,
    stateVars: mergedStateVars,
    interactiveRule,
    layout: flesh?.data.layout ?? 'split-instrument',
    accent: flesh?.data.accent ?? 'bio-emerald',
    motion: flesh?.data.motion ?? 'crisp',
    compactDensity: flesh?.data.compactDensity ?? false,
    showGridBackdrop: flesh?.data.showGridBackdrop ?? true,
    exportFileName: reanimate?.data.exportFileName?.trim() || 'necrospec-component',
    includeSampleData: reanimate?.data.includeSampleData ?? true,
    strictA11y: reanimate?.data.strictA11y ?? true,
  };
}

function buildThemeSurfaceClasses(themeMode: ThemeMode, showGridBackdrop: boolean) {
  const isDark = themeMode === 'franken-lab';
  const bodyBg = isDark
    ? showGridBackdrop
      ? 'bg-[#090A0F] text-slate-100'
      : 'bg-[#0B0D14] text-slate-100'
    : 'bg-slate-50 text-slate-900';
  const cardBg = isDark
    ? 'bg-[#11141E] border border-white/10 text-slate-100'
    : 'bg-white border border-slate-200 text-slate-900 shadow-sm';
  const subtleSurface = isDark
    ? 'bg-[#0B0D14] border border-white/8'
    : 'bg-slate-50 border border-slate-200';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
  const gridCss =
    isDark && showGridBackdrop
      ? `background-image: linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px); background-size: 24px 24px;`
      : !isDark && showGridBackdrop
      ? `background-image: linear-gradient(to right, rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.05) 1px, transparent 1px); background-size: 24px 24px;`
      : '';
  return { isDark, bodyBg, cardBg, subtleSurface, mutedText, gridCss };
}

function buildHtmlShell(
  spec: ExtractedSpec,
  themeMode: ThemeMode,
  innerBody: string,
  inlineScript: string
): string {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const pad = spec.compactDensity ? 'p-4' : 'p-6';
  const transition =
    spec.motion === 'static'
      ? ''
      : spec.motion === 'kinetic'
      ? 'transition-all duration-300'
      : 'transition-colors duration-150';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(spec.title)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      ${surface.gridCss}
    }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  </style>
</head>
<body class="${surface.bodyBg} min-h-screen ${pad} flex items-center justify-center">
  <main class="w-full max-w-3xl rounded-xl ${surface.cardBg} ${pad} ${transition}">
    ${innerBody}
  </main>
  <script>
    const ACCENT_HEX = '${palette.primaryHex}';
    const DATA_FLOW = '${spec.dataFlow}';
    ${inlineScript}
  </script>
</body>
</html>`;
}

function synthesizeCryptoPulse(spec: ExtractedSpec, themeMode: ThemeMode): { html: string; reactCode: string } {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const componentName = toPascalCase(spec.title);
  const isTwoCol = spec.layout === 'split-instrument' || spec.layout === 'bento-grid';
  const gridLayout = isTwoCol ? 'grid grid-cols-1 md:grid-cols-12 gap-4' : 'flex flex-col gap-4';

  const innerBody = `
    <header class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
      <div>
        <h1 class="text-xl font-bold tracking-tight">${escapeHtml(spec.title)}</h1>
        <p class="text-xs ${surface.mutedText} mt-1 max-w-xl">${escapeHtml(spec.goal)}</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="toggle-stream" class="px-3 py-1.5 text-xs font-semibold rounded-lg border ${surface.isDark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'} transition-colors">
          Pause Stream
        </button>
        <button id="pulse-tick" class="px-3 py-1.5 text-xs font-semibold rounded-lg ${palette.btnClass} transition-colors">
          Inject Tick
        </button>
      </div>
    </header>

    <div class="mt-4 ${gridLayout}">
      <section class="${isTwoCol ? 'md:col-span-5' : ''} flex flex-col gap-2" id="pair-list" aria-label="Asset Watchlist"></section>

      <section class="${isTwoCol ? 'md:col-span-7' : ''} rounded-lg ${surface.subtleSurface} p-4 flex flex-col justify-between gap-4">
        <div class="flex items-baseline justify-between gap-4">
          <div>
            <div class="text-xs ${surface.mutedText}">Active Instrument</div>
            <div id="active-symbol" class="text-lg font-bold mono mt-0.5">ETH-USD</div>
          </div>
          <div class="text-right">
            <div id="active-price" class="text-2xl font-bold mono tabular-nums">$3,482.40</div>
            <div id="active-delta" class="text-xs font-semibold mono tabular-nums ${palette.textAccentClass}">+2.41%</div>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between text-xs ${surface.mutedText} mb-1.5">
            <span>24-Tick Price Trajectory</span>
            <span class="mono tabular-nums" id="spread-readout">Spread: $0.42</span>
          </div>
          <svg id="sparkline" viewBox="0 0 320 84" class="w-full h-24 overflow-visible">
            <path id="spark-area" fill="${palette.primaryHex}1A" d=""></path>
            <path id="spark-line" fill="none" stroke="${palette.primaryHex}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d=""></path>
          </svg>
        </div>

        <div class="grid grid-cols-3 gap-2 pt-3 border-t ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
          <div>
            <div class="text-[11px] ${surface.mutedText}">24h High</div>
            <div id="stat-high" class="text-sm font-semibold mono tabular-nums mt-0.5">$3,540.00</div>
          </div>
          <div>
            <div class="text-[11px] ${surface.mutedText}">24h Low</div>
            <div id="stat-low" class="text-sm font-semibold mono tabular-nums mt-0.5">$3,365.10</div>
          </div>
          <div>
            <div class="text-[11px] ${surface.mutedText}">Alert Target</div>
            <div id="stat-alert" class="text-sm font-semibold mono tabular-nums mt-0.5">$3,500</div>
          </div>
        </div>
      </section>
    </div>

    <footer class="mt-4 pt-3 border-t ${surface.isDark ? 'border-white/10' : 'border-slate-200'} flex flex-wrap items-center justify-between gap-3 text-xs ${surface.mutedText}">
      <span>Flow: ${escapeHtml(spec.dataFlow)} · State keys: ${escapeHtml(spec.stateVars.map((v) => v.key).join(', ') || 'activePair')}</span>
      <div class="flex items-center gap-2">
        <label for="alert-input" class="sr-only">Alert Threshold</label>
        <input id="alert-input" type="number" value="3500" class="w-24 px-2 py-1 text-xs mono tabular-nums rounded border ${surface.isDark ? 'bg-[#090A0F] border-white/15 text-slate-100' : 'bg-white border-slate-300 text-slate-900'}" />
        <button id="set-alert" class="px-2.5 py-1 text-xs font-medium rounded ${palette.btnClass}">Set Alert</button>
      </div>
    </footer>
  `;

  const inlineScript = `
    const ASSETS = [
      { symbol: 'ETH-USD', name: 'Ethereum', price: 3482.40, delta: 2.41, history: [3380,3395,3410,3398,3425,3440,3432,3460,3455,3478,3470,3482.4] },
      { symbol: 'BTC-USD', name: 'Bitcoin', price: 94210.00, delta: 1.84, history: [92400,92650,92900,92800,93100,93450,93600,93520,93890,94050,93980,94210] },
      { symbol: 'SOL-USD', name: 'Solana', price: 214.65, delta: -0.62, history: [219,218.2,217.5,216.8,217.9,216.1,215.4,215.8,214.9,215.2,214.1,214.65] }
    ];
    let activeSymbol = 'ETH-USD';
    let paused = false;
    let alertPrice = 3500;

    const listEl = document.getElementById('pair-list');
    const symbolEl = document.getElementById('active-symbol');
    const priceEl = document.getElementById('active-price');
    const deltaEl = document.getElementById('active-delta');
    const spreadEl = document.getElementById('spread-readout');
    const highEl = document.getElementById('stat-high');
    const lowEl = document.getElementById('stat-low');
    const alertEl = document.getElementById('stat-alert');
    const sparkLine = document.getElementById('spark-line');
    const sparkArea = document.getElementById('spark-area');
    const toggleBtn = document.getElementById('toggle-stream');

    function fmt(n) {
      return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function render() {
      listEl.innerHTML = '';
      ASSETS.forEach((asset) => {
        const selected = asset.symbol === activeSymbol;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full text-left rounded-lg px-3 py-2.5 transition-colors flex items-center justify-between ' +
          (selected
            ? '${surface.isDark ? 'bg-white/10 border border-white/20' : 'bg-slate-100 border border-slate-300'}'
            : '${surface.isDark ? 'bg-[#0B0D14] border border-white/8 hover:border-white/15' : 'bg-slate-50 border border-slate-200 hover:bg-slate-100'}');
        btn.innerHTML = '<div><div class="text-sm font-semibold mono">' + asset.symbol + '</div><div class="text-xs ${surface.mutedText}">' + asset.name + '</div></div>' +
          '<div class="text-right"><div class="text-sm font-semibold mono tabular-nums">' + fmt(asset.price) + '</div>' +
          '<div class="text-xs mono tabular-nums ' + (asset.delta >= 0 ? 'text-emerald-400' : 'text-rose-400') + '">' + (asset.delta >= 0 ? '+' : '') + asset.delta.toFixed(2) + '%</div></div>';
        btn.onclick = () => { activeSymbol = asset.symbol; render(); };
        listEl.appendChild(btn);
      });

      const current = ASSETS.find((a) => a.symbol === activeSymbol) || ASSETS[0];
      symbolEl.textContent = current.symbol;
      priceEl.textContent = fmt(current.price);
      deltaEl.textContent = (current.delta >= 0 ? '+' : '') + current.delta.toFixed(2) + '%';
      deltaEl.className = 'text-xs font-semibold mono tabular-nums ' + (current.delta >= 0 ? 'text-emerald-400' : 'text-rose-400');

      const min = Math.min(...current.history);
      const max = Math.max(...current.history);
      const span = Math.max(max - min, 0.01);
      highEl.textContent = fmt(max);
      lowEl.textContent = fmt(min);
      alertEl.textContent = fmt(alertPrice);
      spreadEl.textContent = 'Spread: $' + (current.price * 0.00018).toFixed(2);

      const coords = current.history.map((val, idx) => {
        const x = (idx / (current.history.length - 1)) * 320;
        const y = 76 - ((val - min) / span) * 64;
        return [x.toFixed(1), y.toFixed(1)];
      });
      const pathD = coords.map((p, i) => (i === 0 ? 'M' : 'L') + p[0] + ',' + p[1]).join(' ');
      sparkLine.setAttribute('d', pathD);
      sparkArea.setAttribute('d', pathD + ' L320,84 L0,84 Z');
    }

    function stepMarket() {
      ASSETS.forEach((asset) => {
        const pct = (Math.random() - 0.48) * 0.006;
        asset.price = Math.max(1, asset.price * (1 + pct));
        asset.delta = Number((asset.delta + pct * 100).toFixed(2));
        asset.history.push(asset.price);
        if (asset.history.length > 16) asset.history.shift();
      });
      render();
    }

    toggleBtn.onclick = () => {
      paused = !paused;
      toggleBtn.textContent = paused ? 'Resume Stream' : 'Pause Stream';
    };

    document.getElementById('pulse-tick').onclick = stepMarket;
    document.getElementById('set-alert').onclick = () => {
      const val = Number(document.getElementById('alert-input').value);
      if (!Number.isNaN(val) && val > 0) {
        alertPrice = val;
        render();
      }
    };

    render();
    if (DATA_FLOW === 'simulated-stream') {
      setInterval(() => { if (!paused) stepMarket(); }, 1600);
    }
  `;

  const reactCode = `import { useEffect, useState } from 'react';

interface AssetRow {
  symbol: string;
  name: string;
  price: number;
  delta: number;
  history: number[];
}

const INITIAL_ASSETS: AssetRow[] = [
  { symbol: 'ETH-USD', name: 'Ethereum', price: 3482.4, delta: 2.41, history: [3380, 3410, 3425, 3460, 3478, 3482.4] },
  { symbol: 'BTC-USD', name: 'Bitcoin', price: 94210.0, delta: 1.84, history: [92400, 92900, 93450, 93890, 94050, 94210] },
  { symbol: 'SOL-USD', name: 'Solana', price: 214.65, delta: -0.62, history: [219, 217.5, 216.1, 215.4, 214.9, 214.65] },
];

export function ${componentName}() {
  const [assets, setAssets] = useState<AssetRow[]>(INITIAL_ASSETS);
  const [activePair, setActivePair] = useState<string>('ETH-USD');
  const [streamPaused, setStreamPaused] = useState<boolean>(false);

  const stepMarket = () => {
    setAssets((prev) =>
      prev.map((asset) => {
        const pct = (Math.random() - 0.48) * 0.006;
        const nextPrice = Math.max(1, asset.price * (1 + pct));
        return {
          ...asset,
          price: nextPrice,
          delta: Number((asset.delta + pct * 100).toFixed(2)),
          history: [...asset.history.slice(-15), nextPrice],
        };
      })
    );
  };

  useEffect(() => {
    if (streamPaused || '${spec.dataFlow}' !== 'simulated-stream') return;
    const timer = setInterval(stepMarket, 1600);
    return () => clearInterval(timer);
  }, [streamPaused]);

  const active = assets.find((a) => a.symbol === activePair) ?? assets[0];

  return (
    <section className="max-w-3xl mx-auto rounded-xl border border-white/10 bg-[#11141E] p-6 text-slate-100">
      <header className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-xl font-bold">${spec.title}</h2>
          <p className="text-xs text-slate-400 mt-1">${spec.goal}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStreamPaused((p) => !p)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-white/15 hover:bg-white/5"
          >
            {streamPaused ? 'Resume Stream' : 'Pause Stream'}
          </button>
          <button
            onClick={stepMarket}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg ${palette.btnClass}"
          >
            Inject Tick
          </button>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 flex flex-col gap-2">
          {assets.map((asset) => (
            <button
              key={asset.symbol}
              onClick={() => setActivePair(asset.symbol)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 border border-white/10 bg-[#0B0D14] text-left"
            >
              <div>
                <div className="text-sm font-semibold font-mono">{asset.symbol}</div>
                <div className="text-xs text-slate-400">{asset.name}</div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-sm font-semibold">\${asset.price.toFixed(2)}</div>
                <div className={asset.delta >= 0 ? 'text-xs text-emerald-400' : 'text-xs text-rose-400'}>
                  {asset.delta >= 0 ? '+' : ''}{asset.delta.toFixed(2)}%
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="md:col-span-7 rounded-lg border border-white/10 bg-[#0B0D14] p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold font-mono">{active.symbol}</span>
            <span className="text-2xl font-bold font-mono tabular-nums">\${active.price.toFixed(2)}</span>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Active Rule: ${spec.interactiveRule}
          </p>
        </div>
      </div>
    </section>
  );
}
`;

  return {
    html: buildHtmlShell(spec, themeMode, innerBody, inlineScript),
    reactCode,
  };
}

function synthesizeRetroTerminal(spec: ExtractedSpec, themeMode: ThemeMode): { html: string; reactCode: string } {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const componentName = toPascalCase(spec.title);

  const innerBody = `
    <header class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
      <div>
        <h1 class="text-xl font-bold tracking-tight mono">${escapeHtml(spec.title)}</h1>
        <p class="text-xs ${surface.mutedText} mt-1">${escapeHtml(spec.goal)}</p>
      </div>
      <div class="text-xs mono tabular-nums ${palette.textAccentClass}" id="progress-readout">1 / 3 Done</div>
    </header>

    <form id="cmd-form" class="mt-4 flex gap-2">
      <label for="cmd-input" class="sr-only">Command Task Input</label>
      <input
        id="cmd-input"
        type="text"
        placeholder="Type task (e.g. Deploy edge node !p1)..."
        class="flex-1 px-3 py-2 text-sm mono rounded-lg border ${surface.isDark ? 'bg-[#090A0F] border-white/15 text-slate-100 placeholder:text-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'} focus:outline-none ${palette.ringClass}"
      />
      <button type="submit" class="px-4 py-2 text-xs font-semibold rounded-lg ${palette.btnClass}">
        Queue Op
      </button>
    </form>

    <div class="mt-4 flex items-center justify-between gap-2">
      <div class="flex items-center gap-1 p-1 rounded-lg ${surface.subtleSurface}" role="tablist">
        <button type="button" data-filter="all" class="filter-btn px-3 py-1 text-xs font-medium rounded-md">All</button>
        <button type="button" data-filter="open" class="filter-btn px-3 py-1 text-xs font-medium rounded-md">Open</button>
        <button type="button" data-filter="done" class="filter-btn px-3 py-1 text-xs font-medium rounded-md">Done</button>
      </div>
      <button id="clear-done" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border ${surface.isDark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'}">
        Purge Completed
      </button>
    </div>

    <ul id="task-list" class="mt-3 flex flex-col gap-2"></ul>

    <footer class="mt-4 pt-3 border-t ${surface.isDark ? 'border-white/10' : 'border-slate-200'} flex items-center justify-between text-xs ${surface.mutedText}">
      <span>Use !p1 or !p2 tags for priority</span>
      <span class="mono">Mode: ${escapeHtml(spec.dataFlow)}</span>
    </footer>
  `;

  const inlineScript = `
    let tasks = [
      { id: 1, text: 'Wire Spark -> Splice nerve bus', priority: 'p1', done: true },
      { id: 2, text: 'Benchmark Tailwind sandbox hydration', priority: 'p1', done: false },
      { id: 3, text: 'Export ZIP bundle for Kiroween judges', priority: 'p2', done: false }
    ];
    let filterMode = 'all';

    const listEl = document.getElementById('task-list');
    const readoutEl = document.getElementById('progress-readout');
    const inputEl = document.getElementById('cmd-input');

    function render() {
      const doneCount = tasks.filter((t) => t.done).length;
      readoutEl.textContent = doneCount + ' / ' + tasks.length + ' Done';

      document.querySelectorAll('.filter-btn').forEach((btn) => {
        const active = btn.getAttribute('data-filter') === filterMode;
        btn.className = 'filter-btn px-3 py-1 text-xs font-medium rounded-md transition-colors ' +
          (active ? '${palette.btnClass}' : '${surface.mutedText}');
      });

      const visible = tasks.filter((t) => {
        if (filterMode === 'open') return !t.done;
        if (filterMode === 'done') return t.done;
        return true;
      });

      listEl.innerHTML = '';
      if (visible.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'py-6 text-center text-xs ${surface.mutedText} mono';
        empty.textContent = 'Queue empty for filter: ' + filterMode;
        listEl.appendChild(empty);
        return;
      }

      visible.forEach((task) => {
        const li = document.createElement('li');
        li.className = 'flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg ${surface.subtleSurface}';
        const left = document.createElement('button');
        left.type = 'button';
        left.className = 'flex items-center gap-3 text-left flex-1';
        left.innerHTML = '<span class="w-4 h-4 rounded border flex items-center justify-center text-[10px] mono ' +
          (task.done ? '${palette.btnClass} border-transparent' : '${surface.isDark ? 'border-white/25' : 'border-slate-400'}') + '">' +
          (task.done ? '✓' : '') + '</span>' +
          '<span class="text-sm mono ' + (task.done ? 'line-through opacity-50' : '') + '">' + task.text + '</span>';
        left.onclick = () => {
          task.done = !task.done;
          render();
        };

        const right = document.createElement('div');
        right.className = 'flex items-center gap-3 text-xs mono';
        right.innerHTML = '<span class="${palette.textAccentClass}">' + task.priority.toUpperCase() + '</span>';
        const del = document.createElement('button');
        del.type = 'button';
        del.className = '${surface.mutedText} hover:text-rose-400';
        del.textContent = 'Del';
        del.onclick = () => {
          tasks = tasks.filter((t) => t.id !== task.id);
          render();
        };
        right.appendChild(del);

        li.appendChild(left);
        li.appendChild(right);
        listEl.appendChild(li);
      });
    }

    document.getElementById('cmd-form').onsubmit = (e) => {
      e.preventDefault();
      const raw = inputEl.value.trim();
      if (!raw) return;
      const priority = raw.includes('!p1') ? 'p1' : raw.includes('!p2') ? 'p2' : 'std';
      const clean = raw.replace(/!p[12]/g, '').trim() || raw;
      tasks.unshift({ id: Date.now(), text: clean, priority, done: false });
      inputEl.value = '';
      render();
    };

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.onclick = () => {
        filterMode = btn.getAttribute('data-filter') || 'all';
        render();
      };
    });

    document.getElementById('clear-done').onclick = () => {
      tasks = tasks.filter((t) => !t.done);
      render();
    };

    render();
  `;

  const reactCode = `import { useState, type FormEvent } from 'react';

interface QueueTask {
  id: number;
  text: string;
  priority: 'p1' | 'p2' | 'std';
  done: boolean;
}

export function ${componentName}() {
  const [tasks, setTasks] = useState<QueueTask[]>([
    { id: 1, text: 'Wire Spark -> Splice nerve bus', priority: 'p1', done: true },
    { id: 2, text: 'Benchmark Tailwind sandbox hydration', priority: 'p1', done: false },
    { id: 3, text: 'Export ZIP bundle for Kiroween judges', priority: 'p2', done: false },
  ]);
  const [input, setInput] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'open' | 'done'>('all');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;
    const priority = raw.includes('!p1') ? 'p1' : raw.includes('!p2') ? 'p2' : 'std';
    setTasks((prev) => [
      { id: Date.now(), text: raw.replace(/!p[12]/g, '').trim() || raw, priority, done: false },
      ...prev,
    ]);
    setInput('');
  };

  const visible = tasks.filter((t) => (filterMode === 'open' ? !t.done : filterMode === 'done' ? t.done : true));

  return (
    <section className="max-w-2xl mx-auto rounded-xl border border-white/10 bg-[#11141E] p-6 text-slate-100">
      <header className="flex items-center justify-between pb-4 border-b border-white/10">
        <div>
          <h2 className="text-xl font-bold font-mono">${spec.title}</h2>
          <p className="text-xs text-slate-400 mt-1">${spec.goal}</p>
        </div>
        <span className="text-xs font-mono tabular-nums ${palette.textAccentClass}">
          {tasks.filter((t) => t.done).length} / {tasks.length} Done
        </span>
      </header>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type task (e.g. Deploy edge node !p1)..."
          className="flex-1 px-3 py-2 text-sm font-mono rounded-lg bg-[#090A0F] border border-white/15"
        />
        <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg ${palette.btnClass}">
          Queue Op
        </button>
      </form>

      <div className="mt-4 flex items-center gap-2">
        {(['all', 'open', 'done'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setFilterMode(mode)}
            className="px-3 py-1 text-xs rounded-md capitalize border border-white/10"
          >
            {mode}
          </button>
        ))}
      </div>

      <ul className="mt-3 space-y-2">
        {visible.map((task) => (
          <li key={task.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0B0D14] border border-white/10">
            <button
              onClick={() => setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))}
              className="text-sm font-mono text-left"
            >
              [{task.done ? 'x' : ' '}] {task.text}
            </button>
            <span className="text-xs font-mono ${palette.textAccentClass}">{task.priority.toUpperCase()}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;

  return {
    html: buildHtmlShell(spec, themeMode, innerBody, inlineScript),
    reactCode,
  };
}

function synthesizeNeuralCalc(spec: ExtractedSpec, themeMode: ThemeMode): { html: string; reactCode: string } {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const componentName = toPascalCase(spec.title);

  const innerBody = `
    <header class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
      <div>
        <h1 class="text-xl font-bold tracking-tight">${escapeHtml(spec.title)}</h1>
        <p class="text-xs ${surface.mutedText} mt-1">${escapeHtml(spec.goal)}</p>
      </div>
      <div class="flex items-center gap-1 p-1 rounded-lg ${surface.subtleSurface}">
        <button type="button" data-fn="sigmoid" class="fn-btn px-2.5 py-1 text-xs font-medium rounded-md">Sigmoid</button>
        <button type="button" data-fn="relu" class="fn-btn px-2.5 py-1 text-xs font-medium rounded-md">ReLU</button>
        <button type="button" data-fn="tanh" class="fn-btn px-2.5 py-1 text-xs font-medium rounded-md">Tanh</button>
      </div>
    </header>

    <div class="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
      <div class="md:col-span-7 flex flex-col gap-3">
        <div class="rounded-lg ${surface.subtleSurface} p-3">
          <div class="flex justify-between text-xs mb-1">
            <span>Input x1 &amp; Weight w1</span>
            <span class="mono tabular-nums" id="xw1-label">0.75 × 1.20</span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <input id="x1" type="range" min="-1" max="1" step="0.05" value="0.75" class="accent-emerald-500" />
            <input id="w1" type="range" min="-2" max="2" step="0.1" value="1.2" class="accent-violet-500" />
          </div>
        </div>

        <div class="rounded-lg ${surface.subtleSurface} p-3">
          <div class="flex justify-between text-xs mb-1">
            <span>Input x2 &amp; Weight w2</span>
            <span class="mono tabular-nums" id="xw2-label">0.40 × -0.80</span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <input id="x2" type="range" min="-1" max="1" step="0.05" value="0.40" class="accent-emerald-500" />
            <input id="w2" type="range" min="-2" max="2" step="0.1" value="-0.8" class="accent-violet-500" />
          </div>
        </div>

        <div class="rounded-lg ${surface.subtleSurface} p-3">
          <div class="flex justify-between text-xs mb-1">
            <span>Bias (b)</span>
            <span class="mono tabular-nums" id="bias-label">-0.15</span>
          </div>
          <input id="bias" type="range" min="-2" max="2" step="0.05" value="-0.15" class="w-full accent-emerald-500" />
        </div>
      </div>

      <div class="md:col-span-5 rounded-lg ${surface.subtleSurface} p-4 flex flex-col justify-between gap-4">
        <div>
          <div class="text-xs ${surface.mutedText}">Pre-Activation (z)</div>
          <div id="z-val" class="text-xl font-bold mono tabular-nums mt-0.5">0.430</div>
        </div>
        <div>
          <div class="text-xs ${surface.mutedText}">Neuron Output y = σ(z)</div>
          <div id="y-val" class="text-3xl font-bold mono tabular-nums mt-0.5 ${palette.textAccentClass}">0.606</div>
          <div class="w-full h-2 rounded-full ${surface.isDark ? 'bg-white/10' : 'bg-slate-200'} mt-3 overflow-hidden">
            <div id="y-bar" class="h-full rounded-full transition-all duration-150" style="width: 60.6%; background: ${palette.primaryHex};"></div>
          </div>
        </div>
        <button id="randomize-btn" type="button" class="w-full py-2 text-xs font-semibold rounded-lg ${palette.btnClass}">
          Randomize Synapses
        </button>
      </div>
    </div>
  `;

  const inlineScript = `
    let fn = 'sigmoid';
    const els = {
      x1: document.getElementById('x1'),
      w1: document.getElementById('w1'),
      x2: document.getElementById('x2'),
      w2: document.getElementById('w2'),
      bias: document.getElementById('bias'),
      xw1Label: document.getElementById('xw1-label'),
      xw2Label: document.getElementById('xw2-label'),
      biasLabel: document.getElementById('bias-label'),
      zVal: document.getElementById('z-val'),
      yVal: document.getElementById('y-val'),
      yBar: document.getElementById('y-bar'),
    };

    function activate(z) {
      if (fn === 'relu') return Math.max(0, z);
      if (fn === 'tanh') return Math.tanh(z);
      return 1 / (1 + Math.exp(-z));
    }

    function compute() {
      const x1 = Number(els.x1.value);
      const w1 = Number(els.w1.value);
      const x2 = Number(els.x2.value);
      const w2 = Number(els.w2.value);
      const b = Number(els.bias.value);
      const z = x1 * w1 + x2 * w2 + b;
      const y = activate(z);

      els.xw1Label.textContent = x1.toFixed(2) + ' × ' + w1.toFixed(2);
      els.xw2Label.textContent = x2.toFixed(2) + ' × ' + w2.toFixed(2);
      els.biasLabel.textContent = b.toFixed(2);
      els.zVal.textContent = z.toFixed(3);
      els.yVal.textContent = y.toFixed(3);

      const pct = fn === 'tanh' ? ((y + 1) / 2) * 100 : fn === 'relu' ? Math.min(100, (y / 3) * 100) : y * 100;
      els.yBar.style.width = Math.max(4, Math.min(100, pct)).toFixed(1) + '%';

      document.querySelectorAll('.fn-btn').forEach((btn) => {
        const active = btn.getAttribute('data-fn') === fn;
        btn.className = 'fn-btn px-2.5 py-1 text-xs font-medium rounded-md transition-colors ' +
          (active ? '${palette.btnClass}' : '${surface.mutedText}');
      });
    }

    ['x1', 'w1', 'x2', 'w2', 'bias'].forEach((id) => {
      els[id].addEventListener('input', compute);
    });

    document.querySelectorAll('.fn-btn').forEach((btn) => {
      btn.onclick = () => {
        fn = btn.getAttribute('data-fn') || 'sigmoid';
        compute();
      };
    });

    document.getElementById('randomize-btn').onclick = () => {
      els.x1.value = (Math.random() * 2 - 1).toFixed(2);
      els.x2.value = (Math.random() * 2 - 1).toFixed(2);
      els.w1.value = (Math.random() * 4 - 2).toFixed(1);
      els.w2.value = (Math.random() * 4 - 2).toFixed(1);
      els.bias.value = (Math.random() * 2 - 1).toFixed(2);
      compute();
    };

    compute();
  `;

  const reactCode = `import { useMemo, useState } from 'react';

type Activation = 'sigmoid' | 'relu' | 'tanh';

export function ${componentName}() {
  const [x1, setX1] = useState(0.75);
  const [w1, setW1] = useState(1.2);
  const [x2, setX2] = useState(0.4);
  const [w2, setW2] = useState(-0.8);
  const [bias, setBias] = useState(-0.15);
  const [activationFn, setActivationFn] = useState<Activation>('sigmoid');

  const { z, y } = useMemo(() => {
    const weighted = x1 * w1 + x2 * w2 + bias;
    const out =
      activationFn === 'relu'
        ? Math.max(0, weighted)
        : activationFn === 'tanh'
        ? Math.tanh(weighted)
        : 1 / (1 + Math.exp(-weighted));
    return { z: weighted, y: out };
  }, [x1, w1, x2, w2, bias, activationFn]);

  return (
    <section className="max-w-3xl mx-auto rounded-xl border border-white/10 bg-[#11141E] p-6 text-slate-100">
      <header className="flex items-center justify-between pb-4 border-b border-white/10">
        <div>
          <h2 className="text-xl font-bold">${spec.title}</h2>
          <p className="text-xs text-slate-400 mt-1">${spec.goal}</p>
        </div>
        <div className="flex gap-1">
          {(['sigmoid', 'relu', 'tanh'] as const).map((fn) => (
            <button
              key={fn}
              onClick={() => setActivationFn(fn)}
              className={\`px-2.5 py-1 text-xs rounded-md capitalize \${activationFn === fn ? '${palette.btnClass}' : 'text-slate-400'}\`}
            >
              {fn}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <label className="block text-xs">
            x1 ({x1.toFixed(2)}) × w1 ({w1.toFixed(1)})
            <input type="range" min={-1} max={1} step={0.05} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="w-full" />
            <input type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block text-xs">
            x2 ({x2.toFixed(2)}) × w2 ({w2.toFixed(1)})
            <input type="range" min={-1} max={1} step={0.05} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="w-full" />
            <input type="range" min={-2} max={2} step={0.1} value={w2} onChange={(e) => setW2(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block text-xs">
            Bias ({bias.toFixed(2)})
            <input type="range" min={-2} max={2} step={0.05} value={bias} onChange={(e) => setBias(Number(e.target.value))} className="w-full" />
          </label>
        </div>

        <div className="rounded-lg bg-[#0B0D14] border border-white/10 p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs text-slate-400">Weighted Sum (z)</div>
            <div className="text-xl font-bold font-mono tabular-nums">{z.toFixed(3)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Activated Output</div>
            <div className="text-3xl font-bold font-mono tabular-nums ${palette.textAccentClass}">{y.toFixed(3)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
`;

  return {
    html: buildHtmlShell(spec, themeMode, innerBody, inlineScript),
    reactCode,
  };
}

function synthesizeCustomWorkbench(spec: ExtractedSpec, themeMode: ThemeMode): { html: string; reactCode: string } {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const componentName = toPascalCase(spec.title);
  const stateJson = JSON.stringify(spec.stateVars);
  const storageKey = `necrospec_${spec.exportFileName.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const isStream = spec.dataFlow === 'simulated-stream';
  const isPersist = spec.dataFlow === 'persistent-storage';

  const innerBody = `
    <header class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
      <div>
        <h1 class="text-xl font-bold tracking-tight">${escapeHtml(spec.title)}</h1>
        <p class="text-xs ${surface.mutedText} mt-1">${escapeHtml(spec.goal)}</p>
      </div>
      <div class="flex items-center gap-2">
        ${
          isStream
            ? `<button id="stream-toggle" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border ${surface.isDark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'}">Pause Stream</button>`
            : ''
        }
        ${
          isPersist
            ? `<button id="reset-storage" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border ${surface.isDark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'}">Reset State</button>`
            : ''
        }
        <button id="pulse-action" type="button" class="px-3.5 py-1.5 text-xs font-semibold rounded-lg ${palette.btnClass}">
          Execute Cycle
        </button>
      </div>
    </header>

    <div class="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
      <div id="state-controls" class="md:col-span-7 flex flex-col gap-2.5"></div>
      <div class="md:col-span-5 rounded-lg ${surface.subtleSurface} p-4 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between text-xs ${surface.mutedText}">
            <span>Live State Snapshot</span>
            <span class="mono">${escapeHtml(spec.dataFlow)}</span>
          </div>
          <pre id="state-json" class="mt-2 text-xs mono overflow-x-auto ${palette.textAccentClass}"></pre>
        </div>
        <div class="pt-3 border-t ${surface.isDark ? 'border-white/10' : 'border-slate-200'} text-xs ${surface.mutedText}">
          Rule: ${escapeHtml(spec.interactiveRule)}
        </div>
      </div>
    </div>
  `;

  const inlineScript = `
    const defs = ${stateJson};
    const STORAGE_KEY = ${JSON.stringify(storageKey)};
    const IS_PERSIST = ${isPersist ? 'true' : 'false'};
    const IS_STREAM = ${isStream ? 'true' : 'false'};

    function buildInitialState() {
      const base = {};
      defs.forEach((d) => {
        if (d.type === 'number') base[d.key] = Number(d.initialValue) || 0;
        else if (d.type === 'boolean') base[d.key] = d.initialValue === 'true';
        else base[d.key] = d.initialValue;
      });
      if (IS_PERSIST) {
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) return Object.assign(base, JSON.parse(saved));
        } catch {}
      }
      return base;
    }

    let state = buildInitialState();
    let streaming = IS_STREAM;

    const controlsEl = document.getElementById('state-controls');
    const jsonEl = document.getElementById('state-json');

    function saveState() {
      if (!IS_PERSIST) return;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    }

    function render() {
      saveState();
      jsonEl.textContent = JSON.stringify(state, null, 2);
      controlsEl.innerHTML = '';
      defs.forEach((d) => {
        const row = document.createElement('div');
        row.className = 'rounded-lg ${surface.subtleSurface} px-3.5 py-2.5 flex items-center justify-between gap-3';
        const label = document.createElement('div');
        label.innerHTML = '<div class="text-xs font-semibold mono">' + d.key + '</div><div class="text-[11px] ${surface.mutedText}">' + d.type + '</div>';
        row.appendChild(label);

        if (d.type === 'boolean') {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'px-3 py-1 text-xs font-semibold rounded-md ' + (state[d.key] ? '${palette.btnClass}' : '${surface.isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-700'}');
          btn.textContent = String(state[d.key]);
          btn.onclick = () => { state[d.key] = !state[d.key]; render(); };
          row.appendChild(btn);
        } else if (d.type === 'number') {
          const wrap = document.createElement('div');
          wrap.className = 'flex items-center gap-2';
          const minus = document.createElement('button');
          minus.className = 'px-2 py-0.5 rounded border ${surface.isDark ? 'border-white/15' : 'border-slate-300'} text-xs mono';
          minus.textContent = '-';
          minus.onclick = () => { state[d.key] = Number(state[d.key]) - 1; render(); };
          const val = document.createElement('span');
          val.className = 'text-sm font-semibold mono tabular-nums min-w-[3ch] text-center';
          val.textContent = String(state[d.key]);
          const plus = document.createElement('button');
          plus.className = 'px-2 py-0.5 rounded border ${surface.isDark ? 'border-white/15' : 'border-slate-300'} text-xs mono';
          plus.textContent = '+';
          plus.onclick = () => { state[d.key] = Number(state[d.key]) + 1; render(); };
          wrap.append(minus, val, plus);
          row.appendChild(wrap);
        } else {
          const input = document.createElement('input');
          input.type = 'text';
          input.value = String(state[d.key]);
          input.className = 'px-2.5 py-1 text-xs mono rounded border ${surface.isDark ? 'bg-[#090A0F] border-white/15 text-slate-100' : 'bg-white border-slate-300 text-slate-900'}';
          input.oninput = (e) => {
            state[d.key] = e.target.value;
            saveState();
            jsonEl.textContent = JSON.stringify(state, null, 2);
          };
          row.appendChild(input);
        }

        controlsEl.appendChild(row);
      });
    }

    function executeCycle() {
      defs.forEach((d) => {
        if (d.type === 'number') state[d.key] = Number(state[d.key]) + 1;
        if (d.type === 'boolean') state[d.key] = !state[d.key];
      });
      render();
    }

    document.getElementById('pulse-action').onclick = executeCycle;

    const resetBtn = document.getElementById('reset-storage');
    if (resetBtn) {
      resetBtn.onclick = () => {
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
        state = buildInitialState();
        render();
      };
    }

    const streamBtn = document.getElementById('stream-toggle');
    if (streamBtn) {
      streamBtn.onclick = () => {
        streaming = !streaming;
        streamBtn.textContent = streaming ? 'Pause Stream' : 'Resume Stream';
      };
      setInterval(() => {
        if (!streaming) return;
        defs.forEach((d) => {
          if (d.type === 'number') state[d.key] = Number(state[d.key]) + 1;
        });
        render();
      }, 1800);
    }

    render();
  `;

  const reactCode = `import { useState } from 'react';

type StateValue = string | number | boolean;

export function ${componentName}() {
  const [state, setState] = useState<Record<string, StateValue>>({
${spec.stateVars
  .map((v) => {
    const val =
      v.type === 'number'
        ? Number(v.initialValue) || 0
        : v.type === 'boolean'
        ? v.initialValue === 'true'
        : JSON.stringify(v.initialValue);
    return `    ${v.key}: ${val},`;
  })
  .join('\n')}
  });

  const defs = ${JSON.stringify(
    spec.stateVars.map((v) => ({ key: v.key, type: v.type })),
    null,
    2
  )};

  return (
    <section className="max-w-3xl mx-auto rounded-xl border border-white/10 bg-[#11141E] p-6 text-slate-100">
      <header className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-xl font-bold">${spec.title}</h2>
          <p className="text-xs text-slate-400 mt-1">${spec.goal}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setState((prev) => {
              const next = { ...prev };
              for (const d of defs) {
                if (d.type === 'number') next[d.key] = Number(next[d.key]) + 1;
                if (d.type === 'boolean') next[d.key] = !next[d.key];
              }
              return next;
            })
          }
          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg ${palette.btnClass}"
        >
          Execute Cycle
        </button>
      </header>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 space-y-2.5">
          {defs.map((d) => (
            <div key={d.key} className="rounded-lg bg-[#0B0D14] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3">
              <span className="text-xs font-mono font-semibold">{d.key}</span>
              {d.type === 'boolean' ? (
                <button
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, [d.key]: !prev[d.key] }))}
                  className="px-3 py-1 text-xs font-semibold rounded-md ${palette.btnClass}"
                >
                  {String(state[d.key])}
                </button>
              ) : d.type === 'number' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, [d.key]: Number(prev[d.key]) - 1 }))}
                    className="px-2 py-0.5 rounded border border-white/15 text-xs font-mono"
                  >
                    -
                  </button>
                  <span className="text-sm font-mono tabular-nums">{String(state[d.key])}</span>
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, [d.key]: Number(prev[d.key]) + 1 }))}
                    className="px-2 py-0.5 rounded border border-white/15 text-xs font-mono"
                  >
                    +
                  </button>
                </div>
              ) : (
                <input
                  type="text"
                  value={String(state[d.key])}
                  onChange={(e) => setState((prev) => ({ ...prev, [d.key]: e.target.value }))}
                  className="px-2.5 py-1 text-xs font-mono rounded border border-white/15 bg-[#090A0F]"
                />
              )}
            </div>
          ))}
        </div>
        <pre className="md:col-span-5 rounded-lg bg-[#0B0D14] border border-white/10 p-4 text-xs font-mono ${palette.textAccentClass}">
          {JSON.stringify(state, null, 2)}
        </pre>
      </div>
    </section>
  );
}
`;

  return {
    html: buildHtmlShell(spec, themeMode, innerBody, inlineScript),
    reactCode,
  };
}

function synthesizeTeslaSequencer(spec: ExtractedSpec, themeMode: ThemeMode): { html: string; reactCode: string } {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const componentName = toPascalCase(spec.title);

  const innerBody = `
    <header class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
      <div>
        <h1 class="text-xl font-bold tracking-tight">${escapeHtml(spec.title)}</h1>
        <p class="text-xs ${surface.mutedText} mt-1">${escapeHtml(spec.goal)}</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="play-btn" type="button" class="px-4 py-1.5 text-xs font-semibold rounded-lg ${palette.btnClass}">
          Play Pattern
        </button>
        <button id="clear-grid" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border ${surface.isDark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'}">
          Clear
        </button>
      </div>
    </header>

    <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div class="rounded-lg ${surface.subtleSurface} px-3.5 py-2.5 flex items-center justify-between gap-3">
        <span class="text-xs font-medium">Tempo</span>
        <div class="flex items-center gap-2.5">
          <input id="bpm-slider" type="range" min="75" max="175" value="124" class="w-28 accent-emerald-500" />
          <span id="bpm-readout" class="text-xs font-semibold mono tabular-nums w-14 text-right">124 BPM</span>
        </div>
      </div>

      <div class="rounded-lg ${surface.subtleSurface} px-3.5 py-2.5 flex items-center justify-between gap-3">
        <span class="text-xs font-medium">Waveform</span>
        <div class="inline-flex items-center gap-1">
          <button type="button" data-wave="sawtooth" class="wave-btn px-2 py-1 text-[11px] font-medium rounded">Saw</button>
          <button type="button" data-wave="square" class="wave-btn px-2 py-1 text-[11px] font-medium rounded">Square</button>
          <button type="button" data-wave="triangle" class="wave-btn px-2 py-1 text-[11px] font-medium rounded">Tri</button>
        </div>
      </div>
    </div>

    <div id="step-matrix" class="mt-4 space-y-2.5"></div>

    <footer class="mt-4 pt-3 border-t ${surface.isDark ? 'border-white/10' : 'border-slate-200'} flex items-center justify-between text-xs ${surface.mutedText}">
      <span>Click any cell to toggle Web Audio oscillator step</span>
      <span id="step-indicator" class="mono tabular-nums ${palette.textAccentClass}">Step 0 / 8</span>
    </footer>
  `;

  const inlineScript = `
    const TRACKS = [
      { name: 'Spark Arp', freq: 523.25, steps: [1,0,1,0,0,1,0,1] },
      { name: 'Phantasm', freq: 311.13, steps: [0,1,0,1,1,0,1,0] },
      { name: 'Sub Coil', freq: 130.81, steps: [1,0,0,0,1,0,1,0] }
    ];
    let bpm = 124;
    let waveform = 'sawtooth';
    let playing = false;
    let currentStep = -1;
    let timer = null;
    let audioCtx = null;

    const matrixEl = document.getElementById('step-matrix');
    const playBtn = document.getElementById('play-btn');
    const bpmSlider = document.getElementById('bpm-slider');
    const bpmReadout = document.getElementById('bpm-readout');
    const stepIndicator = document.getElementById('step-indicator');

    function ensureAudio() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function triggerTone(freq) {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = waveform;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    function render() {
      bpmReadout.textContent = bpm + ' BPM';
      stepIndicator.textContent = 'Step ' + (currentStep < 0 ? 0 : currentStep + 1) + ' / 8';

      document.querySelectorAll('.wave-btn').forEach((btn) => {
        const active = btn.getAttribute('data-wave') === waveform;
        btn.className = 'wave-btn px-2 py-1 text-[11px] font-medium rounded transition-colors ' +
          (active ? '${palette.btnClass}' : '${surface.mutedText}');
      });

      matrixEl.innerHTML = '';
      TRACKS.forEach((track) => {
        const row = document.createElement('div');
        row.className = 'grid grid-cols-12 gap-2 items-center';
        const label = document.createElement('div');
        label.className = 'col-span-3 text-xs font-semibold mono truncate';
        label.textContent = track.name;
        row.appendChild(label);

        const cells = document.createElement('div');
        cells.className = 'col-span-9 grid grid-cols-8 gap-1.5';
        track.steps.forEach((on, stepIdx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          const isPlayhead = stepIdx === currentStep;
          btn.className = 'h-9 rounded-md border transition-all ' +
            (on
              ? '${palette.btnClass} border-transparent'
              : '${surface.isDark ? 'bg-[#0B0D14] border-white/10 hover:border-white/25' : 'bg-slate-100 border-slate-300 hover:bg-slate-200'}') +
            (isPlayhead ? ' ring-2 ring-white/80 scale-[1.03]' : '');
          btn.onclick = () => {
            track.steps[stepIdx] = on ? 0 : 1;
            if (!on) triggerTone(track.freq);
            render();
          };
          cells.appendChild(btn);
        });
        row.appendChild(cells);
        matrixEl.appendChild(row);
      });
    }

    function tick() {
      currentStep = (currentStep + 1) % 8;
      TRACKS.forEach((track) => {
        if (track.steps[currentStep]) triggerTone(track.freq);
      });
      render();
    }

    function restartLoop() {
      if (timer) clearInterval(timer);
      if (playing) {
        const stepMs = (60 / bpm / 2) * 1000;
        timer = setInterval(tick, stepMs);
      }
    }

    playBtn.onclick = () => {
      ensureAudio();
      playing = !playing;
      playBtn.textContent = playing ? 'Stop Pattern' : 'Play Pattern';
      if (!playing) {
        currentStep = -1;
        if (timer) clearInterval(timer);
        render();
      } else {
        tick();
        restartLoop();
      }
    };

    bpmSlider.oninput = (e) => {
      bpm = Number(e.target.value);
      restartLoop();
      render();
    };

    document.querySelectorAll('.wave-btn').forEach((btn) => {
      btn.onclick = () => {
        waveform = btn.getAttribute('data-wave') || 'sawtooth';
        render();
      };
    });

    document.getElementById('clear-grid').onclick = () => {
      TRACKS.forEach((t) => { t.steps = [0,0,0,0,0,0,0,0]; });
      render();
    };

    render();
  `;

  const reactCode = `import { useEffect, useState } from 'react';

const FREQUENCIES = [
  { name: 'Spark Arp', hz: 523.25 },
  { name: 'Phantasm', hz: 311.13 },
  { name: 'Sub Coil', hz: 130.81 },
];

export function ${componentName}() {
  const [bpm, setBpm] = useState(124);
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [grid, setGrid] = useState<number[][]>([
    [1, 0, 1, 0, 0, 1, 0, 1],
    [0, 1, 0, 1, 1, 0, 1, 0],
    [1, 0, 0, 0, 1, 0, 1, 0],
  ]);

  useEffect(() => {
    if (!isPlaying) return;
    const ms = (60 / bpm / 2) * 1000;
    const id = setInterval(() => setStep((s) => (s + 1) % 8), ms);
    return () => clearInterval(id);
  }, [isPlaying, bpm]);

  return (
    <section className="max-w-3xl mx-auto rounded-xl border border-white/10 bg-[#11141E] p-6 text-slate-100">
      <header className="flex items-center justify-between pb-4 border-b border-white/10">
        <div>
          <h2 className="text-xl font-bold">${spec.title}</h2>
          <p className="text-xs text-slate-400 mt-1">${spec.goal}</p>
        </div>
        <button
          onClick={() => setIsPlaying((p) => !p)}
          className="px-4 py-1.5 text-xs font-semibold rounded-lg ${palette.btnClass}"
        >
          {isPlaying ? 'Stop Pattern' : 'Play Pattern'}
        </button>
      </header>
      <div className="mt-4 space-y-2.5">
        {FREQUENCIES.map((track, r) => (
          <div key={track.name} className="grid grid-cols-12 gap-2 items-center">
            <span className="col-span-3 text-xs font-mono">{track.name}</span>
            <div className="col-span-9 grid grid-cols-8 gap-1.5">
              {grid[r].map((active, c) => (
                <button
                  key={c}
                  onClick={() =>
                    setGrid((prev) =>
                      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? (v ? 0 : 1) : v)) : row))
                    )
                  }
                  className={\`h-8 rounded-md \${active ? '${palette.btnClass}' : 'bg-[#0B0D14] border border-white/10'} \${isPlaying && step === c ? 'ring-2 ring-white' : ''}\`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
`;

  return {
    html: buildHtmlShell(spec, themeMode, innerBody, inlineScript),
    reactCode,
  };
}

function synthesizeTimerPad(spec: ExtractedSpec, themeMode: ThemeMode): { html: string; reactCode: string } {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const componentName = toPascalCase(spec.title);

  const innerBody = `
    <header class="flex items-start justify-between gap-4 pb-4 border-b ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
      <div>
        <h1 class="text-xl font-bold tracking-tight">${escapeHtml(spec.title)}</h1>
        <p class="text-xs ${surface.mutedText} mt-1">${escapeHtml(spec.goal)}</p>
      </div>
      <div class="inline-flex gap-1 p-1 rounded-lg ${surface.subtleSurface}">
        <button type="button" data-mins="25" class="preset-min px-2.5 py-1 text-xs font-medium rounded ${palette.btnClass}">25m</button>
        <button type="button" data-mins="10" class="preset-min px-2.5 py-1 text-xs font-medium rounded ${surface.mutedText}">10m</button>
        <button type="button" data-mins="5" class="preset-min px-2.5 py-1 text-xs font-medium rounded ${surface.mutedText}">5m</button>
      </div>
    </header>
    <div class="mt-6 flex flex-col items-center justify-center py-6 rounded-xl ${surface.subtleSurface}">
      <div id="clock-display" class="text-5xl font-bold mono tabular-nums tracking-tight ${palette.textAccentClass}">25:00</div>
      <div class="mt-5 flex items-center gap-3">
        <button id="start-pause" type="button" class="px-5 py-2 text-xs font-semibold rounded-lg ${palette.btnClass}">Start Timer</button>
        <button id="reset-timer" type="button" class="px-4 py-2 text-xs font-medium rounded-lg border ${surface.isDark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'}">Reset</button>
      </div>
    </div>
  `;

  const inlineScript = `
    let totalSec = 25 * 60;
    let remaining = totalSec;
    let running = false;
    let intervalId = null;

    const display = document.getElementById('clock-display');
    const startBtn = document.getElementById('start-pause');

    function render() {
      const m = String(Math.floor(remaining / 60)).padStart(2, '0');
      const s = String(remaining % 60).padStart(2, '0');
      display.textContent = m + ':' + s;
      startBtn.textContent = running ? 'Pause' : 'Start Timer';
    }

    startBtn.onclick = () => {
      running = !running;
      if (running) {
        intervalId = setInterval(() => {
          if (remaining > 0) { remaining -= 1; render(); }
          else { running = false; clearInterval(intervalId); render(); }
        }, 1000);
      } else {
        clearInterval(intervalId);
      }
      render();
    };

    document.getElementById('reset-timer').onclick = () => {
      running = false;
      clearInterval(intervalId);
      remaining = totalSec;
      render();
    };

    document.querySelectorAll('.preset-min').forEach((btn) => {
      btn.onclick = () => {
        running = false;
        clearInterval(intervalId);
        totalSec = Number(btn.getAttribute('data-mins')) * 60;
        remaining = totalSec;
        render();
      };
    });

    render();
  `;

  const reactCode = `import { useEffect, useState } from 'react';

export function ${componentName}() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <section className="max-w-xl mx-auto rounded-xl border border-white/10 bg-[#11141E] p-6 text-slate-100 text-center">
      <h2 className="text-xl font-bold">${spec.title}</h2>
      <div className="my-6 text-5xl font-bold font-mono tabular-nums ${palette.textAccentClass}">{mm}:{ss}</div>
      <div className="flex justify-center gap-3">
        <button onClick={() => setRunning((r) => !r)} className="px-5 py-2 text-xs font-semibold rounded-lg ${palette.btnClass}">
          {running ? 'Pause' : 'Start Timer'}
        </button>
        <button onClick={() => { setRunning(false); setSeconds(25 * 60); }} className="px-4 py-2 text-xs rounded-lg border border-white/15">
          Reset
        </button>
      </div>
    </section>
  );
}
`;

  return {
    html: buildHtmlShell(spec, themeMode, innerBody, inlineScript),
    reactCode,
  };
}

function synthesizeNotePad(spec: ExtractedSpec, themeMode: ThemeMode): { html: string; reactCode: string } {
  const palette = ACCENT_PALETTES[spec.accent];
  const surface = buildThemeSurfaceClasses(themeMode, spec.showGridBackdrop);
  const componentName = toPascalCase(spec.title);

  const innerBody = `
    <header class="flex items-center justify-between gap-4 pb-4 border-b ${surface.isDark ? 'border-white/10' : 'border-slate-200'}">
      <div>
        <h1 class="text-xl font-bold tracking-tight">${escapeHtml(spec.title)}</h1>
        <p class="text-xs ${surface.mutedText} mt-1">${escapeHtml(spec.goal)}</p>
      </div>
      <span id="word-stats" class="text-xs font-semibold mono tabular-nums ${palette.textAccentClass}">0 words · 0 chars</span>
    </header>
    <textarea id="note-editor" rows="8" placeholder="Start writing your lab notes..." class="mt-4 w-full rounded-lg p-3.5 text-sm border ${surface.isDark ? 'bg-[#090A0F] border-white/15 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900'} focus:outline-none"></textarea>
    <div class="mt-3 flex justify-end gap-2">
      <button id="clear-note" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border ${surface.isDark ? 'border-white/15' : 'border-slate-300'}">Clear</button>
      <button id="copy-note" type="button" class="px-4 py-1.5 text-xs font-semibold rounded-lg ${palette.btnClass}">Copy Text</button>
    </div>
  `;

  const inlineScript = `
    const editor = document.getElementById('note-editor');
    const stats = document.getElementById('word-stats');
    function updateStats() {
      const text = editor.value.trim();
      const words = text ? text.split(/\\s+/).length : 0;
      stats.textContent = words + ' words · ' + editor.value.length + ' chars';
    }
    editor.addEventListener('input', updateStats);
    document.getElementById('clear-note').onclick = () => { editor.value = ''; updateStats(); };
    document.getElementById('copy-note').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(editor.value); };
    updateStats();
  `;

  const reactCode = `import { useState } from 'react';

export function ${componentName}() {
  const [text, setText] = useState('');
  const words = text.trim() ? text.trim().split(/\\s+/).length : 0;

  return (
    <section className="max-w-2xl mx-auto rounded-xl border border-white/10 bg-[#11141E] p-6 text-slate-100">
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <h2 className="text-xl font-bold">${spec.title}</h2>
        <span className="text-xs font-mono tabular-nums ${palette.textAccentClass}">{words} words · {text.length} chars</span>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className="mt-4 w-full rounded-lg bg-[#090A0F] border border-white/15 p-3 text-sm" />
    </section>
  );
}
`;

  return {
    html: buildHtmlShell(spec, themeMode, innerBody, inlineScript),
    reactCode,
  };
}

export function synthesizeWorkflowBuiltin(
  nodes: CanvasNode[],
  edges: NodeEdge[],
  themeMode: ThemeMode
): SynthesizedBundle {
  const spec = extractSpec(nodes, edges);
  const summary = buildArchitectureSummary(nodes, edges);

  let artifacts: { html: string; reactCode: string };
  if (spec.recipeId === 'crypto-pulse') {
    artifacts = synthesizeCryptoPulse(spec, themeMode);
  } else if (spec.recipeId === 'retro-terminal') {
    artifacts = synthesizeRetroTerminal(spec, themeMode);
  } else if (spec.recipeId === 'neural-calc') {
    artifacts = synthesizeNeuralCalc(spec, themeMode);
  } else if (spec.recipeId === 'tesla-sequencer') {
    artifacts = synthesizeTeslaSequencer(spec, themeMode);
  } else if (spec.recipeId === 'timer-pad') {
    artifacts = synthesizeTimerPad(spec, themeMode);
  } else if (spec.recipeId === 'note-pad') {
    artifacts = synthesizeNotePad(spec, themeMode);
  } else {
    artifacts = synthesizeCustomWorkbench(spec, themeMode);
  }

  return {
    html: artifacts.html,
    reactCode: artifacts.reactCode,
    recipeTitle: spec.title,
    exportFileName: spec.exportFileName,
    generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    engine: 'builtin',
    summary,
    highlights: [
      `Spark intent "${spec.title}" bound to ${spec.stateVars.length} merged state field(s).`,
      `Splice data flow configured as ${spec.dataFlow} across ${edges.length} nerve connection(s).`,
      `Flesh skin applied ${ACCENT_PALETTES[spec.accent].name} palette onto ${spec.layout} structure.`,
    ],
  };
}
