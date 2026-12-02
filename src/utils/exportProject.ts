import JSZip from 'jszip';
import type { CanvasNode, NodeEdge, SynthesizedBundle } from '../types/necrospec';
import { generateKiroSpecMarkdown } from './shareGraph';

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

function extractExportedComponentName(reactCode: string): string {
  const match = reactCode.match(/export\s+function\s+([A-Za-z0-9_]+)/);
  return match?.[1] || 'ReanimatedWidget';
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
  const slug = (bundle.exportFileName || 'necrospec-component')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-');
  const componentName = extractExportedComponentName(bundle.reactCode);
  const zip = new JSZip();

  zip.file('standalone.html', bundle.html);
  zip.file(
    'index.html',
    `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${bundle.recipeTitle}</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-[#090A0F] text-slate-100 min-h-screen p-6">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
  );
  zip.file('src/Component.tsx', bundle.reactCode);
  zip.file(
    'src/App.tsx',
    `import { ${componentName} } from './Component';

export default function App() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <${componentName} />
    </main>
  );
}
`
  );
  zip.file(
    'src/main.tsx',
    `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`
  );
  zip.file(
    'vite.config.ts',
    `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`
  );
  zip.file(
    'tsconfig.json',
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          skipLibCheck: true,
          noEmit: true,
        },
        include: ['src'],
      },
      null,
      2
    )
  );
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
          build: 'tsc && vite build',
          preview: 'vite preview',
        },
        dependencies: {
          react: '^19.0.1',
          'react-dom': '^19.0.1',
        },
        devDependencies: {
          '@types/react': '^19.0.10',
          '@types/react-dom': '^19.0.4',
          '@vitejs/plugin-react': '^4.3.4',
          typescript: '^5.7.2',
          vite: '^6.0.5',
        },
      },
      null,
      2
    )
  );
  zip.file(
    'README.md',
    `# ${bundle.recipeTitle}\n\nSynthesized with **NecroSpec Studio** (${bundle.engine} engine).\n\n## Run Locally\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\nOr open \`standalone.html\` directly in any browser.\n\n## Architecture Highlights\n${bundle.highlights
      .map((h) => `- ${h}`)
      .join('\n')}\n`
  );
  zip.file(`.kiro/specs/${slug}.md`, generateKiroSpecMarkdown(nodes, edges));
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
