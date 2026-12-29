import { TeacherSettings } from '../types/studio';

export interface LlamaModelInfo {
  id: string;
  ownedBy?: string;
  contextLength?: number;
}

export interface LlamaConnectionConfig {
  baseUrl: string;
  model?: string;
  temperature?: number;
  apiKey?: string;
}

// Optional bearer token is held strictly in memory for the current session
// and never persisted to IndexedDB/localStorage or sent to the app backend.
let sessionApiKey = '';

export function getSessionLlamaApiKey(): string {
  return sessionApiKey;
}

export function setSessionLlamaApiKey(key: string): void {
  sessionApiKey = key.trim();
}

export function normalizeLlamaUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    throw new Error('Bitte geben Sie eine gültige llama.cpp-Server-URL ein (z. B. http://localhost:8080).');
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Die eingegebene Server-URL ist ungültig. Beispiel: http://localhost:8080');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Es werden nur http:// oder https:// Adressen unterstützt.');
  }
  let pathname = parsed.pathname.replace(/\/+$/, '');
  if (pathname.endsWith('/v1')) {
    pathname = pathname.slice(0, -3);
  }
  return `${parsed.origin}${pathname}`;
}

function buildHeaders(apiKey?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const key = (apiKey ?? sessionApiKey).trim();
  if (key) {
    headers['Authorization'] = `Bearer ${key}`;
  }
  return headers;
}

function explainFetchError(err: unknown, baseUrl: string): string {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return `Zeitüberschreitung beim Verbinden mit ${baseUrl}. Läuft llama-server?`;
  }
  const isHttpsApp = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const isHttpTarget = /^http:\/\//i.test(baseUrl);
  const rawMsg = err instanceof Error ? err.message : String(err);

  if (isHttpsApp && isHttpTarget && /localhost|127\.0\.0\.1/i.test(baseUrl) === false) {
    return `Verbindung zu ${baseUrl} wurde vom Browser blockiert (HTTPS-Seite zu HTTP-Ziel). Nutze eine HTTPS-URL für llama.cpp oder öffne die App lokal.`;
  }
  if (/failed to fetch|networkerror|load failed/i.test(rawMsg)) {
    return `Keine Verbindung zu ${baseUrl}. Prüfe, ob llama-server läuft, die URL stimmt und CORS erlaubt ist.`;
  }
  return rawMsg || 'Unbekannter Verbindungsfehler zu llama.cpp.';
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function parseModelsPayload(data: unknown): LlamaModelInfo[] {
  const results: LlamaModelInfo[] = [];
  const seen = new Set<string>();

  const pushModel = (id: unknown, extra?: { ownedBy?: string; contextLength?: number }) => {
    if (typeof id !== 'string') return;
    const clean = id.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    results.push({ id: clean, ...extra });
  };

  if (Array.isArray(data)) {
    data.forEach((item) => {
      if (typeof item === 'string') pushModel(item);
      else if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        pushModel(obj.id ?? obj.name ?? obj.model, {
          ownedBy: typeof obj.owned_by === 'string' ? obj.owned_by : undefined,
        });
      }
    });
    return results;
  }

  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.data)) {
      obj.data.forEach((m) => {
        if (m && typeof m === 'object') {
          const item = m as Record<string, unknown>;
          const meta = (item.meta && typeof item.meta === 'object' ? item.meta : {}) as Record<string, unknown>;
          pushModel(item.id ?? item.name ?? item.model, {
            ownedBy: typeof item.owned_by === 'string' ? item.owned_by : undefined,
            contextLength: typeof meta.n_ctx_train === 'number' ? meta.n_ctx_train : undefined,
          });
        }
      });
    }
    if (Array.isArray(obj.models)) {
      obj.models.forEach((m) => {
        if (typeof m === 'string') pushModel(m);
        else if (m && typeof m === 'object') {
          const item = m as Record<string, unknown>;
          pushModel(item.name ?? item.id ?? item.model);
        }
      });
    }
  }
  return results;
}

/**
 * Discovers loaded/available models from a llama.cpp server.
 * Tries OpenAI-compatible /v1/models first, then falls back to /models.
 */
export async function fetchLlamaModels(rawUrl: string, apiKey?: string): Promise<{
  baseUrl: string;
  models: LlamaModelInfo[];
}> {
  const baseUrl = normalizeLlamaUrl(rawUrl);
  const headers = buildHeaders(apiKey);
  const endpoints = [`${baseUrl}/v1/models`, `${baseUrl}/models`];

  let lastError = '';
  for (const endpoint of endpoints) {
    try {
      const res = await fetchWithTimeout(endpoint, { method: 'GET', headers }, 8000);
      if (!res.ok) {
        lastError = `Server antwortete mit Status ${res.status} (${endpoint}).`;
        continue;
      }
      const data = await res.json();
      const models = parseModelsPayload(data);
      return { baseUrl, models };
    } catch (err) {
      lastError = explainFetchError(err, baseUrl);
    }
  }

  throw new Error(lastError || `Konnte keine Modelle von ${baseUrl} abrufen.`);
}

function stripThinkTags(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

export function getLlamaConfigFromSettings(settings?: TeacherSettings): LlamaConnectionConfig | null {
  if (!settings || settings.aiProvider !== 'llama_cpp') return null;
  return {
    baseUrl: settings.llamaBaseUrl || 'http://localhost:8080',
    model: settings.llamaModel || '',
    temperature: typeof settings.llamaTemperature === 'number' ? settings.llamaTemperature : 0.7,
  };
}

export async function callLlamaChat(
  config: LlamaConnectionConfig,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  options?: { jsonMode?: boolean; timeoutMs?: number }
): Promise<string> {
  const baseUrl = normalizeLlamaUrl(config.baseUrl);
  const body: Record<string, unknown> = {
    messages,
    temperature: typeof config.temperature === 'number' ? config.temperature : 0.7,
    stream: false,
  };
  if (config.model && config.model.trim()) {
    body.model = config.model.trim();
  }
  if (options?.jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  let res: Response;
  try {
    res = await fetchWithTimeout(
      `${baseUrl}/v1/chat/completions`,
      {
        method: 'POST',
        headers: buildHeaders(config.apiKey),
        body: JSON.stringify(body),
      },
      options?.timeoutMs ?? 120000
    );
  } catch (err) {
    throw new Error(explainFetchError(err, baseUrl));
  }

  if (!res.ok) {
    let errText = '';
    try {
      const errJson = (await res.json()) as { error?: { message?: string } | string };
      if (typeof errJson.error === 'string') errText = errJson.error;
      else if (errJson.error && typeof errJson.error.message === 'string') errText = errJson.error.message;
    } catch {
      errText = await res.text().catch(() => '');
    }
    throw new Error(
      `llama.cpp Fehler (${res.status}): ${errText.slice(0, 240) || 'Anfrage fehlgeschlagen.'}`
    );
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string }; text?: string }[];
    content?: string;
  };
  const content =
    data.choices?.[0]?.message?.content ??
    data.choices?.[0]?.text ??
    data.content ??
    '';
  return stripThinkTags(String(content));
}

export async function callLlamaAssist(
  config: LlamaConnectionConfig,
  params: {
    taskType?: string;
    subject?: string;
    gradeLevel?: string;
    topic?: string;
    instructions?: string;
    contextText?: string;
  }
): Promise<string> {
  const systemInstruction = [
    'Du bist ein erfahrener deutscher Pädagoge, Fachdidaktiker und Schulbuchautor.',
    'Du unterstützt Lehrkräfte in "Teacher Studio" bei der Erstellung hochwertiger Unterrichtsmaterialien.',
    'Antworte präzise, praxisnah, schülergerecht und direkt verwendbar auf Deutsch (außer bei Fremdsprachentests wie Englisch).',
    'Verwende klare Struktur, saubere Aufzählungen oder Aufgabennummerierung, ohne unnötige Floskeln.',
  ].join(' ');

  const promptParts = [
    `Aufgabentyp: ${params.taskType || 'Allgemeine Unterrichtshilfe'}`,
    params.subject ? `Fach: ${params.subject}` : '',
    params.gradeLevel ? `Klassenstufe: ${params.gradeLevel}` : '',
    params.topic ? `Thema: ${params.topic}` : '',
    params.instructions ? `Spezifische Wünsche: ${params.instructions}` : '',
    params.contextText ? `\nVorhandener Inhalt / Kontext:\n${params.contextText.slice(0, 6000)}` : '',
  ].filter(Boolean);

  return callLlamaChat(config, [
    { role: 'system', content: systemInstruction },
    { role: 'user', content: promptParts.join('\n') },
  ]);
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = stripThinkTags(raw)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new Error('Das lokale llama.cpp-Modell hat kein gültiges JSON zurückgegeben.');
  }
}

export async function callLlamaWorksheet(
  config: LlamaConnectionConfig,
  payload: Record<string, unknown>
): Promise<unknown> {
  const systemInstruction = [
    'Du bist ein deutscher Fachdidaktiker und Schulbuchautor für Teacher Studio.',
    'Antworte AUSSCHLIESSLICH mit einem gültigen JSON-Objekt ohne zusätzlichen Text davor oder danach.',
    'Schema: {"summary": string, "suggestedTitle"?: string, "learningObjectives"?: string[], "tasks": [{"targetElementId"?: string, "taskType": "taskBox"|"infoBox"|"multipleChoice"|"fillBlank"|"trueFalse"|"matching"|"calcBox"|"wordProblem"|"freeAnswer"|"ordering"|"sentenceBuilder"|"vocabList", "title": string, "content": string, "points"?: number, "difficulty"?: "Leicht"|"Mittel"|"Anspruchsvoll", "latex"?: string, "options"?: string[], "correctIndex"?: number, "clozeWords"?: string[], "trueFalseItems"?: [{"statement": string, "isTrue": boolean}], "matchingPairs"?: [{"left": string, "right": string}], "orderingItems"?: string[], "sentenceWords"?: string[], "sentenceSolution"?: string, "vocabPairs"?: [{"term": string, "translation": string}], "solutionText": string}]}',
    'Bei fillBlank Lücken als [[1:Wort]] markieren und in clozeWords auflisten.',
  ].join(' ');

  const raw = await callLlamaChat(
    config,
    [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: JSON.stringify(payload) },
    ],
    { jsonMode: true, timeoutMs: 120000 }
  );
  return extractJsonObject(raw);
}
