import { Platform } from 'react-native';
import type {
  AiStatus,
  AnalyzedClothing,
  ClothingItem,
  Outfit,
  OutfitConstraints,
  OutfitSuggestion,
  Plan,
} from '../types';

export class AiClientError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'AI_ERROR', status = 0) {
    super(message);
    this.name = 'AiClientError';
    this.code = code;
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  const configured = (process.env.EXPO_PUBLIC_API_URL || '').trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (Platform.OS === 'web') {
    // Runtime config from config.js, used by static hosts with a separate API host.
    const runtime = (globalThis as { __DROBE_API_URL__?: string }).__DROBE_API_URL__;
    if (typeof runtime === 'string' && runtime.trim()) return runtime.trim().replace(/\/+$/, '');
    const loc = (globalThis as {
      location?: { hostname?: string; origin?: string; port?: string };
    }).location;
    const host = loc?.hostname || '127.0.0.1';
    const isLocalDev = host === 'localhost' || host === '127.0.0.1' || loc?.port === '8081' || loc?.port === '19006';
    if (!isLocalDev && loc?.origin) return loc.origin.replace(/\/+$/, '');
    return `http://${host}:8787`;
  }
  if (Platform.OS === 'android') return 'http://10.0.2.2:8787';
  return 'http://127.0.0.1:8787';
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    throw new AiClientError(
      aborted
        ? 'The Drobe server took too long to answer. Try again.'
        : 'The Drobe styling server is offline. Start it with "npm run server" and try again.',
      aborted ? 'TIMEOUT' : 'SERVER_OFFLINE',
    );
  } finally {
    clearTimeout(timer);
  }
}

async function requestJson<T>(path: string, body?: unknown, timeoutMs = 65_000): Promise<T> {
  const response = await fetchWithTimeout(
    `${getApiBaseUrl()}${path}`,
    {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
    timeoutMs,
  );
  const raw = await response.text();
  let parsed: any = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }
  if (!response.ok) {
    const message =
      typeof parsed?.error?.message === 'string'
        ? parsed.error.message
        : `The Drobe server returned an error (${response.status}).`;
    const code = typeof parsed?.error?.code === 'string' ? parsed.error.code : 'SERVER_ERROR';
    throw new AiClientError(message, code, response.status);
  }
  return parsed as T;
}

export async function fetchAiStatus(): Promise<AiStatus> {
  try {
    const data = await requestJson<{
      configured?: boolean;
      provider?: string;
      textModel?: string;
      visionModel?: string;
    }>('/api/status', undefined, 6000);
    return {
      reachable: true,
      configured: Boolean(data.configured),
      provider: data.provider,
      textModel: data.textModel,
      visionModel: data.visionModel,
    };
  } catch (error) {
    const message =
      error instanceof AiClientError
        ? error.message
        : 'The Drobe styling server is offline. Start it with "npm run server".';
    return { reachable: false, configured: false, message };
  }
}

export function wardrobeForAi(items: ClothingItem[]) {
  return items.slice(0, 80).map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    type: item.type,
    color: item.color,
    secondaryColors: item.secondaryColors,
    pattern: item.pattern,
    seasons: item.seasons,
    styles: item.styles,
    favorite: item.favorite,
    wearCount: item.wearCount,
    lastWornAt: item.lastWornAt ?? null,
  }));
}

export async function analyzeClothingWithAi(imageDataUrl: string): Promise<AnalyzedClothing> {
  const data = await requestJson<{ item?: AnalyzedClothing }>(
    '/api/ai/analyze-clothing',
    { imageDataUrl },
    70_000,
  );
  if (!data.item) throw new AiClientError('Drobey could not read that photo. Try another one.', 'AI_BAD_FORMAT');
  return data.item;
}

export interface BatchDetectedItem extends AnalyzedClothing {
  box: { x: number; y: number; width: number; height: number };
}

export async function analyzeClothingBatchWithAi(
  imageDataUrl: string,
): Promise<{ quality: 'good' | 'poor'; note: string; items: BatchDetectedItem[] }> {
  const data = await requestJson<{ quality?: string; note?: string; items?: BatchDetectedItem[] }>(
    '/api/ai/analyze-clothing-batch',
    { imageDataUrl },
    120_000,
  );
  return {
    quality: data.quality === 'poor' ? 'poor' : 'good',
    note: typeof data.note === 'string' ? data.note : '',
    items: Array.isArray(data.items) ? data.items : [],
  };
}

export async function chatWithDrobey(params: {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  items: ClothingItem[];
  outfits: Outfit[];
  plans: Plan[];
  outfitHistory?: { outfitId: string; date: string; kind: string }[];
  profileName: string;
}): Promise<string> {
  const nameById = new Map(params.items.map((item) => [item.id, item.name]));
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const data = await requestJson<{ reply?: string }>('/api/ai/chat', {
    messages: params.messages.slice(-10).map((m) => ({ role: m.role, content: m.content.slice(0, 1200) })),
    context: {
      profileName: params.profileName || 'friend',
      today: todayKey,
      wardrobe: wardrobeForAi(params.items).slice(0, 80),
      outfits: params.outfits.slice(0, 30).map((outfit) => ({
        name: outfit.name,
        pieces: outfit.itemIds.map((id) => nameById.get(id)).filter(Boolean),
        favorite: outfit.favorite,
        description: outfit.description.slice(0, 160),
      })),
      plans: params.plans.slice(0, 15).map((plan) => ({
        date: plan.date,
        outfit: nameById.size ? params.outfits.find((o) => o.id === plan.outfitId)?.name ?? 'Saved outfit' : 'Saved outfit',
      })),
      history: (params.outfitHistory ?? []).slice(0, 20).map((h) => ({
        date: h.date,
        kind: h.kind,
        outfit: params.outfits.find((o) => o.id === h.outfitId)?.name ?? 'Saved outfit',
      })),
    },
  });
  if (!data.reply) throw new AiClientError('Drobey had nothing to say. Try asking again.', 'AI_EMPTY');
  return data.reply;
}

export async function generateOutfitWithAi(
  items: ClothingItem[],
  constraints: OutfitConstraints,
): Promise<OutfitSuggestion> {
  const data = await requestJson<{
    outfit?: { itemIds?: string[]; title?: string; description?: string; tip?: string };
  }>('/api/ai/generate-outfit', { wardrobe: wardrobeForAi(items), constraints }, 70_000);
  const outfit = data.outfit;
  if (!outfit || !Array.isArray(outfit.itemIds)) {
    throw new AiClientError('Drobey could not build an outfit this time.', 'AI_INVALID_OUTFIT');
  }
  return {
    itemIds: outfit.itemIds,
    title: outfit.title || 'Drobey’s pick',
    description: outfit.description || 'A combination chosen from your wardrobe.',
    tip: outfit.tip || 'Wear it with confidence.',
    source: 'ai',
  };
}
