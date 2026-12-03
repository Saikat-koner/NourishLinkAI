import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  analyzeArrheniusWithGemini,
  chatWithOperationsAssistant,
  inspectFoodWithGemini,
  parseScoutSmsWithGemini,
} from './server/gemini.ts';

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 11_000_000; // ~8MB binary image

function extractApiError(err: unknown): { status: number; message: string; code: string } {
  const e = err as { status?: number; code?: string; message?: string };
  const rawMessage = e?.message || 'Unexpected Gemini API error.';

  if (e?.code === 'MISSING_API_KEY') {
    return { status: 503, message: rawMessage, code: 'MISSING_API_KEY' };
  }
  if (rawMessage.includes('API_KEY_INVALID') || e?.status === 403) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected. Please verify your API key in Settings > Secrets.',
      code: 'API_KEY_INVALID',
    };
  }
  if (e?.status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API quota temporarily exceeded. Please wait a moment or check your billing quota in Settings > Secrets.',
      code: 'RESOURCE_EXHAUSTED',
    };
  }
  return {
    status: typeof e?.status === 'number' && e.status >= 400 && e.status < 600 ? e.status : 500,
    message: rawMessage,
    code: e?.code || 'GEMINI_ERROR',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // Health / AI status probe (does not expose key material)
  app.get('/api/gemini/health', (_req: Request, res: Response) => {
    const key = process.env.GEMINI_API_KEY?.trim();
    const configured = Boolean(key && key !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, model: 'gemini-4-hydrogen', configured });
  });

  // 1. Multimodal Food Safety & Freshness Vision Inspector
  app.post('/api/gemini/inspect-food', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const dishName = typeof body.dishName === 'string' ? body.dishName.slice(0, 200).trim() : '';
      const category = typeof body.category === 'string' ? body.category.slice(0, 120).trim() : '';
      const cookingTime =
        typeof body.cookingTime === 'string' ? body.cookingTime.slice(0, 40).trim() : '';
      const dietary = typeof body.dietary === 'string' ? body.dietary.slice(0, 40).trim() : '';
      const language = typeof body.language === 'string' ? body.language.slice(0, 16).trim() : 'en';
      const portions =
        typeof body.portions === 'number' && Number.isFinite(body.portions)
          ? Math.max(1, Math.min(10000, Math.round(body.portions)))
          : undefined;
      const temperatureC =
        typeof body.temperatureC === 'number' && Number.isFinite(body.temperatureC)
          ? Math.max(-20, Math.min(120, body.temperatureC))
          : undefined;

      let imageBase64: string | undefined;
      let imageMimeType: string | undefined;

      if (typeof body.imageBase64 === 'string' && body.imageBase64.length > 0) {
        if (body.imageBase64.length > MAX_BASE64_LENGTH) {
          res.status(413).json({
            error: 'Uploaded photo is too large. Please use an image under 8 MB.',
            code: 'PAYLOAD_TOO_LARGE',
          });
          return;
        }
        const mime = typeof body.imageMimeType === 'string' ? body.imageMimeType.toLowerCase() : '';
        if (!ALLOWED_IMAGE_MIMES.has(mime)) {
          res.status(400).json({
            error: 'Unsupported image type. Please upload a JPEG, PNG, or WebP photo.',
            code: 'INVALID_MIME_TYPE',
          });
          return;
        }
        imageBase64 = body.imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
        imageMimeType = mime;
      }

      if (!imageBase64 && !dishName) {
        res.status(400).json({
          error: 'Provide either a food photo or a dish name to inspect.',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const result = await inspectFoodWithGemini({
        imageBase64,
        imageMimeType,
        dishName,
        category,
        portions,
        cookingTime,
        temperatureC,
        dietary,
        language,
      });

      res.json(result);
    } catch (err) {
      const { status, message, code } = extractApiError(err);
      res.status(status).json({ error: message, code });
    }
  });

  // 2. Arrhenius Kinetics & Microbial Safety AI Advisor
  app.post('/api/gemini/arrhenius-advice', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      if (
        typeof body.foodName !== 'string' ||
        typeof body.tempCelsius !== 'number' ||
        typeof body.elapsedHours !== 'number'
      ) {
        res.status(400).json({
          error: 'Missing required Arrhenius telemetry fields (foodName, tempCelsius, elapsedHours).',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const result = await analyzeArrheniusWithGemini({
        foodName: body.foodName.slice(0, 160),
        category: typeof body.category === 'string' ? body.category.slice(0, 100) : 'Prepared Food',
        pathogen: typeof body.pathogen === 'string' ? body.pathogen.slice(0, 160) : 'General Microflora',
        eaKjMol: typeof body.eaKjMol === 'number' ? body.eaKjMol : 68.5,
        tempCelsius: body.tempCelsius,
        elapsedHours: body.elapsedHours,
        rateFactor: typeof body.rateFactor === 'number' ? body.rateFactor : 1,
        effectiveSafeHours: typeof body.effectiveSafeHours === 'number' ? body.effectiveSafeHours : 4,
        remainingHours: typeof body.remainingHours === 'number' ? body.remainingHours : 1,
        currentLogCFU: typeof body.currentLogCFU === 'number' ? body.currentLogCFU : 3.0,
        containmentMode:
          typeof body.containmentMode === 'string' ? body.containmentMode.slice(0, 80) : 'ambient',
        language: typeof body.language === 'string' ? body.language.slice(0, 16) : 'en',
      });

      res.json(result);
    } catch (err) {
      const { status, message, code } = extractApiError(err);
      res.status(status).json({ error: message, code });
    }
  });

  // 3. Multilingual Grassroots Scout SMS AI Parser
  app.post('/api/gemini/parse-scout-sms', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const rawSms = typeof body.rawSms === 'string' ? body.rawSms.trim() : '';
      if (!rawSms || rawSms.length > 1000) {
        res.status(400).json({
          error: 'Please enter a scout SMS message between 1 and 1000 characters.',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const result = await parseScoutSmsWithGemini({
        rawSms,
        language: typeof body.language === 'string' ? body.language.slice(0, 16) : 'en',
      });
      res.json(result);
    } catch (err) {
      const { status, message, code } = extractApiError(err);
      res.status(status).json({ error: message, code });
    }
  });

  // 4. 24/7 Operations & Food-Rescue AI Assistant Chat
  app.post('/api/gemini/assistant-chat', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        res.status(400).json({
          error: 'At least one chat message is required.',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const sanitizedMessages = body.messages
        .slice(-15)
        .filter(
          (m: unknown): m is { role: 'user' | 'assistant'; text: string } =>
            typeof m === 'object' &&
            m !== null &&
            ('role' in m && ((m as { role: unknown }).role === 'user' || (m as { role: unknown }).role === 'assistant')) &&
            'text' in m &&
            typeof (m as { text: unknown }).text === 'string' &&
            (m as { text: string }).text.trim().length > 0
        )
        .map((m: { role: 'user' | 'assistant'; text: string }) => ({
          role: m.role,
          text: m.text.trim().slice(0, 1500),
        }));

      if (sanitizedMessages.length === 0) {
        res.status(400).json({
          error: 'No valid chat messages found.',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const result = await chatWithOperationsAssistant({
        messages: sanitizedMessages,
        languageName:
          typeof body.languageName === 'string' ? body.languageName.slice(0, 80) : 'English (Global)',
        activePortal:
          typeof body.activePortal === 'string' ? body.activePortal.slice(0, 40) : 'home',
      });
      res.json(result);
    } catch (err) {
      const { status, message, code } = extractApiError(err);
      res.status(status).json({ error: message, code });
    }
  });

  // Mount Vite dev middleware in development, or static dist bundle in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NourishLink AI full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
