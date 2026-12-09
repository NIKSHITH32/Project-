import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getValidApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = getValidApiKey();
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getValidApiKey()),
    });
  });

  app.post('/api/companion', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        aiConfigured: false,
        error: 'Live AI assistance is not yet connected. Using the verified pathway guide instead.',
      });
      return;
    }

    const { question, currentPathTitles, activeNodeSummary, availableNextTitles } = req.body ?? {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Please enter a valid question.' });
      return;
    }

    const systemInstruction = [
      'You are CareerQuest Companion, a friendly, concise career explorer guide for Indian students (especially Telangana, Andhra Pradesh, and national Indian education pathways).',
      'Rules:',
      '- Keep replies short, warm, and scannable (2-4 crisp sentences or short bullet points, never long essays).',
      '- Use accurate Indian education facts: distinguish Entrance Exams (JEE, EAPCET, NEET, GATE, CLAT), Admission Tests (CAT, GRE), Recruitment Exams (UPSC, SSC CGL, TSPSC/APPSC, IBPS, PSUs), Eligibility Tests (UGC-NET, AIBE), and Language Proficiency Tests (IELTS/TOEFL).',
      '- Never tell a student every degree is eligible for every exam or job; state actual eligibility conditions clearly.',
      '- Never claim to predict a student future with certainty; keep advice exploratory and empowering.',
      '- Encourage exploring connected branches on the live mind map.',
    ].join('\n');

    const promptContext = [
      currentPathTitles?.length
        ? `Student explored path: ${currentPathTitles.join(' -> ')}`
        : 'Student is at the start of exploration.',
      activeNodeSummary ? `Selected node context: ${activeNodeSummary}` : '',
      availableNextTitles?.length
        ? `Available next branches from here: ${availableNextTitles.join(', ')}`
        : '',
      `Student question: ${question.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptContext,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          aiConfigured: true,
          error: 'Empty response from AI service.',
        });
        return;
      }

      res.json({
        aiConfigured: true,
        reply,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      console.error('Gemini companion error:', message);
      res.status(502).json({
        aiConfigured: true,
        error: message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerQuest server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
