import { useEffect, useState } from 'react';
import { Check, Dices, Ghost, Moon, RotateCcw, Share2, Sun, Undo2, Volume2, VolumeX, Workflow } from 'lucide-react';
import { FrankenCanvas } from './components/FrankenCanvas';
import { LabGuidePopover } from './components/LabGuidePopover';
import { LivePreviewPanel, type PreviewTab } from './components/LivePreviewPanel';
import { NodeInspector } from './components/NodeInspector';
import { NodePalette } from './components/NodePalette';
import { SpecModal } from './components/SpecModal';
import { TopBar } from './components/TopBar';
import { clonePresetNodes, PRESET_RECIPES } from './engine/presets';
import { buildArchitectureSummary, synthesizeWorkflowBuiltin } from './engine/synthesizer';
import { decodeGraphFromHash, encodeGraphToHash } from './utils/shareGraph';
import { playReanimateSpark } from './utils/soundFx';
import type {
  CanvasNode,
  FleshAccent,
  FleshLayout,
  FleshMotion,
  NodeEdge,
  NodeType,
  RecipeId,
  SynthesisMode,
  SynthesizedBundle,
  ThemeMode,
} from './types/necrospec';

function createDefaultNode(type: NodeType, x: number, y: number): CanvasNode {
  const id = `node-${type}-${Date.now()}`;
  switch (type) {
    case 'spark':
      return {
        id,
        type: 'spark',
        label: 'Spark: Custom Idea',
        x,
        y,
        data: {
          title: 'Reactive Telemetry Card',
          goal: 'Build an interactive status workbench with live state toggles and numeric counters.',
          recipeId: 'custom',
        },
      };
    case 'splice':
      return {
        id,
        type: 'splice',
        label: 'Splice: Custom State',
        x,
        y,
        data: {
          dataFlow: 'reactive-local',
          interactiveRule: 'Update state fields immediately on user click or input.',
          stateVars: [
            { id: `sv-${Date.now()}-1`, key: 'activeMode', type: 'string', initialValue: 'nominal' },
            { id: `sv-${Date.now()}-2`, key: 'pulseCount', type: 'number', initialValue: '4' },
          ],
        },
      };
    case 'flesh':
      return {
        id,
        type: 'flesh',
        label: 'Flesh: UI Skin',
        x,
        y,
        data: {
          layout: 'split-instrument',
          accent: 'spectral-violet',
          motion: 'crisp',
          compactDensity: false,
          showGridBackdrop: true,
        },
      };
    case 'reanimate':
      return {
        id,
        type: 'reanimate',
        label: 'Reanimate: Output',
        x,
        y,
        data: {
          target: 'html-tailwind',
          exportFileName: 'custom-necrospec-widget',
          includeSampleData: true,
          strictA11y: true,
        },
      };
  }
}

export default function App() {
  const shared =
    typeof window !== 'undefined' ? decodeGraphFromHash(window.location.hash) : null;
  const fallbackPreset = clonePresetNodes('crypto-pulse');
  const initialNodes = shared?.nodes ?? fallbackPreset.nodes;
  const initialEdges = shared?.edges ?? fallbackPreset.edges;
  const initialTheme: ThemeMode = shared?.themeMode ?? 'franken-lab';
  const initialRecipe: RecipeId = shared?.activeRecipe ?? 'crypto-pulse';

  const [themeMode, setThemeMode] = useState<ThemeMode>(initialTheme);
  const [nodes, setNodes] = useState<CanvasNode[]>(initialNodes);
  const [edges, setEdges] = useState<NodeEdge[]>(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(initialNodes[0]?.id ?? null);
  const [linkingFromId, setLinkingFromId] = useState<string | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<RecipeId>(initialRecipe);

  const [synthesisMode, setSynthesisMode] = useState<SynthesisMode>('builtin');
  const [geminiAvailable, setGeminiAvailable] = useState<boolean>(false);
  const [isReanimating, setIsReanimating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [previewTab, setPreviewTab] = useState<PreviewTab>('sandbox');
  const [activeSection, setActiveSection] = useState<'canvas' | 'recipes' | 'architecture' | 'specs'>('canvas');
  const [specModalOpen, setSpecModalOpen] = useState<boolean>(false);
  const [labGuideOpen, setLabGuideOpen] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<'canvas' | 'inspector' | 'preview'>('canvas');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [history, setHistory] = useState<Array<{ nodes: CanvasNode[]; edges: NodeEdge[] }>>([]);

  const pushHistory = (currNodes: CanvasNode[], currEdges: NodeEdge[]) => {
    setHistory((prev) => [
      ...prev.slice(-14),
      {
        nodes: JSON.parse(JSON.stringify(currNodes)) as CanvasNode[],
        edges: JSON.parse(JSON.stringify(currEdges)) as NodeEdge[],
      },
    ]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setNodes(previous.nodes);
    setEdges(previous.edges);
    setSelectedNodeId(previous.nodes[0]?.id ?? null);
  };

  const [bundle, setBundle] = useState<SynthesizedBundle>(() =>
    synthesizeWorkflowBuiltin(initialNodes, initialEdges, initialTheme)
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'franken-lab');
  }, [themeMode]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { geminiConfigured?: boolean } | null) => {
        setGeminiAvailable(Boolean(data?.geminiConfigured));
      })
      .catch(() => {
        setGeminiAvailable(false);
      });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const triggerPulseAndSynthesize = async (
    nextNodes: CanvasNode[],
    nextEdges: NodeEdge[],
    modeOverride?: SynthesisMode,
    nextTheme?: ThemeMode
  ) => {
    const activeMode = modeOverride ?? synthesisMode;
    const activeTheme = nextTheme ?? themeMode;
    setErrorMessage(null);
    setIsReanimating(true);
    if (soundEnabled) {
      playReanimateSpark();
    }

    if (activeMode === 'builtin') {
      await new Promise((resolve) => setTimeout(resolve, 420));
      setBundle(synthesizeWorkflowBuiltin(nextNodes, nextEdges, activeTheme));
      setIsReanimating(false);
      return;
    }

    try {
      const response = await fetch('/api/reanimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes: nextNodes, edges: nextEdges }),
      });

      const rawText = await response.text();
      let payload: {
        html?: string;
        reactCode?: string;
        highlights?: string[];
        error?: string;
      } = {};
      try {
        payload = JSON.parse(rawText);
      } catch {
        payload = { error: 'Server returned an unexpected response.' };
      }

      if (!response.ok || !payload.html || !payload.reactCode) {
        setErrorMessage(
          payload.error || 'Gemini synthesis failed. You can run Built-in Engine instead.'
        );
        setIsReanimating(false);
        return;
      }

      const sparkNode = nextNodes.find((n): n is Extract<CanvasNode, { type: 'spark' }> => n.type === 'spark');
      const reanimateNode = nextNodes.find((n): n is Extract<CanvasNode, { type: 'reanimate' }> => n.type === 'reanimate');

      setBundle({
        html: payload.html,
        reactCode: payload.reactCode,
        recipeTitle: sparkNode?.data.title || 'Gemini Synthesized Widget',
        exportFileName: reanimateNode?.data.exportFileName || 'gemini-necrospec-app',
        generatedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        engine: 'gemini',
        summary: buildArchitectureSummary(nextNodes, nextEdges),
        highlights: payload.highlights ?? [
          'Synthesized via server-side Gemini 4 Hydrogen graph compiler.',
        ],
      });
    } catch {
      setErrorMessage('Network error reaching /api/reanimate. Switch to Built-in Engine to continue.');
    } finally {
      setIsReanimating(false);
    }
  };

  const handleApplyPreset = (recipeId: Exclude<RecipeId, 'custom'>) => {
    pushHistory(nodes, edges);
    const cloned = clonePresetNodes(recipeId);
    setNodes(cloned.nodes);
    setEdges(cloned.edges);
    setActiveRecipe(recipeId);
    setSelectedNodeId(cloned.nodes[0]?.id ?? null);
    setLinkingFromId(null);
    void triggerPulseAndSynthesize(cloned.nodes, cloned.edges, 'builtin');
  };

  const handleAddNode = (type: NodeType, customX?: number, customY?: number) => {
    pushHistory(nodes, edges);
    const maxX = nodes.reduce((acc, n) => Math.max(acc, n.x), -214);
    const lastNode = nodes[nodes.length - 1];
    const x = customX ?? (nodes.length > 0 ? maxX + 246 : 32);
    const y = customY ?? (lastNode ? (lastNode.y > 100 ? 68 : 136) : 84);
    const created = createDefaultNode(type, x, y);

    const nextNodes = [...nodes, created];
    const nextEdges = lastNode
      ? [...edges, { id: `edge-${Date.now()}`, from: lastNode.id, to: created.id }]
      : edges;

    setNodes(nextNodes);
    setEdges(nextEdges);
    setSelectedNodeId(created.id);
  };

  const handleMoveNode = (id: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y } : n)));
  };

  const handleDeleteNode = (id: string) => {
    pushHistory(nodes, edges);
    const incoming = edges.filter((e) => e.to === id);
    const outgoing = edges.filter((e) => e.from === id);
    const remainingEdges = edges.filter((e) => e.from !== id && e.to !== id);

    // Bridge upstream to downstream automatically if deleted node was inline
    if (incoming.length === 1 && outgoing.length === 1) {
      remainingEdges.push({
        id: `edge-bridge-${Date.now()}`,
        from: incoming[0].from,
        to: outgoing[0].to,
      });
    }

    const remainingNodes = nodes.filter((n) => n.id !== id);
    setNodes(remainingNodes);
    setEdges(remainingEdges);
    if (selectedNodeId === id) {
      setSelectedNodeId(remainingNodes[0]?.id ?? null);
    }
    if (linkingFromId === id) {
      setLinkingFromId(null);
    }
  };

  const handleUpdateNode = (updated: CanvasNode) => {
    setNodes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    if (updated.type === 'spark' && updated.data.recipeId === 'custom') {
      setActiveRecipe('custom');
    }
  };

  const handlePortClick = (nodeId: string, port: 'in' | 'out') => {
    if (port === 'out') {
      setLinkingFromId((curr) => (curr === nodeId ? null : nodeId));
      return;
    }
    if (linkingFromId && linkingFromId !== nodeId) {
      const exists = edges.some((e) => e.from === linkingFromId && e.to === nodeId);
      if (!exists) {
        setEdges((prev) => [
          ...prev,
          { id: `edge-${Date.now()}`, from: linkingFromId, to: nodeId },
        ]);
      }
      setLinkingFromId(null);
    }
  };

  const handleDeleteEdge = (edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
  };

  const handleAutoWire = () => {
    pushHistory(nodes, edges);
    const order: Record<NodeType, number> = {
      spark: 0,
      splice: 1,
      flesh: 2,
      reanimate: 3,
    };
    const sorted = [...nodes].sort((a, b) => order[a.type] - order[b.type]);
    const aligned = sorted.map((node, index) => ({
      ...node,
      x: 32 + index * 246,
      y: index % 2 === 0 ? 68 : 136,
    }));
    const wired: NodeEdge[] = [];
    for (let i = 0; i < aligned.length - 1; i++) {
      wired.push({
        id: `edge-auto-${Date.now()}-${i}`,
        from: aligned[i].id,
        to: aligned[i + 1].id,
      });
    }
    setNodes(aligned);
    setEdges(wired);
    setLinkingFromId(null);
  };

  const handleMutateFlesh = () => {
    pushHistory(nodes, edges);
    const layouts: FleshLayout[] = ['split-instrument', 'bento-grid', 'terminal-console'];
    const accents: FleshAccent[] = ['bio-emerald', 'spectral-violet', 'amber-volt', 'slate-minimal'];
    const motions: FleshMotion[] = ['crisp', 'kinetic', 'static'];
    const nextNodes = nodes.map((node) => {
      if (node.type !== 'flesh') return node;
      const nextLayout = layouts[(layouts.indexOf(node.data.layout) + 1) % layouts.length];
      const nextAccent = accents[(accents.indexOf(node.data.accent) + 1) % accents.length];
      const nextMotion = motions[(motions.indexOf(node.data.motion) + 1) % motions.length];
      return {
        ...node,
        data: {
          ...node.data,
          layout: nextLayout,
          accent: nextAccent,
          motion: nextMotion,
        },
      };
    });
    setNodes(nextNodes);
    void triggerPulseAndSynthesize(nextNodes, edges, 'builtin');
  };

  const handleShareGraph = async () => {
    const hash = encodeGraphToHash({ nodes, edges, themeMode, activeRecipe });
    window.history.replaceState(null, '', hash);
    const fullUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    }
  };

  const handleThemeToggle = (nextTheme: ThemeMode) => {
    setThemeMode(nextTheme);
    if (bundle.engine === 'builtin') {
      setBundle(synthesizeWorkflowBuiltin(nodes, edges, nextTheme));
    }
  };

  const handleNavigate = (section: 'canvas' | 'recipes' | 'architecture' | 'specs') => {
    setActiveSection(section);
    if (section === 'architecture') {
      setPreviewTab('architecture');
      setMobilePane('preview');
    } else if (section === 'specs') {
      setSpecModalOpen(true);
    } else if (section === 'recipes') {
      const currentIdx = PRESET_RECIPES.findIndex((r) => r.id === activeRecipe);
      const nextRecipe = PRESET_RECIPES[(currentIdx + 1) % PRESET_RECIPES.length];
      handleApplyPreset(nextRecipe.id);
    } else {
      setMobilePane('canvas');
    }
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-50 dark:bg-[#090A0F] text-slate-900 dark:text-slate-100">
      <TopBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onReanimate={() => void triggerPulseAndSynthesize(nodes, edges)}
        isReanimating={isReanimating}
      />

      {/* Workspace Toolbar */}
      <div className="px-4 lg:px-5 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#0B0D14] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap">
            Recipes:
          </span>
          <div className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-[#141724]">
            {PRESET_RECIPES.map((recipe) => {
              const active = activeRecipe === recipe.id;
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => handleApplyPreset(recipe.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {recipe.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleAutoWire}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            <Workflow className="w-3 h-3" aria-hidden="true" />
            Auto-Wire
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Undo2 className="w-3 h-3" aria-hidden="true" />
            Undo
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset(activeRecipe === 'custom' ? 'crypto-pulse' : activeRecipe)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleMutateFlesh}
            title="Cycle Flesh skin layout, accent & motion and reanimate"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            <Dices className="w-3 h-3 text-amber-500" aria-hidden="true" />
            Mutate
          </button>

          <button
            type="button"
            onClick={() => void handleShareGraph()}
            title="Copy shareable workflow link"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            {shareCopied ? (
              <Check className="w-3 h-3 text-emerald-500" aria-hidden="true" />
            ) : (
              <Share2 className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{shareCopied ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLabGuideOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            <Ghost className="w-3.5 h-3.5 text-violet-500" aria-hidden="true" />
            Lab Guide
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Mute spark sound' : 'Enable spark sound'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
          {/* Synthesis Mode Toggle */}
          <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-[#141724]">
            <button
              type="button"
              onClick={() => {
                setSynthesisMode('builtin');
                setErrorMessage(null);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                synthesisMode === 'builtin'
                  ? 'bg-white dark:bg-[#1E2336] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Built-in Engine
            </button>
            <button
              type="button"
              onClick={() => setSynthesisMode('gemini')}
              title={
                geminiAvailable
                  ? 'Use server-side Gemini 4 Hydrogen synthesis'
                  : 'Requires GEMINI_API_KEY in server environment'
              }
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                synthesisMode === 'gemini'
                  ? 'bg-white dark:bg-[#1E2336] text-violet-700 dark:text-violet-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Gemini AI{geminiAvailable ? '' : ' (Server Key)'}
            </button>
          </div>

          {/* Dual Theme Toggle: Franken-Lab vs Clean Blueprint */}
          <div
            role="group"
            aria-label="Theme Switcher"
            className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-[#141724]"
          >
            <button
              type="button"
              onClick={() => handleThemeToggle('franken-lab')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                themeMode === 'franken-lab'
                  ? 'bg-slate-900 text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Moon className="w-3 h-3" aria-hidden="true" />
              Franken-Lab
            </button>
            <button
              type="button"
              onClick={() => handleThemeToggle('clean-blueprint')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                themeMode === 'clean-blueprint'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sun className="w-3 h-3" aria-hidden="true" />
              Clean Blueprint
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="lg:hidden px-4 py-2 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D0F17] flex items-center gap-1">
        {(['canvas', 'inspector', 'preview'] as const).map((pane) => (
          <button
            key={pane}
            type="button"
            onClick={() => setMobilePane(pane)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap ${
              mobilePane === pane
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {pane}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSpecModalOpen(true)}
          className="px-3 py-1.5 text-xs font-medium rounded-md text-violet-700 dark:text-violet-300 bg-violet-500/10 whitespace-nowrap"
        >
          Specs
        </button>
      </div>

      {/* 3-Column Workbench */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <div className={mobilePane === 'canvas' ? 'block lg:flex' : 'hidden lg:flex'}>
          <NodePalette
            onAddNode={(type) => handleAddNode(type)}
            nodeCount={nodes.length}
            edgeCount={edges.length}
          />
        </div>

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className={mobilePane === 'canvas' ? 'flex-1 flex flex-col min-h-0' : 'hidden lg:flex lg:flex-1 lg:flex-col lg:min-h-0'}>
            <FrankenCanvas
              nodes={nodes}
              edges={edges}
              selectedNodeId={selectedNodeId}
              linkingFromId={linkingFromId}
              isReanimating={isReanimating}
              themeMode={themeMode}
              onSelectNode={(id) => setSelectedNodeId(id)}
              onMoveNode={handleMoveNode}
              onDeleteNode={handleDeleteNode}
              onDropNewNode={(type, x, y) => handleAddNode(type, x, y)}
              onPortClick={handlePortClick}
              onDeleteEdge={handleDeleteEdge}
              onAutoWire={handleAutoWire}
            />
          </div>

          <div className={mobilePane === 'inspector' ? 'block lg:block' : 'hidden lg:block'}>
            <NodeInspector
              node={selectedNode}
              onUpdateNode={handleUpdateNode}
              onApplyPreset={handleApplyPreset}
            />
          </div>
        </main>

        <div className={mobilePane === 'preview' ? 'flex flex-1 lg:flex-initial min-h-0' : 'hidden lg:flex min-h-0'}>
          <LivePreviewPanel
            bundle={bundle}
            nodes={nodes}
            edges={edges}
            activeTab={previewTab}
            onTabChange={setPreviewTab}
            onReanimate={() => void triggerPulseAndSynthesize(nodes, edges)}
            onFallbackBuiltin={() => {
              setSynthesisMode('builtin');
              void triggerPulseAndSynthesize(nodes, edges, 'builtin');
            }}
            isReanimating={isReanimating}
            errorMessage={errorMessage}
          />
        </div>
      </div>

      <SpecModal
        open={specModalOpen}
        onClose={() => setSpecModalOpen(false)}
        nodes={nodes}
        edges={edges}
      />

      <LabGuidePopover
        open={labGuideOpen}
        onClose={() => setLabGuideOpen(false)}
        onQuickReanimate={() => void triggerPulseAndSynthesize(nodes, edges)}
        onOpenSpecs={() => setSpecModalOpen(true)}
      />
    </div>
  );
}
