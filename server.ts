import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY ist nicht konfiguriert. Bitte prüfen Sie die Secrets-Einstellungen.');
  }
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
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'teacher-studio' });
  });

  app.post('/api/ai/assist', async (req, res) => {
    try {
      const { taskType, subject, gradeLevel, topic, contextText, instructions } = req.body as {
        taskType?: string;
        subject?: string;
        gradeLevel?: string;
        topic?: string;
        contextText?: string;
        instructions?: string;
      };

      if (!taskType && !instructions && !topic) {
        res.status(400).json({ error: 'Bitte geben Sie ein Thema oder eine Anweisung ein.' });
        return;
      }

      const ai = getGeminiClient();

      const systemInstruction = [
        'Du bist ein erfahrener deutscher Pädagoge, Fachdidaktiker und Schulbuchautor.',
        'Du unterstützt Lehrkräfte in "Teacher Studio" bei der Erstellung hochwertiger Unterrichtsmaterialien.',
        'Antworte präzise, praxisnah, schülergerecht und direkt verwendbar auf Deutsch (außer bei Fremdsprachentests wie Englisch).',
        'Verwende klare Struktur, saubere Aufzählungen oder Aufgabennummerierung, ohne unnötige Floskeln.',
      ].join(' ');

      const promptParts = [
        `Aufgabentyp: ${taskType || 'Allgemeine Unterrichtshilfe'}`,
        subject ? `Fach: ${subject}` : '',
        gradeLevel ? `Klassenstufe: ${gradeLevel}` : '',
        topic ? `Thema: ${topic}` : '',
        instructions ? `Spezifische Wünsche: ${instructions}` : '',
        contextText ? `\nVorhandener Inhalt / Kontext:\n${contextText.slice(0, 6000)}` : '',
      ].filter(Boolean);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptParts.join('\n'),
        config: {
          systemInstruction,
        },
      });

      const text = response.text ?? '';
      res.json({ suggestion: text });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unbekannter Fehler bei der KI-Anfrage.';
      const status = message.includes('nicht konfiguriert') ? 503 : 500;
      res.status(status).json({ error: message });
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
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Teacher Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Teacher Studio server:', err);
  process.exit(1);
});
