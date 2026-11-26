import JSZip from 'jszip';
import type { CanvasNode, NodeEdge, SynthesizedBundle } from '../types/necrospec';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadStandaloneHtml(bundle: SynthesizedBundle) {
  const slug = bundle.exportFileName || 'necrospec-component';
  const blob = new Blob([bundle.html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, `${slug}.html`);
}

export async function downloadProjectZip(
  bundle: SynthesizedBundle,
  nodes: CanvasNode[],
  edges: NodeEdge[]
) {
  const slug = bundle.exportFileName || 'necrospec-component';
  const zip = new JSZip();

  zip.file('index.html', bundle.html);
  zip.file('src/Component.tsx', bundle.reactCode);
  zip.file(
    'package.json',
    JSON.stringify(
      {
        name: slug,
        version: '0.1.0',
        private: true,
        type: 'module',
        scripts: {
          dev: 'vite',
          build: 'vite build',
        },
        dependencies: {
          react: '^19.0.1',
          'react-dom': '^19.0.1',
        },
      },
      null,
      2
    )
  );
  zip.file(
    'README.md',
    `# ${bundle.recipeTitle}\n\nSynthesized with **NecroSpec Studio** (${bundle.engine} engine).\n\n## Architecture Highlights\n${bundle.highlights
      .map((h) => `- ${h}`)
      .join('\n')}\n`
  );
  zip.file(
    '.kiro/workflow-graph.json',
    JSON.stringify({ nodes, edges, summary: bundle.summary }, null, 2)
  );
  zip.file(
    'LICENSE',
    `MIT License\n\nCopyright (c) 2026 NecroSpec Studio Contributors\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software to deal in the Software without restriction.`
  );

  const content = await zip.generateAsync({ type: 'blob' });
  triggerDownload(content, `${slug}-necrospec.zip`);
}
