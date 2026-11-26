import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
    });
  });

  app.post('/api/reanimate', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in server environment. Use Built-in Engine or configure GEMINI_API_KEY.',
      });
      return;
    }

    const { nodes, edges } = req.body ?? {};
    if (!Array.isArray(nodes) || nodes.length === 0) {
      res.status(400).json({ error: 'At least one workflow node is required to reanimate.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are NecroSpec Studio code synthesis compiler.',
        'Given a JSON graph of connected Spark (idea), Splice (logic/state), Flesh (UI/layout/accent), and Reanimate (bundle) nodes,',
        'produce two complete, working artifacts:',
        '1. html: A single self-contained HTML5 document using Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>) and vanilla JS that runs smoothly inside a sandboxed iframe with full interactivity (no external API calls required).',
        '2. reactCode: Clean, modular React 19 + TypeScript component source implementing the same interactive widget.',
        '3. highlights: 3 concise strings summarizing how the nodes fused together.',
        'Ensure WCAG AA contrast, zero external broken URLs, and clean responsive design matching the Flesh node layout and accent.',
      ].join(' ');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify({ nodes, edges }),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              html: {
                type: Type.STRING,
                description: 'Complete self-contained interactive HTML5 document with Tailwind CDN and script.',
              },
              reactCode: {
                type: Type.STRING,
                description: 'Complete React 19 TypeScript component source code.',
              },
              highlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Three concise architecture synthesis highlights.',
              },
            },
            required: ['html', 'reactCode', 'highlights'],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      if (!raw) {
        res.status(502).json({ error: 'Gemini returned an empty synthesis response.' });
        return;
      }

      const parsed = JSON.parse(raw) as {
        html?: string;
        reactCode?: string;
        highlights?: string[];
      };

      if (!parsed.html || !parsed.reactCode) {
        res.status(502).json({ error: 'Gemini response omitted required html or reactCode fields.' });
        return;
      }

      res.json({
        html: parsed.html,
        reactCode: parsed.reactCode,
        highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error during Gemini synthesis.';
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist', 'index.html'));

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NecroSpec Studio running at http://localhost:${PORT}`);
  });
}

startServer();
