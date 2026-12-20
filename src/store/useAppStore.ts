import { create } from 'zustand';
import type {
  AiStatus,
  ChatMessage,
  ClothingItem,
  NewClothingItem,
  Outfit,
  OutfitInput,
  PersistedState,
  OutfitHistoryEntry,
  Plan,
  Profile,
  ThemePreference,
  ColorThemeName,
  FontPreference,
  ToastState,
  ClosetViewMode,
} from '../types';
import { loadPersistedState, savePersistedState, clearPersistedState } from '../lib/storage';
import { fetchAiStatus } from '../lib/ai';
import { buildDemoCloset } from '../lib/sampleCloset';
import { normalizeSoundEnabled } from '../lib/soundSettings';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function defaultProfile(): Profile {
  return { name: '', onboarded: false, theme: 'system', colorTheme: 'lavender', font: 'drobe', cornerRadius: 'medium', textSize: 'md' };
}

function defaultData(): PersistedState {
  return {
    version: 1,
    profile: defaultProfile(),
    items: [],
    outfits: [],
    plans: [],
    outfitHistory: [],
    chat: [],
    seededDemo: false,
    installPromptDismissed: false,
    closet3DView: false,
    closetViewMode: 'grid',
    soundEnabled: true,
  };
}

function snapshotOf(state: AppStore): PersistedState {
  return {
    version: 1,
    profile: state.profile,
    items: state.items,
    outfits: state.outfits,
    plans: state.plans,
    outfitHistory: state.outfitHistory,
    chat: state.chat,
    seededDemo: state.seededDemo,
    installPromptDismissed: state.installPromptDismissed,
    closet3DView: false,
    closetViewMode: state.closetViewMode,
    soundEnabled: state.soundEnabled,
  };
}

function normalizePersisted(raw: Partial<PersistedState> | null): PersistedState {
  const base = defaultData();
  if (!raw || typeof raw !== 'object') return base;
  return {
    version: 1,
    profile: {
      ...base.profile,
      ...(raw.profile ?? {}),
      theme: raw.profile?.theme === 'light' || raw.profile?.theme === 'dark' || raw.profile?.theme === 'system' ? raw.profile.theme : 'system',
      colorTheme: (raw.profile?.colorTheme as any) ?? 'lavender',
      font: (raw.profile?.font as any) ?? 'drobe',
      cornerRadius: (raw.profile?.cornerRadius as any) ?? 'medium',
      textSize: (raw.profile?.textSize as any) ?? 'md',
      onboarded: Boolean(raw.profile?.onboarded),
      name: typeof raw.profile?.name === 'string' ? raw.profile.name : '',
    },
    items: Array.isArray(raw.items) ? raw.items : [],
    outfits: Array.isArray(raw.outfits) ? raw.outfits : [],
    plans: Array.isArray(raw.plans) ? raw.plans : [],
    outfitHistory: Array.isArray(raw.outfitHistory) ? raw.outfitHistory.slice(-200) : [],
    chat: Array.isArray(raw.chat) ? raw.chat.slice(-80) : [],
    seededDemo: Boolean(raw.seededDemo),
    installPromptDismissed: Boolean(raw.installPromptDismissed),
    closet3DView: Boolean(raw.closet3DView),
    closetViewMode: ((): ClosetViewMode => {
      if (raw.closetViewMode === 'grid' || raw.closetViewMode === 'slider' || raw.closetViewMode === 'laundry') return raw.closetViewMode;
      return 'grid';
    })(),
    soundEnabled: normalizeSoundEnabled(raw.soundEnabled),
  };
}

export interface AppStore extends PersistedState {
  hydrated: boolean;
  aiStatus: AiStatus;
  toast: ToastState | null;
  installGuideVisible: boolean;
  installGuideAuto: boolean;

  hydrate: () => Promise<void>;
  refreshAiStatus: () => Promise<void>;
  completeOnboarding: (name: string, theme: ThemePreference) => void;
  setProfileName: (name: string) => void;
  setThemePreference: (theme: ThemePreference) => void;

  addItem: (input: NewClothingItem) => string;
  updateItem: (id: string, patch: Partial<ClothingItem>) => void;
  deleteItem: (id: string) => void;
  toggleItemFavorite: (id: string) => void;
  logItemWear: (id: string) => void;

  addOutfit: (input: OutfitInput) => string;
  updateOutfit: (id: string, patch: Partial<OutfitInput>) => void;
  deleteOutfit: (id: string) => void;
  toggleOutfitFavorite: (id: string) => void;

  assignPlan: (date: string, outfitId: string, note?: string) => void;
  removePlan: (date: string) => void;
  recordOutfitHistory: (outfitId: string, date?: string, kind?: 'worn' | 'planned') => void;
  deleteOutfitHistory: (id: string) => void;

  addChatMessage: (role: ChatMessage['role'], text: string, tone?: ChatMessage['tone']) => void;
  clearChat: () => void;

  seedDemoCloset: () => void;
  resetApp: () => Promise<void>;

  showToast: (message: string, tone?: ToastState['tone']) => void;
  hideToast: () => void;
  openInstallGuide: (auto?: boolean) => void;
  closeInstallGuide: () => void;
  closetViewMode: ClosetViewMode;
  setClosetViewMode: (value: ClosetViewMode) => void;
  setColorTheme: (value: ColorThemeName) => void;
  setFontPreference: (value: FontPreference) => void;
  setCornerRadius: (value: 'sharp' | 'small' | 'medium' | 'large') => void;
  setTextSize: (value: 'sm' | 'md' | 'lg') => void;
  setSoundEnabled: (value: boolean) => void;
}

let saveChain: Promise<void> = Promise.resolve();

function queuePersist(get: () => AppStore, set: (partial: Partial<AppStore>) => void): void {
  const snapshot = snapshotOf(get());
  saveChain = saveChain
    .catch(() => undefined)
    .then(() => savePersistedState(snapshot))
    .catch((error) => {
      console.warn('[Drobe] Could not persist state:', error);
      set({
        toast: {
          id: Date.now(),
          message: 'Could not save your latest change. Check available storage and try again.',
          tone: 'error',
        },
      });
    });
}

export const useAppStore = create<AppStore>((set, get) => ({
  ...defaultData(),
  hydrated: false,
  aiStatus: { reachable: false, configured: false },
  toast: null,
  installGuideVisible: false,
  installGuideAuto: false,

  hydrate: async () => {
    try {
      const saved = await loadPersistedState();
      set({ ...normalizePersisted(saved), hydrated: true });
    } catch (error) {
      console.warn('[Drobe] Could not load saved data:', error);
      set({
        ...defaultData(),
        hydrated: true,
        toast: { id: Date.now(), message: 'Saved data could not be loaded. Starting with a fresh closet.', tone: 'error' },
      });
    }
    void get().refreshAiStatus();
  },

  refreshAiStatus: async () => {
    const status = await fetchAiStatus();
    set({ aiStatus: status });
  },

  completeOnboarding: (name, theme) => {
    const cleanName = name.trim().slice(0, 30);
    set((state) => ({
      profile: { ...state.profile, name: cleanName, theme, onboarded: true },
    }));
    queuePersist(get, set);
  },

  setProfileName: (name) => {
    set((state) => ({ profile: { ...state.profile, name: name.trim().slice(0, 30) } }));
    queuePersist(get, set);
  },

  setThemePreference: (theme) => {
    set((state) => ({ profile: { ...state.profile, theme } }));
    queuePersist(get, set);
  },

  addItem: (input) => {
    const id = makeId('item');
    const item: ClothingItem = {
      ...input,
      id,
      secondaryColors: [...input.secondaryColors],
      seasons: [...input.seasons],
      styles: [...input.styles],
      createdAt: input.createdAt ?? new Date().toISOString(),
      wearCount: 0,
    };
    set((state) => ({ items: [item, ...state.items] }));
    queuePersist(get, set);
    return id;
  },

  updateItem: (id, patch) => {
    set((state) => ({
      items: state.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
    queuePersist(get, set);
  },

  deleteItem: (id) => {
    set((state) => {
      const items = state.items.filter((item) => item.id !== id);
      const removedOutfitIds = new Set<string>();
      const outfits: Outfit[] = [];
      for (const outfit of state.outfits) {
        if (!outfit.itemIds.includes(id)) {
          outfits.push(outfit);
          continue;
        }
        const remaining = outfit.itemIds.filter((itemId) => itemId !== id);
        if (remaining.length > 0) {
          outfits.push({ ...outfit, itemIds: remaining, updatedAt: new Date().toISOString() });
        } else {
          removedOutfitIds.add(outfit.id);
        }
      }
      const plans = state.plans.filter((plan) => !removedOutfitIds.has(plan.outfitId));
      return { items, outfits, plans };
    });
    queuePersist(get, set);
  },

  toggleItemFavorite: (id) => {
    set((state) => ({
      items: state.items.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item)),
    }));
    queuePersist(get, set);
  },

  logItemWear: (id) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id
          ? { ...item, wearCount: item.wearCount + 1, lastWornAt: new Date().toISOString() }
          : item,
      ),
    }));
    queuePersist(get, set);
  },

  addOutfit: (input) => {
    const id = makeId('outfit');
    const now = new Date().toISOString();
    const outfit: Outfit = {
      ...input,
      id,
      itemIds: [...input.itemIds],
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ outfits: [outfit, ...state.outfits] }));
    queuePersist(get, set);
    return id;
  },

  updateOutfit: (id, patch) => {
    set((state) => ({
      outfits: state.outfits.map((outfit) =>
        outfit.id === id
          ? { ...outfit, ...patch, itemIds: patch.itemIds ? [...patch.itemIds] : outfit.itemIds, updatedAt: new Date().toISOString() }
          : outfit,
      ),
    }));
    queuePersist(get, set);
  },

  deleteOutfit: (id) => {
    set((state) => ({
      outfits: state.outfits.filter((outfit) => outfit.id !== id),
      plans: state.plans.filter((plan) => plan.outfitId !== id),
      outfitHistory: state.outfitHistory.filter((h) => h.outfitId !== id),
    }));
    queuePersist(get, set);
  },

  toggleOutfitFavorite: (id) => {
    set((state) => ({
      outfits: state.outfits.map((outfit) =>
        outfit.id === id ? { ...outfit, favorite: !outfit.favorite, updatedAt: new Date().toISOString() } : outfit,
      ),
    }));
    queuePersist(get, set);
  },

  assignPlan: (date, outfitId, note = '') => {
    set((state) => {
      if (!state.outfits.some((outfit) => outfit.id === outfitId)) return {};
      const existing = state.plans.find((plan) => plan.date === date);
      const plan: Plan = existing
        ? { ...existing, outfitId, note: note.trim() }
        : { id: makeId('plan'), date, outfitId, note: note.trim(), createdAt: new Date().toISOString() };
      // Record planned outfit in history (avoid duplicate same day/outfit).
      const already = state.outfitHistory.some((h) => h.outfitId === outfitId && h.date === date && h.kind === 'planned');
      const history = already ? state.outfitHistory : [
        { id: makeId('hist'), outfitId, date, kind: 'planned' as const, createdAt: new Date().toISOString() },
        ...state.outfitHistory,
      ].slice(0, 200);
      return { plans: [...state.plans.filter((p) => p.date !== date), plan], outfitHistory: history };
    });
    queuePersist(get, set);
  },

  removePlan: (date) => {
    set((state) => ({ plans: state.plans.filter((plan) => plan.date !== date) }));
    queuePersist(get, set);
  },

  recordOutfitHistory: (outfitId, date, kind = 'worn') => {
    const day = date ?? new Date().toISOString().slice(0, 10);
    set((state) => ({
      outfitHistory: [
        { id: makeId('hist'), outfitId, date: day, kind, createdAt: new Date().toISOString() },
        ...state.outfitHistory,
      ].slice(0, 200),
    }));
    queuePersist(get, set);
  },

  deleteOutfitHistory: (id) => {
    set((state) => ({ outfitHistory: state.outfitHistory.filter((h) => h.id !== id) }));
    queuePersist(get, set);
  },

  addChatMessage: (role, text, tone) => {
    const message: ChatMessage = {
      id: makeId('msg'),
      role,
      text,
      createdAt: new Date().toISOString(),
      tone: tone ?? 'normal',
    };
    set((state) => ({ chat: [...state.chat, message].slice(-80) }));
    queuePersist(get, set);
  },

  clearChat: () => {
    set({ chat: [] });
    queuePersist(get, set);
  },

  seedDemoCloset: () => {
    const state = get();
    if (state.seededDemo && state.items.length > 0) return;
    const demo = buildDemoCloset();
    set({
      items: [...state.items, ...demo.items.filter((d) => !state.items.some((i) => i.id === d.id))],
      outfits: [...state.outfits, ...demo.outfits.filter((d) => !state.outfits.some((o) => o.id === d.id))],
      seededDemo: true,
    });
    queuePersist(get, set);
  },

  resetApp: async () => {
    try {
      await clearPersistedState();
    } catch (error) {
      console.warn('[Drobe] Could not clear persisted data:', error);
    }
    set({
      ...defaultData(),
      hydrated: true,
      toast: { id: Date.now(), message: 'Drobe has been reset.', tone: 'default' },
    });
  },

  showToast: (message, tone = 'default') => {
    set({ toast: { id: Date.now(), message, tone } });
  },

  hideToast: () => set({ toast: null }),

  openInstallGuide: (auto = false) => {
    set({ installGuideVisible: true, installGuideAuto: auto });
  },

  closeInstallGuide: () => {
    set({ installGuideVisible: false, installGuideAuto: false, installPromptDismissed: true });
    queuePersist(get, set);
  },

  setClosetViewMode: (value) => {
    set({ closetViewMode: value });
    queuePersist(get, set);
  },

  setColorTheme: (value) => {
    set((state) => ({ profile: { ...state.profile, colorTheme: value } }));
    queuePersist(get, set);
  },

  setFontPreference: (value) => {
    set((state) => ({ profile: { ...state.profile, font: value } }));
    queuePersist(get, set);
  },

  setCornerRadius: (value) => {
    set((state) => ({ profile: { ...state.profile, cornerRadius: value } }));
    queuePersist(get, set);
  },

  setTextSize: (value) => {
    set((state) => ({ profile: { ...state.profile, textSize: value } }));
    queuePersist(get, set);
  },

  setSoundEnabled: (value) => {
    set({ soundEnabled: value });
    queuePersist(get, set);
  },
}));
