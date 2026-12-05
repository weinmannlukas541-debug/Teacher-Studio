import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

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

  app.post('/api/ai/worksheet', async (req, res) => {
    try {
      const {
        action,
        subject,
        gradeLevel,
        topic,
        learningLevel,
        direction,
        taskCount,
        instructions,
        worksheetTitle,
        elementsSummary,
        targetElement,
      } = req.body as {
        action: string;
        subject?: string;
        gradeLevel?: string;
        topic?: string;
        learningLevel?: string;
        direction?: 'einfacher' | 'schwieriger';
        taskCount?: number;
        instructions?: string;
        worksheetTitle?: string;
        elementsSummary?: Array<{ id: string; type: string; title?: string; content: string; taskNumber?: number; points?: number }>;
        targetElement?: { id: string; type: string; title?: string; content: string; latex?: string; points?: number };
      };

      if (!action) {
        res.status(400).json({ error: 'Keine KI-Aktion angegeben.' });
        return;
      }

      const ai = getGeminiClient();

      const systemInstruction = [
        'Du bist ein deutscher Fachdidaktiker und Schulbuchautor für Teacher Studio.',
        'Erstelle direkt einsetzbare, didaktisch saubere Aufgaben, Texte und Musterlösungen passend zu Fach und Klassenstufe.',
        'WICHTIG für Lückentexte (taskType="fillBlank"): Markiere jede Lücke zwingend als [[1:Lösungswort]], [[2:Lösungswort]] im content-Feld und liste die Wörter auch in clozeWords auf.',
        'WICHTIG für Multiple Choice (taskType="multipleChoice"): Gib 3-4 realistische Optionen in options an und correctIndex (0-basiert).',
        'WICHTIG für Wahr/Falsch (taskType="trueFalse"): Gib Aussagen mit statement + isTrue in trueFalseItems an.',
        'WICHTIG für Zuordnung (taskType="matching"): Gib passende Paare left/right in matchingPairs an.',
        'WICHTIG für Reihenfolge (taskType="ordering"): Gib orderingItems in der KORREKTEN Zielreihenfolge an.',
        'WICHTIG für Satzbau (taskType="sentenceBuilder"): Gib sentenceWords als gemischte Satzbausteine und sentenceSolution als korrekten Satz an.',
        'Gib bei jeder Aufgabe eine präzise solutionText (Musterlösung) und realistische Punkte (points) sowie difficulty ("Leicht"|"Mittel"|"Anspruchsvoll") an.',
      ].join(' ');

      const promptLines = [
        `Aktion: ${action}`,
        subject ? `Fach: ${subject}` : '',
        gradeLevel ? `Klassenstufe: ${gradeLevel}` : '',
        topic ? `Thema: ${topic}` : '',
        worksheetTitle ? `Aktueller Arbeitsblatt-Titel: ${worksheetTitle}` : '',
        learningLevel ? `Ziel-Lernniveau: ${learningLevel}` : '',
        direction ? `Schwierigkeits-Anpassung: ${direction}` : '',
        taskCount ? `Gewünschte Aufgabenanzahl: ${taskCount}` : '',
        instructions ? `Zusatzwünsche der Lehrkraft: ${instructions}` : '',
        targetElement
          ? `\nAusgewähltes Element (ID=${targetElement.id}, Typ=${targetElement.type}):\nTitel: ${targetElement.title || ''}\nInhalt: ${targetElement.content}\nLaTeX: ${targetElement.latex || ''}`
          : '',
        elementsSummary && elementsSummary.length > 0
          ? `\nBestehende Elemente auf dem Arbeitsblatt:\n${JSON.stringify(elementsSummary.slice(0, 20))}`
          : '',
      ].filter(Boolean);

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: 'Kurze fachliche Zusammenfassung der vorgeschlagenen Änderungen oder Aufgaben für die Vorschau.',
          },
          suggestedTitle: {
            type: Type.STRING,
            description: 'Optionaler neuer oder verbesserter Titel für das Arbeitsblatt.',
          },
          learningObjectives: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '1 bis 3 kurze, überprüfbare Lernziele ("Die Schülerinnen und Schüler können...").',
          },
          tasks: {
            type: Type.ARRAY,
            description: 'Liste neuer oder aktualisierter Aufgabenbausteine.',
            items: {
              type: Type.OBJECT,
              properties: {
                targetElementId: {
                  type: Type.STRING,
                  description: 'Nur setzen, wenn sich die Antwort/Überarbeitung auf eine bestehende Element-ID bezieht.',
                },
                taskType: {
                  type: Type.STRING,
                  description:
                    'Einer von: taskBox, infoBox, multipleChoice, fillBlank, trueFalse, matching, calcBox, wordProblem, freeAnswer, ordering, sentenceBuilder, vocabList',
                },
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                points: { type: Type.NUMBER },
                difficulty: { type: Type.STRING, description: 'Leicht, Mittel oder Anspruchsvoll' },
                latex: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.NUMBER },
                clozeWords: { type: Type.ARRAY, items: { type: Type.STRING } },
                trueFalseItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      statement: { type: Type.STRING },
                      isTrue: { type: Type.BOOLEAN },
                    },
                    required: ['statement', 'isTrue'],
                  },
                },
                matchingPairs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      left: { type: Type.STRING },
                      right: { type: Type.STRING },
                    },
                    required: ['left', 'right'],
                  },
                },
                orderingItems: { type: Type.ARRAY, items: { type: Type.STRING } },
                sentenceWords: { type: Type.ARRAY, items: { type: Type.STRING } },
                sentenceSolution: { type: Type.STRING },
                vocabPairs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      translation: { type: Type.STRING },
                    },
                    required: ['term', 'translation'],
                  },
                },
                solutionText: { type: Type.STRING },
              },
              required: ['taskType', 'title', 'content', 'solutionText'],
            },
          },
        },
        required: ['summary', 'tasks'],
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptLines.join('\n'),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      const raw = response.text || '{}';
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler bei der KI-Arbeitsblatt-Anfrage.';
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
