import type { CanvasNode, NodeEdge, RecipeId, ThemeMode } from '../types/necrospec';

export interface SharedGraphPayload {
  nodes: CanvasNode[];
  edges: NodeEdge[];
  themeMode: ThemeMode;
  activeRecipe: RecipeId;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
  const binary = atob(base64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeGraphToHash(payload: SharedGraphPayload): string {
  const json = JSON.stringify(payload);
  return `#spec=${toBase64Url(json)}`;
}

export function decodeGraphFromHash(hash: string): SharedGraphPayload | null {
  try {
    if (!hash || !hash.startsWith('#spec=')) return null;
    const raw = fromBase64Url(hash.slice('#spec='.length));
    const parsed = JSON.parse(raw) as Partial<SharedGraphPayload>;
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
      return null;
    }
    const themeMode: ThemeMode =
      parsed.themeMode === 'clean-blueprint' ? 'clean-blueprint' : 'franken-lab';
    const activeRecipe: RecipeId = parsed.activeRecipe ?? 'custom';
    return {
      nodes: parsed.nodes as CanvasNode[],
      edges: parsed.edges as NodeEdge[],
      themeMode,
      activeRecipe,
    };
  } catch {
    return null;
  }
}

export function generateKiroSpecMarkdown(nodes: CanvasNode[], edges: NodeEdge[]): string {
  const sparks = nodes.filter((n): n is Extract<CanvasNode, { type: 'spark' }> => n.type === 'spark');
  const splices = nodes.filter((n): n is Extract<CanvasNode, { type: 'splice' }> => n.type === 'splice');
  const fleshes = nodes.filter((n): n is Extract<CanvasNode, { type: 'flesh' }> => n.type === 'flesh');
  const reanimates = nodes.filter(
    (n): n is Extract<CanvasNode, { type: 'reanimate' }> => n.type === 'reanimate'
  );

  const title =
    sparks.map((s) => s.data.title.trim()).filter(Boolean).join(' × ') || 'NecroSpec Component';
  const goals = sparks.map((s) => `- ${s.data.goal.trim()}`).join('\n') || '- Interactive component';
  const stateLines =
    splices
      .flatMap((s) => s.data.stateVars)
      .map((v) => `- \`${v.key}\` (${v.type}) = \`${v.initialValue}\``)
      .join('\n') || '- No explicit state variables';

  const flesh = fleshes[fleshes.length - 1];
  const reanimate = reanimates[reanimates.length - 1];
  const nodeMap = new Map(nodes.map((n) => [n.id, n.label]));
  const edgeLines =
    edges
      .map((e) => `- \`${nodeMap.get(e.from) ?? e.from}\` -> \`${nodeMap.get(e.to) ?? e.to}\``)
      .join('\n') || '- Standalone nodes (no active nerve connectors)';

  return `# ${title} — Kiro Component Specification

## 1. Spark Intent
${goals}

## 2. Splice State Contract
- **Data Flow**: ${splices[splices.length - 1]?.data.dataFlow ?? 'reactive-local'}
- **Variables**:
${stateLines}

## 3. Flesh UI & Theme Steering
- **Layout**: ${flesh?.data.layout ?? 'split-instrument'}
- **Accent Spectrum**: ${flesh?.data.accent ?? 'bio-emerald'}
- **Motion Profile**: ${flesh?.data.motion ?? 'crisp'}
- **Compact Density**: ${flesh?.data.compactDensity ? 'enabled' : 'disabled'}

## 4. Reanimate Bundle Target
- **Target**: ${reanimate?.data.target ?? 'html-tailwind'}
- **Export Slug**: \`${reanimate?.data.exportFileName ?? 'necrospec-component'}\`
- **Strict Focus & ARIA**: ${reanimate?.data.strictA11y !== false ? 'enabled' : 'disabled'}

## 5. Nerve Pipeline Topology (${nodes.length} nodes · ${edges.length} edges)
${edgeLines}
`;
}
