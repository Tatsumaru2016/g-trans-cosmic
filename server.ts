/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Setup Gemini connection Client safely
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log('[G.trans Core] Secure Gemini client established.');
  } else {
    console.warn('[G.trans Warn] GEMINI_API_KEY is not defined. Falling back to local holographic translations.');
  }
} catch (err) {
  console.error('[G.trans Error] Failed to configure Gemini client:', err);
}

// 1. Direct server translation proxy endpoint
app.post('/api/translate', async (req, res) => {
  const { text, sourceLang, targetLang } = req.body;
  
  if (!text) {
    return res.status(400).json({ error: 'Translate input text is required.' });
  }

  if (!ai) {
    return res.status(404).json({ error: 'Gemini client is uninitialized. Local caching active.' });
  }

  try {
    const prompt = `Translate the following text from ${sourceLang} to ${targetLang}.
Preserve the tone, semantic nuances, and formatting. Output ONLY the translated string itself, without any surrounding quotation marks, explanation text, or notes.
Original text:
"${text}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    const translationString = response.text 
      ? response.text.replace(/^["']|["']$/g, '').trim() 
      : '';

    return res.json({ translation: translationString });
  } catch (err: any) {
    console.error('[G.trans Server Error] API call failure:', err.message || err);
    return res.status(500).json({ error: 'High space interference. Using regional client backup.' });
  }
});

// 2. Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', datetime: '2026-06-05T12:48:55Z', environment: process.env.NODE_ENV || 'development' });
});

// 3. Vite development server vs production server asset handling
async function initializeServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[G.trans Core] Integrated Vite Web Middleware.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('[G.trans Core] Integrated Production Static Asset Handlers.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[G.trans Engine] Running on http://localhost:${PORT}`);
  });
}

initializeServer().catch((err) => {
  console.error('[G.trans Init Error] Server crashed:', err);
});
