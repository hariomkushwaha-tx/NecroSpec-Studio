import type { CanvasNode, NodeEdge, RecipeId } from '../types/necrospec';

export interface PresetRecipe {
  id: Exclude<RecipeId, 'custom'>;
  name: string;
  shortDesc: string;
  nodes: CanvasNode[];
  edges: NodeEdge[];
}

export const PRESET_RECIPES: PresetRecipe[] = [
  {
    id: 'crypto-pulse',
    name: 'Crypto Pulse Widget',
    shortDesc: 'Live multi-asset ticker with orderbook delta and sparkline',
    nodes: [
      {
        id: 'node-spark-1',
        type: 'spark',
        label: 'Spark: Market Intent',
        x: 32,
        y: 68,
        data: {
          title: 'Crypto Pulse Widget',
          goal: 'Build a live multi-asset crypto pulse monitor with instant pair switching, simulated price ticks, spread telemetry, and quick buy/watch alerts.',
          recipeId: 'crypto-pulse',
        },
      },
      {
        id: 'node-splice-1',
        type: 'splice',
        label: 'Splice: Stream & State',
        x: 278,
        y: 136,
        data: {
          dataFlow: 'simulated-stream',
          interactiveRule: 'Auto-tick selected asset every 1.5s; allow manual pulse boost and watchlist pinning.',
          stateVars: [
            { id: 'sv-1', key: 'activePair', type: 'string', initialValue: 'ETH-USD' },
            { id: 'sv-2', key: 'streamPaused', type: 'boolean', initialValue: 'false' },
            { id: 'sv-3', key: 'alertThreshold', type: 'number', initialValue: '3450' },
          ],
        },
      },
      {
        id: 'node-flesh-1',
        type: 'flesh',
        label: 'Flesh: Lab Instrument',
        x: 524,
        y: 68,
        data: {
          layout: 'split-instrument',
          accent: 'bio-emerald',
          motion: 'crisp',
          compactDensity: false,
          showGridBackdrop: true,
        },
      },
      {
        id: 'node-reanimate-1',
        type: 'reanimate',
        label: 'Reanimate: Bundle',
        x: 770,
        y: 136,
        data: {
          target: 'html-tailwind',
          exportFileName: 'crypto-pulse-widget',
          includeSampleData: true,
          strictA11y: true,
        },
      },
    ],
    edges: [
      { id: 'edge-1', from: 'node-spark-1', to: 'node-splice-1' },
      { id: 'edge-2', from: 'node-splice-1', to: 'node-flesh-1' },
      { id: 'edge-3', from: 'node-flesh-1', to: 'node-reanimate-1' },
    ],
  },
  {
    id: 'retro-terminal',
    name: 'Retro Terminal Tasker',
    shortDesc: 'Keyboard-first command queue with priority filters',
    nodes: [
      {
        id: 'node-spark-2',
        type: 'spark',
        label: 'Spark: CLI Tasker',
        x: 32,
        y: 68,
        data: {
          title: 'Retro Terminal Tasker',
          goal: 'Create a fast keyboard-driven developer command queue where users add tasks, toggle completion, filter by priority, and clear done items.',
          recipeId: 'retro-terminal',
        },
      },
      {
        id: 'node-splice-2',
        type: 'splice',
        label: 'Splice: Queue State',
        x: 278,
        y: 136,
        data: {
          dataFlow: 'persistent-storage',
          interactiveRule: 'Parse priority flags (!p1, !p2), track completion percentage, and support instant command entry.',
          stateVars: [
            { id: 'sv-4', key: 'tasks', type: 'array', initialValue: '3 seeded ops' },
            { id: 'sv-5', key: 'filterMode', type: 'string', initialValue: 'all' },
            { id: 'sv-6', key: 'soundCue', type: 'boolean', initialValue: 'true' },
          ],
        },
      },
      {
        id: 'node-flesh-2',
        type: 'flesh',
        label: 'Flesh: CRT Console',
        x: 524,
        y: 68,
        data: {
          layout: 'terminal-console',
          accent: 'amber-volt',
          motion: 'crisp',
          compactDensity: true,
          showGridBackdrop: true,
        },
      },
      {
        id: 'node-reanimate-2',
        type: 'reanimate',
        label: 'Reanimate: Bundle',
        x: 770,
        y: 136,
        data: {
          target: 'react-tsx',
          exportFileName: 'retro-terminal-tasker',
          includeSampleData: true,
          strictA11y: true,
        },
      },
    ],
    edges: [
      { id: 'edge-4', from: 'node-spark-2', to: 'node-splice-2' },
      { id: 'edge-5', from: 'node-splice-2', to: 'node-flesh-2' },
      { id: 'edge-6', from: 'node-flesh-2', to: 'node-reanimate-2' },
    ],
  },
  {
    id: 'neural-calc',
    name: 'AI Neural Calculator',
    shortDesc: 'Interactive perceptron weight and activation workbench',
    nodes: [
      {
        id: 'node-spark-3',
        type: 'spark',
        label: 'Spark: Perceptron Lab',
        x: 32,
        y: 68,
        data: {
          title: 'AI Neural Calculator',
          goal: 'Construct an interactive single-neuron forward-pass calculator with input sliders, synaptic weights, bias tuning, and activation curve selection.',
          recipeId: 'neural-calc',
        },
      },
      {
        id: 'node-splice-3',
        type: 'splice',
        label: 'Splice: Forward Pass',
        x: 278,
        y: 136,
        data: {
          dataFlow: 'reactive-local',
          interactiveRule: 'Compute weighted sum z = w1*x1 + w2*x2 + b and evaluate Sigmoid, ReLU, or Tanh in real time.',
          stateVars: [
            { id: 'sv-7', key: 'inputs', type: 'array', initialValue: '[0.75, 0.40]' },
            { id: 'sv-8', key: 'bias', type: 'number', initialValue: '-0.15' },
            { id: 'sv-9', key: 'activationFn', type: 'string', initialValue: 'sigmoid' },
          ],
        },
      },
      {
        id: 'node-flesh-3',
        type: 'flesh',
        label: 'Flesh: Spectral Bento',
        x: 524,
        y: 68,
        data: {
          layout: 'bento-grid',
          accent: 'spectral-violet',
          motion: 'kinetic',
          compactDensity: false,
          showGridBackdrop: true,
        },
      },
      {
        id: 'node-reanimate-3',
        type: 'reanimate',
        label: 'Reanimate: Bundle',
        x: 770,
        y: 136,
        data: {
          target: 'html-tailwind',
          exportFileName: 'ai-neural-calculator',
          includeSampleData: true,
          strictA11y: true,
        },
      },
    ],
    edges: [
      { id: 'edge-7', from: 'node-spark-3', to: 'node-splice-3' },
      { id: 'edge-8', from: 'node-splice-3', to: 'node-flesh-3' },
      { id: 'edge-9', from: 'node-flesh-3', to: 'node-reanimate-3' },
    ],
  },
  {
    id: 'tesla-sequencer',
    name: 'Tesla Beat Sequencer',
    shortDesc: '8-step Web Audio lab synthesizer with BPM and waveform tuning',
    nodes: [
      {
        id: 'node-spark-4',
        type: 'spark',
        label: 'Spark: Kiroween Synth',
        x: 32,
        y: 68,
        data: {
          title: 'Tesla Beat Sequencer',
          goal: 'Build a live 8-step Web Audio synthesizer with toggleable haunted tracks, adjustable BPM, waveform selector, and step playhead visualization.',
          recipeId: 'tesla-sequencer',
        },
      },
      {
        id: 'node-splice-4',
        type: 'splice',
        label: 'Splice: Step Matrix',
        x: 278,
        y: 136,
        data: {
          dataFlow: 'simulated-stream',
          interactiveRule: 'Clock 8-step grid at BPM interval and trigger polyphonic Web Audio oscillators on active cells.',
          stateVars: [
            { id: 'sv-10', key: 'bpm', type: 'number', initialValue: '124' },
            { id: 'sv-11', key: 'waveform', type: 'string', initialValue: 'sawtooth' },
            { id: 'sv-12', key: 'isPlaying', type: 'boolean', initialValue: 'false' },
          ],
        },
      },
      {
        id: 'node-flesh-4',
        type: 'flesh',
        label: 'Flesh: Bio-Console',
        x: 524,
        y: 68,
        data: {
          layout: 'bento-grid',
          accent: 'bio-emerald',
          motion: 'crisp',
          compactDensity: false,
          showGridBackdrop: true,
        },
      },
      {
        id: 'node-reanimate-4',
        type: 'reanimate',
        label: 'Reanimate: Bundle',
        x: 770,
        y: 136,
        data: {
          target: 'html-tailwind',
          exportFileName: 'tesla-beat-sequencer',
          includeSampleData: true,
          strictA11y: true,
        },
      },
    ],
    edges: [
      { id: 'edge-10', from: 'node-spark-4', to: 'node-splice-4' },
      { id: 'edge-11', from: 'node-splice-4', to: 'node-flesh-4' },
      { id: 'edge-12', from: 'node-flesh-4', to: 'node-reanimate-4' },
    ],
  },
];

export function clonePresetNodes(recipeId: Exclude<RecipeId, 'custom'>): {
  nodes: CanvasNode[];
  edges: NodeEdge[];
} {
  const preset = PRESET_RECIPES.find((r) => r.id === recipeId) ?? PRESET_RECIPES[0];
  return {
    nodes: JSON.parse(JSON.stringify(preset.nodes)) as CanvasNode[],
    edges: JSON.parse(JSON.stringify(preset.edges)) as NodeEdge[],
  };
}
