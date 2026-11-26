export type NodeType = 'spark' | 'splice' | 'flesh' | 'reanimate';

export type ThemeMode = 'franken-lab' | 'clean-blueprint';

export type SynthesisMode = 'builtin' | 'gemini';

export type RecipeId = 'crypto-pulse' | 'retro-terminal' | 'neural-calc' | 'tesla-sequencer' | 'custom';

export type DataFlowMode = 'reactive-local' | 'simulated-stream' | 'persistent-storage';

export type FleshLayout = 'bento-grid' | 'terminal-console' | 'split-instrument';

export type FleshAccent = 'bio-emerald' | 'spectral-violet' | 'amber-volt' | 'slate-minimal';

export type FleshMotion = 'crisp' | 'kinetic' | 'static';

export type ReanimateTarget = 'html-tailwind' | 'react-tsx';

export interface StateVarDefinition {
  id: string;
  key: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  initialValue: string;
}

export interface SparkNodeData {
  title: string;
  goal: string;
  recipeId: RecipeId;
}

export interface SpliceNodeData {
  dataFlow: DataFlowMode;
  stateVars: StateVarDefinition[];
  interactiveRule: string;
}

export interface FleshNodeData {
  layout: FleshLayout;
  accent: FleshAccent;
  motion: FleshMotion;
  compactDensity: boolean;
  showGridBackdrop: boolean;
}

export interface ReanimateNodeData {
  target: ReanimateTarget;
  exportFileName: string;
  includeSampleData: boolean;
  strictA11y: boolean;
}

export type CanvasNode =
  | {
      id: string;
      type: 'spark';
      label: string;
      x: number;
      y: number;
      data: SparkNodeData;
    }
  | {
      id: string;
      type: 'splice';
      label: string;
      x: number;
      y: number;
      data: SpliceNodeData;
    }
  | {
      id: string;
      type: 'flesh';
      label: string;
      x: number;
      y: number;
      data: FleshNodeData;
    }
  | {
      id: string;
      type: 'reanimate';
      label: string;
      x: number;
      y: number;
      data: ReanimateNodeData;
    };

export interface NodeEdge {
  id: string;
  from: string;
  to: string;
}

export interface ArchitectureStage {
  nodeId: string;
  type: NodeType;
  label: string;
  summary: string;
  bindings: string[];
}

export interface ArchitectureSummary {
  stages: ArchitectureStage[];
  totalNodes: number;
  totalEdges: number;
  stateKeys: string[];
  accentToken: FleshAccent;
  layoutModel: FleshLayout;
  dataFlow: DataFlowMode;
}

export interface SynthesizedBundle {
  html: string;
  reactCode: string;
  recipeTitle: string;
  exportFileName: string;
  generatedAt: string;
  engine: SynthesisMode;
  summary: ArchitectureSummary;
  highlights: string[];
}
