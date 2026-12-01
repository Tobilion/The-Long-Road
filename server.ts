import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

interface SeedRequestBody {
  stepId?: unknown;
  stepTitle?: unknown;
  resource?: unknown;
  how?: unknown;
  solve?: unknown;
  done?: unknown;
}

interface GeneratedCard {
  front: string;
  back: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/flashcards/seed', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini AI is disabled because GEMINI_API_KEY is not configured. Create flashcards manually — the study engine works completely offline.',
      });
      return;
    }

    const body = (req.body ?? {}) as SeedRequestBody;
    const stepId = typeof body.stepId === 'string' ? body.stepId.trim() : '';
    const stepTitle = typeof body.stepTitle === 'string' ? body.stepTitle.trim() : '';
    const done = typeof body.done === 'string' ? body.done.trim() : '';
    const resource = typeof body.resource === 'string' ? body.resource.trim() : '';
    const how = typeof body.how === 'string' ? body.how.trim() : '';
    const solve = typeof body.solve === 'string' ? body.solve.trim() : '';

    if (!stepTitle || !done) {
      res.status(400).json({
        error: 'stepTitle and done fields are required to seed flashcards.',
      });
      return;
    }

    try {
      const prompt = [
        `Generate 4 Anki-style spaced-repetition flashcards for roadmap step ${stepId}: "${stepTitle}".`,
        `Resource: ${resource}`,
        `How to study: ${how}`,
        `Exercises/Build target: ${solve}`,
        `Done when criteria: ${done}`,
        'Focus strictly on conceptual understanding ("why", "how", trade-offs, failure modes, memory/math/systems intuition) rather than shallow trivia.',
        'Do NOT dump full solutions to exercises; frame cards so the learner actively recalls mechanisms and explanations.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a strict CS and AI engineering mentor creating spaced-repetition flashcards for active recall. Keep fronts crisp (1-2 sentences) and backs concise, accurate, and free of exercise solution dumps.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: {
                  type: Type.STRING,
                  description: 'Active-recall question testing deep understanding.',
                },
                back: {
                  type: Type.STRING,
                  description: 'Concise conceptual explanation and verification check.',
                },
              },
              required: ['front', 'back'],
            },
          },
        },
      });

      const rawText = (response.text ?? '[]').trim();
      const parsed = JSON.parse(rawText) as unknown;
      if (!Array.isArray(parsed)) {
        res.status(502).json({ error: 'Gemini returned an unexpected card format.' });
        return;
      }

      const cards: GeneratedCard[] = parsed
        .filter(
          (item): item is GeneratedCard =>
            Boolean(item) &&
            typeof (item as GeneratedCard).front === 'string' &&
            typeof (item as GeneratedCard).back === 'string' &&
            (item as GeneratedCard).front.trim().length > 0 &&
            (item as GeneratedCard).back.trim().length > 0,
        )
        .slice(0, 6)
        .map((c) => ({
          front: c.front.trim(),
          back: c.back.trim(),
        }));

      if (cards.length === 0) {
        res.status(502).json({ error: 'Gemini produced no valid flashcards for this step.' });
        return;
      }

      res.json({ cards });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini flashcard generation failed.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/mentor/hint', async (req, res) => {
    const body = (req.body ?? {}) as {
      stepId?: unknown;
      stepTitle?: unknown;
      solve?: unknown;
      done?: unknown;
      attempt?: unknown;
    };
    const stepId = typeof body.stepId === 'string' ? body.stepId.trim() : '';
    const stepTitle = typeof body.stepTitle === 'string' ? body.stepTitle.trim() : '';
    const solve = typeof body.solve === 'string' ? body.solve.trim() : '';
    const done = typeof body.done === 'string' ? body.done.trim() : '';
    const attempt = typeof body.attempt === 'string' ? body.attempt.trim() : '';

    if (!stepTitle || attempt.length < 12) {
      res.status(400).json({
        error: 'Provide stepTitle and at least 12 characters describing what you tried first.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        fallback: true,
        notice:
          'Gemini AI is disabled (no GEMINI_API_KEY configured). Using offline Socratic mentor engine.',
      });
      return;
    }

    const prompt = [
      `Learner is working on Roadmap Step ${stepId}: "${stepTitle}".`,
      `Exercise / Build Target: ${solve}`,
      `Done-When Standard: ${done}`,
      `What the learner already tried / suspected: "${attempt}"`,
      'Respond STRICTLY with hints, mental-model nudges, and debugging questions. NEVER output a full solution, complete algorithm, or drop-in assignment answer.',
    ].join('\n');

    const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
    for (const model of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a strict Socratic CS and AI mentor for a student fighting vibecoding. NEVER write complete exercise solutions or final code answers. Give one crisp directional nudge, one diagnostic debugging question, and one verification check.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                nudge: { type: Type.STRING },
                debugQuestion: { type: Type.STRING },
                verifyCheck: { type: Type.STRING },
              },
              required: ['nudge', 'debugQuestion', 'verifyCheck'],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
        if (
          typeof parsed.nudge === 'string' &&
          typeof parsed.debugQuestion === 'string' &&
          typeof parsed.verifyCheck === 'string'
        ) {
          res.json({
            nudge: parsed.nudge.trim(),
            debugQuestion: parsed.debugQuestion.trim(),
            verifyCheck: parsed.verifyCheck.trim(),
          });
          return;
        }
      } catch {
        // Try next candidate model or fall back cleanly below
      }
    }

    res.json({
      fallback: true,
      notice:
        'Live Gemini mentor is temporarily busy — using offline Socratic mentor engine.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-hmr-websocket',
          enforce: 'post',
          transform(code, id) {
            if (id.replace(/\\/g, '/').endsWith('/vite/dist/client/client.mjs')) {
              return {
                code: code
                  .replace(
                    'transport.connect(createHMRHandler(handleMessage));',
                    '/* HMR WebSocket disabled */',
                  )
                  .replace(
                    'else throw new SendBeforeConnectError("send was called before connect");',
                    'else return;',
                  ),
                map: null,
              };
            }
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`The Long Road server running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
